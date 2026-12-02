"""Weekly schedules against the simulated car."""

from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

import pytest

from homeassistant.components import persistent_notification
from homeassistant.exceptions import ServiceValidationError
from homeassistant.util import dt as dt_util

from custom_components.mg4_urban_clima.const import DOMAIN, RESULT_MAX_STARTS, RESULT_UNLOCKED
from custom_components.mg4_urban_clima.weekly import next_occurrence

from .conftest import AC, TARGET_NUMBER, advance, controller_of, setup_entry


def future_minute(minutes: int) -> datetime:
    return dt_util.utcnow().replace(second=0, microsecond=0) + timedelta(minutes=minutes)


async def test_weekly_crud_and_reload(hass, car):
    entry = await setup_entry(hass)
    controller = controller_of(hass, entry)
    await controller.async_save_weekly("07:30", [0, 1], 21)
    schedule_id = controller.weekly_schedules[0]["id"]
    await controller.async_save_weekly("08:30", [2], 22, schedule_id)
    assert hass.states.get("sensor.mg4_session").attributes["weekly_schedules"] == [
        {"id": schedule_id, "time": "08:30", "days": [2], "temperature": 22, "enabled": True}
    ]
    assert await hass.config_entries.async_reload(entry.entry_id)
    controller = controller_of(hass, entry)
    assert controller.weekly_schedules[0]["id"] == schedule_id
    await controller.async_delete_weekly(schedule_id)
    assert controller.weekly_schedules == []


async def test_weekly_services_create_edit_and_delete(hass, car):
    controller = controller_of(hass, await setup_entry(hass))
    data = {"entity_id": "sensor.mg4_session", "time": "07:30", "days": [0, 4], "temperature": 22}
    await hass.services.async_call(DOMAIN, "save_weekly_schedule", data, blocking=True)
    schedule_id = controller.weekly_schedules[0]["id"]
    await hass.services.async_call(
        DOMAIN, "save_weekly_schedule", {**data, "schedule_id": schedule_id, "temperature": 23},
        blocking=True,
    )
    assert controller.weekly_schedules[0]["temperature"] == 23
    await hass.services.async_call(
        DOMAIN, "delete_weekly_schedule",
        {"entity_id": "sensor.mg4_session", "schedule_id": schedule_id},
        blocking=True,
    )
    assert not controller.weekly_schedules


async def test_weekly_rejects_invalid_and_conflicting_schedules(hass, car):
    controller = controller_of(hass, await setup_entry(hass))
    await controller.async_save_weekly("07:30", [0], 21)
    for at, days, temperature in [
        ("25:00", [0], 21),
        ("07:30", [], 21),
        ("07:30", [0], 22),
        ("08:00", [0], 13),
        ("08:00", [0], 21.5),
    ]:
        with pytest.raises(ServiceValidationError):
            await controller.async_save_weekly(at, days, temperature)
    assert len(controller.weekly_schedules) == 1


async def test_weekly_runs_without_discarding_future_oneoff(hass, freezer, car):
    controller = controller_of(hass, await setup_entry(hass))
    first = future_minute(2)
    oneoff = first + timedelta(minutes=30)
    await controller.async_arm(oneoff, 23)
    local = dt_util.as_local(first)
    await controller.async_save_weekly(local.strftime("%H:%M"), [local.weekday()], 22)
    await advance(hass, freezer, (first - dt_util.utcnow()).total_seconds())
    assert car.commands() == [(TARGET_NUMBER, "set_value", 22), (AC, "turn_on", None)]
    assert controller.armed and controller.start == oneoff and controller.target == 23


async def test_overlap_waits_for_cycle_and_keeps_start_budget(hass, freezer, car):
    controller = controller_of(hass, await setup_entry(hass))
    first = future_minute(2)
    second = first + timedelta(minutes=2)
    for when, temperature in ((first, 22), (second, 24)):
        local = dt_util.as_local(when)
        await controller.async_save_weekly(local.strftime("%H:%M"), [local.weekday()], temperature)
    await advance(hass, freezer, (first - dt_util.utcnow()).total_seconds())
    await advance(hass, freezer, 120)
    assert car.commands() == [(TARGET_NUMBER, "set_value", 22), (AC, "turn_on", None)]
    car.ac_on = False
    await advance(hass, freezer, 9 * 60)
    assert car.commands() == [
        (TARGET_NUMBER, "set_value", 22),
        (AC, "turn_on", None),
        (TARGET_NUMBER, "set_value", 24),
        (AC, "turn_on", None),
    ]
    car.ac_on = False
    await advance(hass, freezer, 11 * 60)
    assert controller.last_result == RESULT_MAX_STARTS


async def test_oneoff_due_during_weekly_session_waits_for_the_next_cycle(hass, freezer, car):
    controller = controller_of(hass, await setup_entry(hass))
    first = future_minute(2)
    local = dt_util.as_local(first)
    await controller.async_save_weekly(local.strftime("%H:%M"), [local.weekday()], 22)
    await controller.async_arm(first + timedelta(minutes=2), 24)
    await advance(hass, freezer, (first - dt_util.utcnow()).total_seconds())
    await advance(hass, freezer, 120)
    assert not controller.armed
    assert controller._pending_target == 24
    car.ac_on = False
    await advance(hass, freezer, 9 * 60)
    assert car.commands()[-2:] == [(TARGET_NUMBER, "set_value", 24), (AC, "turn_on", None)]


async def test_unlock_while_replacement_waits_sends_no_further_commands(hass, freezer, car):
    controller = controller_of(hass, await setup_entry(hass))
    first = future_minute(2)
    for when, temperature in ((first, 22), (first + timedelta(minutes=2), 24)):
        local = dt_util.as_local(when)
        await controller.async_save_weekly(local.strftime("%H:%M"), [local.weekday()], temperature)
    await advance(hass, freezer, (first - dt_util.utcnow()).total_seconds())
    await advance(hass, freezer, 120)
    commands = list(car.commands())
    car.locked = False
    car.publish()
    await advance(hass, freezer, 60)
    assert controller.last_result == RESULT_UNLOCKED
    assert car.commands() == commands


@pytest.mark.parametrize("operation", ["delete", "disable"])
async def test_removing_a_waiting_replacement_does_not_apply_it(hass, freezer, car, operation):
    controller = controller_of(hass, await setup_entry(hass))
    first = future_minute(2)
    for when, temperature in ((first, 22), (first + timedelta(minutes=2), 24)):
        local = dt_util.as_local(when)
        await controller.async_save_weekly(local.strftime("%H:%M"), [local.weekday()], temperature)
    second_id = controller.weekly_schedules[1]["id"]
    await advance(hass, freezer, (first - dt_util.utcnow()).total_seconds())
    await advance(hass, freezer, 120)
    assert controller._pending_target == 24
    if operation == "delete":
        await controller.async_delete_weekly(second_id)
    else:
        await controller.async_set_weekly_enabled(second_id, False)
    assert controller._pending_target is None
    car.ac_on = False
    await advance(hass, freezer, 9 * 60)
    assert (TARGET_NUMBER, "set_value", 24) not in car.commands()


async def test_disabling_is_persistent_editable_and_does_not_run(hass, freezer, car):
    entry = await setup_entry(hass)
    controller = controller_of(hass, entry)
    when = future_minute(2)
    local = dt_util.as_local(when)
    await controller.async_save_weekly(local.strftime("%H:%M"), [local.weekday()], 22)
    schedule_id = controller.weekly_schedules[0]["id"]
    await hass.services.async_call(
        DOMAIN, "set_weekly_schedule_enabled",
        {"entity_id": "sensor.mg4_session", "schedule_id": schedule_id, "enabled": False},
        blocking=True,
    )
    await controller.async_save_weekly(local.strftime("%H:%M"), [local.weekday()], 23, schedule_id)
    assert controller.weekly_schedules[0]["enabled"] is False
    assert await hass.config_entries.async_reload(entry.entry_id)
    controller = controller_of(hass, entry)
    assert controller.weekly_schedules[0]["enabled"] is False
    await advance(hass, freezer, (when - dt_util.utcnow()).total_seconds())
    assert car.presses() == 0 and not car.commands()
    assert await hass.config_entries.async_reload(entry.entry_id)
    controller = controller_of(hass, entry)
    assert not persistent_notification._async_get_or_create_notifications(hass)
    await controller.async_set_weekly_enabled(schedule_id, True)
    assert controller._weekly_next > dt_util.utcnow()
    await advance(hass, freezer, 7 * 24 * 3600)
    assert car.commands() == [(TARGET_NUMBER, "set_value", 23), (AC, "turn_on", None)]


async def test_disabled_stale_timer_cannot_start_or_cancel_another_schedule(hass, freezer, car):
    controller = controller_of(hass, await setup_entry(hass))
    first = future_minute(2)
    for when, temperature in ((first, 22), (first + timedelta(minutes=2), 24)):
        local = dt_util.as_local(when)
        await controller.async_save_weekly(local.strftime("%H:%M"), [local.weekday()], temperature)
    stale = controller.weekly_schedules[0]
    await controller.async_set_weekly_enabled(stale["id"], False)
    controller._on_weekly_timer(first, stale)
    assert not controller.running and car.presses() == 0
    await advance(hass, freezer, (first + timedelta(minutes=2) - dt_util.utcnow()).total_seconds())
    assert car.commands() == [(TARGET_NUMBER, "set_value", 24), (AC, "turn_on", None)]


async def test_disabling_current_schedule_does_not_send_commands_or_cancel_session(hass, freezer, car):
    controller = controller_of(hass, await setup_entry(hass))
    when = future_minute(2)
    local = dt_util.as_local(when)
    await controller.async_save_weekly(local.strftime("%H:%M"), [local.weekday()], 22)
    schedule_id = controller.weekly_schedules[0]["id"]
    await advance(hass, freezer, (when - dt_util.utcnow()).total_seconds())
    commands = list(car.commands())
    await controller.async_set_weekly_enabled(schedule_id, False)
    assert controller.running
    assert controller._weekly_next is None
    assert car.commands() == commands


async def test_existing_schedule_without_enabled_flag_remains_enabled(hass, hass_storage, freezer, car):
    when = future_minute(2)
    local = dt_util.as_local(when)
    hass_storage[f"{DOMAIN}.old"] = {
        "version": 1,
        "minor_version": 1,
        "key": f"{DOMAIN}.old",
        "data": {"weekly_schedules": [
            {"id": "old", "time": local.strftime("%H:%M"),
             "days": [local.weekday()], "temperature": 22}
        ]},
    }
    await setup_entry(hass, entry_id="old")
    await advance(hass, freezer, (when - dt_util.utcnow()).total_seconds())
    assert car.commands() == [(TARGET_NUMBER, "set_value", 22), (AC, "turn_on", None)]


async def test_cancelling_before_session_task_starts_leaves_no_running_session(
    hass, car, monkeypatch
):
    controller = controller_of(hass, await setup_entry(hass))
    monkeypatch.setattr(
        type(controller.entry),
        "async_create_background_task",
        lambda _entry, hass, coro, **_kwargs: hass.loop.create_task(coro),
    )
    controller._launch(dt_util.utcnow(), 22, oneoff=False)
    await controller.async_disarm()
    assert not controller.running
    assert not car.commands()


async def test_occurrence_repeats_the_following_week(hass, freezer, car):
    controller = controller_of(hass, await setup_entry(hass))
    first = future_minute(2)
    local = dt_util.as_local(first)
    car.temperature = 22
    await controller.async_save_weekly(local.strftime("%H:%M"), [local.weekday()], 22)
    await advance(hass, freezer, (first - dt_util.utcnow()).total_seconds())
    assert car.presses() == 1
    await advance(hass, freezer, 7 * 24 * 3600)
    assert car.presses() == 2
    assert not car.commands()


async def test_missed_weekly_occurrence_is_not_run_after_restart(hass, hass_storage, car):
    missed = dt_util.utcnow() - timedelta(minutes=5)
    local = dt_util.as_local(missed)
    hass_storage[f"{DOMAIN}.weekly"] = {
        "version": 1,
        "minor_version": 1,
        "key": f"{DOMAIN}.weekly",
        "data": {
            "weekly_schedules": [
                {"id": "test", "time": local.strftime("%H:%M"),
                 "days": [local.weekday()], "temperature": 22}
            ],
            "weekly_next": missed.isoformat(),
        },
    }
    controller = controller_of(hass, await setup_entry(hass, entry_id="weekly"))
    assert controller.weekly_schedules
    assert controller._weekly_next > dt_util.utcnow()
    assert not car.commands() and car.presses() == 0
    assert persistent_notification._async_get_or_create_notifications(hass)


def test_dst_skips_missing_time_and_runs_only_first_fold():
    zone = ZoneInfo("Europe/Bucharest")
    spring = datetime(2026, 3, 29, 0, 0, tzinfo=timezone.utc)
    assert next_occurrence(spring, zone, [6], "03:30") == datetime(
        2026, 4, 5, 0, 30, tzinfo=timezone.utc
    )
    after_first_fold = datetime(2026, 10, 25, 1, 0, tzinfo=timezone.utc)
    assert next_occurrence(after_first_fold, zone, [6], "03:30") == datetime(
        2026, 11, 1, 1, 30, tzinfo=timezone.utc
    )
