"""One car: the schedule, the session that carries it out, and its state.

A session never keeps going on doubt. Every command is preceded by a fresh
reading of the car, and the session ends without further commands as soon as
the car is unlocked, a door opens, someone else controls the climate, the
data cannot be trusted, or a command is refused or unconfirmed.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import replace
from datetime import datetime, timedelta
import logging
import math
import re
from typing import Any
from uuid import uuid4

from homeassistant.components import persistent_notification
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_CORE_CONFIG_UPDATE
from homeassistant.core import CALLBACK_TYPE, Event, HomeAssistant, State, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.event import (
    async_call_later,
    async_track_point_in_utc_time,
    async_track_state_change_event,
    async_track_state_report_event,
)
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from . import messages
from .const import (
    COMMAND_TIMEOUT,
    CONF_AC_SWITCH,
    CONF_CLIMATE,
    CONF_DOORS,
    CONF_ERROR_EVENT,
    CONF_EXTERIOR_TEMPERATURE,
    CONF_FRESHNESS,
    CONF_LOCK,
    CONF_MAX_SESSION_MINUTES,
    CONF_MAX_STARTS,
    CONF_MIN_BATTERY,
    CONF_PLUG,
    CONF_REFRESH_ATTEMPTS,
    CONF_REFRESH_BUTTON,
    CONF_REFRESH_TIMEOUT,
    CONF_REFRESHING,
    CONF_SOC,
    CONF_TARGET_NUMBER,
    CONF_TEMPERATURE,
    CYCLE_SECONDS,
    DEFAULT_MAX_SESSION_MINUTES,
    DEFAULT_MAX_STARTS,
    DEFAULT_MAX_TEMP,
    DEFAULT_MIN_BATTERY,
    DEFAULT_MIN_TEMP,
    DEFAULT_REFRESH_ATTEMPTS,
    DEFAULT_REFRESH_TIMEOUT,
    DEFAULT_TARGET,
    DEFAULT_TEMP_STEP,
    DOMAIN,
    FRESHNESS_LIVE,
    QUIET_RESULTS,
    RECHECK_SECONDS,
    REFRESH_RETRY_PAUSE,
    RESULT_CANCELLED,
    RESULT_COMMAND_REFUSED,
    RESULT_COMMAND_UNCONFIRMED,
    RESULT_DOOR_OPEN,
    RESULT_ERROR,
    RESULT_INTERRUPTED,
    RESULT_MAX_STARTS,
    RESULT_MISSED,
    RESULT_TARGET_REACHED,
    RESULT_TIME_LIMIT,
    RESULT_UNLOCKED,
    RESULT_UNRELIABLE_DATA,
    STATE_ARMED,
    STATE_IDLE,
    STATE_REFRESHING,
    STATE_RUNNING,
)
from .session import ABORT, FINISH, Decision, Snapshot, decide
from .weekly import next_occurrence

_LOGGER = logging.getLogger(__name__)

STORAGE_VERSION = 1
# Readings outside this range are sensor glitches, not temperatures.
PLAUSIBLE_TEMPERATURE = (-40.0, 80.0)


class ClimateController:
    """State of one car's schedule; entities mirror it and call into it."""

    def __init__(
        self, hass: HomeAssistant, entry: ConfigEntry, config: dict[str, Any]
    ) -> None:
        self.hass = hass
        self.entry = entry
        self.config = config
        self._store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, f"{DOMAIN}.{entry.entry_id}"
        )

        self.start: datetime | None = None
        self.target: float = DEFAULT_TARGET
        self.armed = False
        self.state = STATE_IDLE
        self.running = False
        self.mode: str | None = None
        self.starts = 0
        self.deadline: datetime | None = None
        self.temperature: float | None = None
        self.last_result: str | None = None
        self.last_result_at: datetime | None = None
        self.last_message: str | None = None

        self._listeners: set[CALLBACK_TYPE] = set()
        self._timer: CALLBACK_TYPE | None = None
        self._task: asyncio.Task | None = None
        self._unwatch: CALLBACK_TYPE | None = None
        self._temperature_watchers: list[CALLBACK_TYPE] = []
        self._cancel_reason: tuple[str, dict[str, Any]] | None = None
        self._owned = False
        self.weekly_schedules: list[dict[str, Any]] = []
        self._weekly_timer: CALLBACK_TYPE | None = None
        self._weekly_next: datetime | None = None
        self._unwatch_config: CALLBACK_TYPE | None = None
        self._active_start: datetime | None = None
        self._active_target: float | None = None
        self._active_oneoff = False
        self._pending_target: float | None = None
        self._pending_weekly = False
        self._pending_weekly_id: str | None = None

    # --- configuration -------------------------------------------------------
    def _entity(self, key: str) -> str | None:
        return self.config.get(key) or None

    def _setting(self, key: str, default: int) -> int:
        value = self.config.get(key)
        return default if value is None else int(value)

    @property
    def max_starts(self) -> int:
        return self._setting(CONF_MAX_STARTS, DEFAULT_MAX_STARTS)

    def temperature_range(self) -> tuple[float, float, float]:
        """Minimum, maximum and step of the climate entity, else defaults."""
        state = self.hass.states.get(self.config[CONF_CLIMATE])
        attrs = state.attributes if state else {}
        return (
            _number(attrs.get("min_temp"), DEFAULT_MIN_TEMP),
            _number(attrs.get("max_temp"), DEFAULT_MAX_TEMP),
            _number(attrs.get("target_temp_step"), DEFAULT_TEMP_STEP) or 1.0,
        )

    # --- listeners -----------------------------------------------------------
    @callback
    def async_add_listener(self, listener: CALLBACK_TYPE) -> CALLBACK_TYPE:
        self._listeners.add(listener)
        return lambda: self._listeners.discard(listener)

    @callback
    def _changed(self) -> None:
        for listener in list(self._listeners):
            listener()

    def _watch_temperatures(self) -> None:
        """Keep both displayed temperatures live while idle or armed."""
        entities = [
            entity_id
            for entity_id in (
                self._entity(CONF_TEMPERATURE),
                self._entity(CONF_EXTERIOR_TEMPERATURE),
            )
            if entity_id
        ]

        @callback
        def _temperature_changed(_event: Event) -> None:
            self.temperature = self._temperature()
            self._changed()

        if entities:
            self._temperature_watchers = [
                async_track_state_change_event(
                    self.hass, entities, _temperature_changed
                ),
                async_track_state_report_event(
                    self.hass, entities, _temperature_changed
                ),
            ]

    def _stop_watching_temperatures(self) -> None:
        for unsubscribe in self._temperature_watchers:
            unsubscribe()
        self._temperature_watchers = []

    # --- lifecycle -----------------------------------------------------------
    async def async_start(self) -> None:
        data = await self._store.async_load() or {}
        self.temperature = self._temperature()
        self._watch_temperatures()
        self.start = _parse_time(data.get("start"))
        self.target = _number(data.get("target"), DEFAULT_TARGET)
        self.armed = bool(data.get("armed"))
        self.last_result = data.get("last_result")
        self.last_result_at = _parse_time(data.get("last_result_at"))
        self.last_message = data.get("last_message")
        self.weekly_schedules = data.get("weekly_schedules", [])
        self._active_oneoff = data.get("active_oneoff", bool(data.get("running")))
        self._active_start = _parse_time(data.get("active_start"))
        self._active_target = data.get("active_target")
        missed_weekly = _parse_time(data.get("weekly_next"))
        if missed_weekly and missed_weekly <= dt_util.utcnow():
            language = self.hass.config.language
            persistent_notification.async_create(
                self.hass,
                messages.message(language, RESULT_MISSED, start=self._local_start(missed_weekly)),
                title=messages.title(language),
                notification_id=f"{DOMAIN}_{self.entry.entry_id}_weekly_missed",
            )

        if data.get("running"):
            # Whatever was in progress is unknown now; send nothing.
            self.running = True
            await self._finish(RESULT_INTERRUPTED, {})
        if self.armed and self.start and self.start > dt_util.utcnow():
            self.state = STATE_ARMED
            self._schedule()
        elif self.armed:
            await self._finish(RESULT_MISSED, {"start": self._local_start()})
        self._schedule_weekly()
        self._unwatch_config = self.hass.bus.async_listen(
            EVENT_CORE_CONFIG_UPDATE, self._on_config_update
        )
        if self.weekly_schedules:
            await self._save()

    async def async_stop(self) -> None:
        """Unload: drop the timer; a session in progress is left alone."""
        self._stop_watching_temperatures()
        if self._unwatch_config:
            self._unwatch_config()
            self._unwatch_config = None
        self._unschedule()
        if self._weekly_timer:
            self._weekly_timer()
            self._weekly_timer = None
        task = self._task
        if task and not task.done():
            self._cancel((RESULT_INTERRUPTED, {}))
            await asyncio.gather(task, return_exceptions=True)
            if self._task is task and self.running:
                await self._finish(*(self._cancel_reason or (RESULT_INTERRUPTED, {})))

    async def async_remove_storage(self) -> None:
        await self._store.async_remove()

    async def async_save_weekly(
        self, at: str, days: list[int], temperature: float, schedule_id: str | None = None
    ) -> None:
        """Create or edit a weekly schedule, without changing the car."""
        if not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", at):
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="weekly_time")
        if not days or any(type(day) is not int or day < 0 or day > 6 for day in days):
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="weekly_days")
        self._validate_weekly_temperature(temperature)
        existing = next(
            (s for s in self.weekly_schedules if s["id"] == schedule_id), None
        )
        if schedule_id is not None and existing is None:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="weekly_not_found")
        days = sorted(set(days))
        if any(
            s["id"] != schedule_id and s["time"] == at and set(s["days"]) & set(days)
            for s in self.weekly_schedules
        ):
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="weekly_conflict")
        schedule = {
            "id": schedule_id or uuid4().hex,
            "time": at,
            "days": days,
            "temperature": temperature,
            "enabled": existing.get("enabled", True) if existing else True,
        }
        self.weekly_schedules = [
            s for s in self.weekly_schedules if s["id"] != schedule_id
        ] + [schedule]
        self._discard_pending_weekly(schedule_id)
        self._schedule_weekly()
        await self._save()
        self._changed()

    def _validate_weekly_temperature(self, temperature: float) -> None:
        if not math.isfinite(temperature):
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="weekly_temperature")
        self._validate_target(temperature)
        low, _, step = self.temperature_range()
        if step <= 0:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="weekly_temperature")
        steps = (temperature - low) / step
        if not math.isclose(steps, round(steps), rel_tol=0, abs_tol=1e-9):
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="weekly_temperature")

    async def async_delete_weekly(self, schedule_id: str) -> None:
        if not any(s["id"] == schedule_id for s in self.weekly_schedules):
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="weekly_not_found")
        self.weekly_schedules = [s for s in self.weekly_schedules if s["id"] != schedule_id]
        self._discard_pending_weekly(schedule_id)
        self._schedule_weekly()
        await self._save()
        self._changed()

    async def async_set_weekly_enabled(self, schedule_id: str, enabled: bool) -> None:
        if not any(s["id"] == schedule_id for s in self.weekly_schedules):
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="weekly_not_found")
        self.weekly_schedules = [
            {**s, "enabled": enabled} if s["id"] == schedule_id else s
            for s in self.weekly_schedules
        ]
        if not enabled:
            self._discard_pending_weekly(schedule_id)
        self._schedule_weekly()
        await self._save()
        self._changed()

    def _discard_pending_weekly(self, schedule_id: str | None) -> None:
        if schedule_id and self._pending_weekly_id == schedule_id:
            self._pending_target = None
            self._pending_weekly = False
            self._pending_weekly_id = None

    def _schedule_weekly(self) -> None:
        if self._weekly_timer:
            self._weekly_timer()
            self._weekly_timer = None
        self._weekly_next = None
        enabled = [s for s in self.weekly_schedules if s.get("enabled", True)]
        if not enabled:
            return
        now = dt_util.utcnow()
        zone = dt_util.as_local(now).tzinfo
        assert zone is not None
        occurrences = [
            (next_occurrence(now, zone, s["days"], s["time"]), s)
            for s in enabled
        ]
        when, schedule = min(occurrences, key=lambda item: item[0])
        self._weekly_next = when

        @callback
        def fire(fired: datetime) -> None:
            self._on_weekly_timer(fired, schedule)

        self._weekly_timer = async_track_point_in_utc_time(
            self.hass, fire, when
        )

    @callback
    def _on_config_update(self, event: Event) -> None:
        if "time_zone" not in event.data:
            return
        self._schedule_weekly()
        self.entry.async_create_background_task(
            self.hass, self._save(), name=f"{DOMAIN} save weekly timezone"
        )

    @callback
    def _on_weekly_timer(self, now: datetime, schedule: dict[str, Any]) -> None:
        if not any(s is schedule and s.get("enabled", True) for s in self.weekly_schedules):
            return
        self._weekly_timer = None
        self._schedule_weekly()
        was_running = self.running
        self._launch(now, schedule["temperature"], oneoff=False, schedule_id=schedule["id"])
        if was_running:
            self.entry.async_create_background_task(
                self.hass, self._save(), name=f"{DOMAIN} save weekly occurrence"
            )

    # --- arming --------------------------------------------------------------
    async def async_arm(self, start: datetime, target: float | None = None) -> None:
        self._require_idle()
        start = dt_util.as_utc(start)
        self._validate_start(start)
        if target is not None:
            self._validate_target(target)
            self.target = target
        self.start = start
        self.armed = True
        self.state = STATE_ARMED
        self._schedule()
        await self._save()
        self._changed()

    async def async_disarm(self) -> None:
        if self.running:
            self._unschedule()
            self.armed = False
            self._cancel((RESULT_CANCELLED, {}))
            task = self._task
            if task:
                await asyncio.gather(task, return_exceptions=True)
                if self._task is task and self.running:
                    await self._finish(*(self._cancel_reason or (RESULT_CANCELLED, {})))
        elif self.armed:
            await self._finish(RESULT_CANCELLED, {})

    async def async_set_start(self, start: datetime) -> None:
        self._require_idle()
        start = dt_util.as_utc(start)
        if self.armed:
            self._validate_start(start)
        self.start = start
        if self.armed:
            self._schedule()
        await self._save()
        self._changed()

    async def async_set_target(self, target: float) -> None:
        self._require_idle()
        self._validate_target(target)
        self.target = target
        await self._save()
        self._changed()

    def _require_idle(self) -> None:
        if self.running:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="session_running"
            )

    def _validate_start(self, start: datetime) -> None:
        if start <= dt_util.utcnow():
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="start_in_past"
            )

    def _validate_target(self, target: float) -> None:
        low, high, _ = self.temperature_range()
        if not low <= target <= high:
            raise ServiceValidationError(
                translation_domain=DOMAIN,
                translation_key="temperature_out_of_range",
                translation_placeholders={"min": str(low), "max": str(high)},
            )

    # --- timer and session task ----------------------------------------------
    def _schedule(self) -> None:
        self._unschedule()
        assert self.start is not None
        self._timer = async_track_point_in_utc_time(
            self.hass, self._on_timer, self.start
        )

    def _unschedule(self) -> None:
        if self._timer:
            self._timer()
            self._timer = None

    @callback
    def _on_timer(self, _now: datetime) -> None:
        self._timer = None
        if not self.armed or self.start is None:
            return
        if self.running:
            self.armed = False
            self.entry.async_create_background_task(
                self.hass, self._save(), name=f"{DOMAIN} save one-off occurrence"
            )
        self._launch(self.start, self.target, oneoff=True)

    @callback
    def _launch(
        self, start: datetime, target: float, *, oneoff: bool, schedule_id: str | None = None
    ) -> None:
        if self.running:
            self._pending_target = target
            self._pending_weekly = not oneoff
            self._pending_weekly_id = schedule_id
            self._changed()
            return
        self.running = True
        self._active_start = start
        self._active_target = target
        self._active_oneoff = oneoff
        self._pending_target = None
        self._pending_weekly = False
        self._pending_weekly_id = None
        self._cancel_reason = None
        self._task = self.entry.async_create_background_task(
            self.hass, self._run(), name=f"{DOMAIN} session"
        )

    def _cancel(self, reason: tuple[str, dict[str, Any]]) -> None:
        task = self._task
        if task and not task.done():
            # The first reason wins: a takeover must not read as a cancel.
            self._cancel_reason = self._cancel_reason or reason
            task.cancel()

    async def _run(self) -> None:
        assert self._active_start is not None
        self.mode = None
        self.starts = 0
        self._owned = False
        self.deadline = self._active_start + timedelta(
            minutes=self._setting(CONF_MAX_SESSION_MINUTES, DEFAULT_MAX_SESSION_MINUTES)
        )
        result: str
        detail: dict[str, Any] = {}
        try:
            self.state = STATE_REFRESHING
            await self._save()
            self._changed()
            self._watch_takeover()
            if not self._active_oneoff:
                assert self._active_target is not None
                self._validate_weekly_temperature(self._active_target)
            result, detail = await self._session()
        except asyncio.CancelledError:
            result, detail = self._cancel_reason or (RESULT_CANCELLED, {})
        except Exception:  # noqa: BLE001 - a session must always end cleanly
            _LOGGER.exception("Climate session failed")
            result = RESULT_ERROR
        finally:
            self._stop_watching()
        await self._finish(result, detail)

    async def _finish(self, result: str, detail: dict[str, Any]) -> None:
        was_running = self.running
        if not was_running or self._active_oneoff:
            self._unschedule()
            self.armed = False
        self.running = False
        self._owned = False
        self.state = STATE_ARMED if self.armed else STATE_IDLE
        self.last_result = result
        self.last_result_at = dt_util.utcnow()
        values = {
            "target": self._active_target if was_running else self.target,
            "starts": self.starts,
            "start": self._local_start(self._active_start if was_running else self.start),
            **detail,
        }
        self._active_start = None
        self._active_target = None
        self._active_oneoff = False
        self._pending_target = None
        self._pending_weekly = False
        self._pending_weekly_id = None
        language = self.hass.config.language
        self.last_message = messages.message(language, result, **values)
        if result not in QUIET_RESULTS:
            persistent_notification.async_create(
                self.hass,
                self.last_message,
                title=messages.title(language),
                notification_id=f"{DOMAIN}_{self.entry.entry_id}",
            )
        await self._save()
        self._changed()

    def _local_start(self, start: datetime | None = None) -> str:
        start = start or self.start
        if start is None:
            return ""
        return dt_util.as_local(start).strftime("%Y-%m-%d %H:%M")

    # --- the session ---------------------------------------------------------
    async def _session(self) -> tuple[str, dict[str, Any]]:
        snapshot = await self._fresh_snapshot()
        while True:
            if snapshot is None:
                return RESULT_UNRELIABLE_DATA, {}
            # A climate we started that is still on is not someone else's.
            running = self._owned and snapshot.ac_on is True
            if self._pending_target is not None and not running:
                if self._pending_weekly:
                    self._validate_weekly_temperature(self._pending_target)
                else:
                    self._validate_target(self._pending_target)
                self._active_target = self._pending_target
                self._pending_target = None
                self._pending_weekly = False
                self._pending_weekly_id = None
                self.mode = None
                await self._save()
                self._changed()
            assert self._active_target is not None
            decision = decide(
                replace(snapshot, ac_on=False) if running else snapshot,
                self._active_target,
                mode=self.mode,
                min_battery=self._setting(CONF_MIN_BATTERY, DEFAULT_MIN_BATTERY),
            )
            if self._pending_target is not None and running and decision.action != ABORT:
                if self._remaining() <= 0:
                    if failure := await self._stop():
                        return failure, {}
                    return RESULT_TIME_LIMIT, {}
                await self._sleep(min(RECHECK_SECONDS, self._remaining()))
                snapshot = await self._fresh_snapshot()
                continue
            outcome = await self._act(decision, running)
            if outcome is not None:
                if self._pending_target is not None and outcome[0] in QUIET_RESULTS:
                    snapshot = await self._fresh_snapshot()
                    continue
                return outcome
            snapshot = await self._fresh_snapshot()

    async def _act(
        self, decision: Decision, running: bool
    ) -> tuple[str, dict[str, Any]] | None:
        """Carry out a decision; a result ends the session, None goes on."""
        if decision.action == ABORT:
            return decision.result or RESULT_ERROR, decision.detail
        if decision.action == FINISH:
            if running and (failure := await self._stop()):
                return failure, {}
            return decision.result or RESULT_TARGET_REACHED, {}

        self.mode = decision.mode
        remaining = self._remaining()
        if remaining <= 0:
            if running and (failure := await self._stop()):
                return failure, {}
            return RESULT_TIME_LIMIT, {}
        if running:
            await self._sleep(min(RECHECK_SECONDS, remaining))
            return None
        if self.starts >= self.max_starts:
            return RESULT_MAX_STARTS, {"starts": self.starts}
        if failure := await self._start_climate():
            return failure, {}
        await self._sleep(min(CYCLE_SECONDS, self._remaining()))
        return None

    def _remaining(self) -> float:
        assert self.deadline is not None
        return (self.deadline - dt_util.utcnow()).total_seconds()

    # --- reading the car -----------------------------------------------------
    def _state(self, key: str) -> State | None:
        entity_id = self._entity(key)
        return self.hass.states.get(entity_id) if entity_id else None

    def _snapshot(self) -> Snapshot:
        plug = self._state(CONF_PLUG)
        lock = self._state(CONF_LOCK)
        ac = self._state(CONF_AC_SWITCH)
        doors = tuple(
            _on_off(self.hass.states.get(door))
            for door in self.config.get(CONF_DOORS) or []
        )
        return Snapshot(
            temperature=self._temperature(),
            soc=_float(self._state(CONF_SOC)),
            plugged=_on_off(plug) if plug else None,
            lock_state=lock.state if lock else None,
            doors_open=doors,
            ac_on=_on_off(ac),
        )

    def _temperature(self) -> float | None:
        value = _float(self._state(CONF_TEMPERATURE))
        low, high = PLAUSIBLE_TEMPERATURE
        return value if value is not None and low <= value <= high else None

    @property
    def exterior_temperature(self) -> float | None:
        value = _float(self._state(CONF_EXTERIOR_TEMPERATURE))
        low, high = PLAUSIBLE_TEMPERATURE
        return value if value is not None and low <= value <= high else None

    def _is_fresh(self, pressed: datetime) -> bool:
        """Live data, and a temperature written after the refresh was asked.

        The temperature sensor can keep its last valid value after a failed
        reading, and says so nowhere, so its own timestamp is the proof.
        """
        freshness = self._state(CONF_FRESHNESS)
        if freshness is None or freshness.state != FRESHNESS_LIVE:
            return False
        refreshing = self._state(CONF_REFRESHING)
        if refreshing is not None and refreshing.state == "on":
            return False
        temperature = self._state(CONF_TEMPERATURE)
        return (
            temperature is not None
            and self._temperature() is not None
            and temperature.last_reported >= pressed
        )

    async def _fresh_snapshot(self) -> Snapshot | None:
        """Ask the car for new data; None when it never gives reliable data."""
        self.state = STATE_REFRESHING
        self._changed()
        entities = [
            e
            for e in (
                self._entity(CONF_FRESHNESS),
                self._entity(CONF_TEMPERATURE),
                self._entity(CONF_REFRESHING),
            )
            if e
        ]
        attempts = self._setting(CONF_REFRESH_ATTEMPTS, DEFAULT_REFRESH_ATTEMPTS)
        timeout = self._setting(CONF_REFRESH_TIMEOUT, DEFAULT_REFRESH_TIMEOUT)
        snapshot: Snapshot | None = None
        for attempt in range(attempts):
            if attempt:
                await self._sleep(REFRESH_RETRY_PAUSE)
            pressed = dt_util.utcnow()
            await self.hass.services.async_call(
                "button",
                "press",
                {"entity_id": self.config[CONF_REFRESH_BUTTON]},
                blocking=True,
            )
            if await self._wait_until(
                lambda pressed=pressed: self._is_fresh(pressed), timeout, entities
            ):
                snapshot = self._snapshot()
                break
        self.state = STATE_RUNNING if self._owned else STATE_REFRESHING
        if snapshot is not None:
            self.temperature = snapshot.temperature
        self._changed()
        return snapshot

    # --- commands ------------------------------------------------------------
    def _error_marker(self) -> str | None:
        state = self._state(CONF_ERROR_EVENT)
        return state.state if state else None

    async def _start_climate(self) -> str | None:
        """Set the temperature, then switch on; a result code on failure."""
        marker = self._error_marker()
        number = self._state(CONF_TARGET_NUMBER)
        assert self._active_target is not None
        if _float(number) != self._active_target:
            await self.hass.services.async_call(
                "number",
                "set_value",
                {"entity_id": self.config[CONF_TARGET_NUMBER], "value": self._active_target},
                blocking=True,
            )
        await self.hass.services.async_call(
            "switch",
            "turn_on",
            {"entity_id": self.config[CONF_AC_SWITCH]},
            blocking=True,
        )
        # Counted when sent: the car's budget is spent whether or not it agrees.
        self.starts += 1
        self._owned = True
        ac_entity = self.config[CONF_AC_SWITCH]
        error_entity = self._entity(CONF_ERROR_EVENT)
        await self._wait_until(
            lambda: self._ac_on() or self._error_marker() != marker,
            COMMAND_TIMEOUT,
            [e for e in (ac_entity, error_entity) if e],
        )
        if self._error_marker() != marker:
            self._owned = False
            return RESULT_COMMAND_REFUSED
        if not self._ac_on():
            self._owned = False
            return RESULT_COMMAND_UNCONFIRMED
        self.state = STATE_RUNNING
        self._changed()
        return None

    async def _stop(self) -> str | None:
        """Switch off a climate that we started; a result code on refusal.

        Only called after a fresh reading showed the car locked with its
        doors closed, and only while we own the run.
        """
        if not self._owned:
            return None
        marker = self._error_marker()
        await self.hass.services.async_call(
            "switch",
            "turn_off",
            {"entity_id": self.config[CONF_AC_SWITCH]},
            blocking=True,
        )
        error_entity = self._entity(CONF_ERROR_EVENT)
        await self._wait_until(
            lambda: not self._ac_on() or self._error_marker() != marker,
            COMMAND_TIMEOUT,
            [e for e in (self.config[CONF_AC_SWITCH], error_entity) if e],
        )
        self._owned = False
        if self._error_marker() != marker:
            return RESULT_COMMAND_REFUSED
        return None

    def _ac_on(self) -> bool:
        return _on_off(self._state(CONF_AC_SWITCH)) is True

    # --- giving control back -------------------------------------------------
    def _watch_takeover(self) -> None:
        lock = self._entity(CONF_LOCK)
        doors = list(self.config.get(CONF_DOORS) or [])
        watched = [e for e in [lock, *doors] if e]

        @callback
        def _changed(event: Event) -> None:
            new = event.data.get("new_state")
            if new is None:
                return
            if event.data["entity_id"] == lock and new.state == "unlocked":
                self._cancel((RESULT_UNLOCKED, {}))
            elif event.data["entity_id"] in doors and new.state == "on":
                self._cancel((RESULT_DOOR_OPEN, {}))

        self._unwatch = async_track_state_change_event(self.hass, watched, _changed)

    def _stop_watching(self) -> None:
        if self._unwatch:
            self._unwatch()
            self._unwatch = None

    # --- waiting -------------------------------------------------------------
    async def _wait_until(
        self, check: Callable[[], bool], timeout: float, entities: list[str]
    ) -> bool:
        """True once ``check`` holds (re-tested on each state report), False on timeout."""
        if check():
            return True
        done: asyncio.Future[bool] = self.hass.loop.create_future()

        @callback
        def _poke(_event: Event) -> None:
            if not done.done() and check():
                done.set_result(True)

        @callback
        def _expire(_now: datetime) -> None:
            if not done.done():
                done.set_result(False)

        unsubscribe: list[CALLBACK_TYPE] = []
        if entities:
            unsubscribe.append(
                async_track_state_change_event(self.hass, entities, _poke)
            )
            unsubscribe.append(
                async_track_state_report_event(self.hass, entities, _poke)
            )
        unsubscribe.append(async_call_later(self.hass, max(timeout, 0), _expire))
        try:
            return await done
        finally:
            for undo in unsubscribe:
                undo()

    async def _sleep(self, seconds: float) -> None:
        await self._wait_until(lambda: False, seconds, [])

    # --- persistence ---------------------------------------------------------
    async def _save(self) -> None:
        await self._store.async_save(
            {
                "start": self.start.isoformat() if self.start else None,
                "target": self.target,
                "armed": self.armed,
                "running": self.running,
                "active_oneoff": self._active_oneoff,
                "active_start": self._active_start.isoformat() if self._active_start else None,
                "active_target": self._active_target,
                "weekly_schedules": self.weekly_schedules,
                "weekly_next": self._weekly_next.isoformat() if self._weekly_next else None,
                "last_result": self.last_result,
                "last_result_at": (
                    self.last_result_at.isoformat() if self.last_result_at else None
                ),
                "last_message": self.last_message,
            }
        )


def _parse_time(value: Any) -> datetime | None:
    return dt_util.parse_datetime(value) if isinstance(value, str) else None


def _number(value: Any, default: float) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def _float(state: State | None) -> float | None:
    if state is None:
        return None
    try:
        return float(state.state)
    except (TypeError, ValueError):
        return None


def _on_off(state: State | None) -> bool | None:
    if state is None or state.state not in ("on", "off"):
        return None
    return state.state == "on"
