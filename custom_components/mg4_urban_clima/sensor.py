"""Sensors: the session's state and the result of the last one."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv, entity_platform
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import (
    ATTR_START,
    ATTR_TEMPERATURE,
    DOMAIN,
    RESULTS,
    SERVICE_ARM,
    SERVICE_CANCEL,
    STATES,
)
from .controller import ClimateController
from .entity import ControllerEntity


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    controller: ClimateController = hass.data[DOMAIN][entry.entry_id]
    async_add_entities([SessionSensor(controller), LastResultSensor(controller)])

    platform = entity_platform.async_get_current_platform()
    platform.async_register_entity_service(
        SERVICE_ARM,
        {
            vol.Required(ATTR_START): cv.datetime,
            vol.Optional(ATTR_TEMPERATURE): vol.Coerce(float),
        },
        "async_arm",
    )
    platform.async_register_entity_service(SERVICE_CANCEL, None, "async_cancel")
    platform.async_register_entity_service(
        "save_weekly_schedule",
        {
            vol.Required("time"): str,
            vol.Required("days"): [vol.All(vol.Coerce(int), vol.Range(min=0, max=6))],
            vol.Required("temperature"): vol.Coerce(float),
            vol.Optional("schedule_id"): str,
        },
        "async_save_weekly_schedule",
    )
    platform.async_register_entity_service(
        "delete_weekly_schedule",
        {vol.Required("schedule_id"): str},
        "async_delete_weekly_schedule",
    )
    platform.async_register_entity_service(
        "set_weekly_schedule_enabled",
        {vol.Required("schedule_id"): str, vol.Required("enabled"): cv.boolean},
        "async_set_weekly_schedule_enabled",
    )


def _iso(value) -> str | None:
    return value.isoformat() if value else None


class SessionSensor(ControllerEntity, SensorEntity):
    """State of the schedule; attributes carry what the card shows."""

    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATES

    def __init__(self, controller: ClimateController) -> None:
        super().__init__(controller, "session")

    @property
    def native_value(self) -> str:
        return self.controller.state

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        c = self.controller
        low, high, step = c.temperature_range()
        return {
            "armed": c.armed,
            "start": _iso(c.start),
            "target_temperature": c._active_target if c.running else c.target,
            "min_temperature": low,
            "max_temperature": high,
            "temperature_step": step,
            "deadline": _iso(c.deadline) if c.running else None,
            "mode": c.mode if c.running else None,
            "starts": c.starts if c.running else None,
            "max_starts": c.max_starts,
            "interior_temperature": c.temperature,
            "exterior_temperature": c.exterior_temperature,
            "last_result": c.last_result,
            "last_result_at": _iso(c.last_result_at),
            "last_message": c.last_message,
            "weekly_schedules": c.weekly_schedules,
            "pending_temperature": c._pending_target,
        }

    async def async_arm(self, start, temperature: float | None = None) -> None:
        await self.controller.async_arm(start, temperature)

    async def async_cancel(self) -> None:
        await self.controller.async_disarm()

    async def async_save_weekly_schedule(
        self, time: str, days: list[int], temperature: float, schedule_id: str | None = None
    ) -> None:
        await self.controller.async_save_weekly(time, days, temperature, schedule_id)

    async def async_delete_weekly_schedule(self, schedule_id: str) -> None:
        await self.controller.async_delete_weekly(schedule_id)

    async def async_set_weekly_schedule_enabled(self, schedule_id: str, enabled: bool) -> None:
        await self.controller.async_set_weekly_enabled(schedule_id, enabled)


class LastResultSensor(ControllerEntity, SensorEntity):
    """How the last session ended, with the explanation as an attribute."""

    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = RESULTS

    def __init__(self, controller: ClimateController) -> None:
        super().__init__(controller, "last_result")

    @property
    def native_value(self) -> str | None:
        return self.controller.last_result

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        c = self.controller
        return {"finished_at": _iso(c.last_result_at), "message": c.last_message}
