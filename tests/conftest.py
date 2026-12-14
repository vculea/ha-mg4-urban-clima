"""Shared fixtures: a simulated MG SAIC car and a way to move time."""

from __future__ import annotations

import asyncio
from datetime import timedelta
from typing import Any

import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)

from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.setup import async_setup_component

from custom_components.mg4_urban_clima.const import (
    CONF_AC_SWITCH,
    CONF_CLIMATE,
    CONF_DOORS,
    CONF_ERROR_EVENT,
    CONF_FRESHNESS,
    CONF_FRONT_DEFROST,
    CONF_LOCK,
    CONF_PLUG,
    CONF_REAR_DEFROST,
    CONF_REFRESH_BUTTON,
    CONF_REFRESHING,
    CONF_SOC,
    CONF_TARGET_NUMBER,
    CONF_TEMPERATURE,
    CONF_EXTERIOR_TEMPERATURE,
    DOMAIN,
)
from custom_components.mg4_urban_clima.controller import ClimateController

BUTTON = "button.mg_update_vehicle_data"
CLIMATE = "climate.mg_climate"
TEMPERATURE = "sensor.mg_interior_temperature"
EXTERIOR_TEMPERATURE = "sensor.mg_exterior_temperature"
TARGET_NUMBER = "number.mg_climate_target_temperature"
AC = "switch.mg_air_conditioning"
FRONT_DEFROST = "switch.mg_front_defrost"
REAR_DEFROST = "switch.mg_rear_window_defrost"
DEFROST_ENTITIES = {CONF_FRONT_DEFROST: FRONT_DEFROST, CONF_REAR_DEFROST: REAR_DEFROST}
FRESHNESS = "sensor.mg_data_freshness"
REFRESHING = "binary_sensor.mg_data_refresh"
SOC = "sensor.mg_state_of_charge"
PLUG = "binary_sensor.mg_charging_gun_state"
LOCK = "lock.mg_lock"
DOORS = [f"binary_sensor.mg_door_{n}" for n in ("fl", "fr", "rl", "rr")]
ERRORS = "event.mg_command_errors"

ENTRY_DATA = {
    CONF_REFRESH_BUTTON: BUTTON,
    CONF_CLIMATE: CLIMATE,
    CONF_TEMPERATURE: TEMPERATURE,
    CONF_EXTERIOR_TEMPERATURE: EXTERIOR_TEMPERATURE,
    CONF_TARGET_NUMBER: TARGET_NUMBER,
    CONF_AC_SWITCH: AC,
    CONF_FRESHNESS: FRESHNESS,
    CONF_REFRESHING: REFRESHING,
    CONF_SOC: SOC,
    CONF_PLUG: PLUG,
    CONF_LOCK: LOCK,
    CONF_DOORS: DOORS,
    CONF_ERROR_EVENT: ERRORS,
}


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Let Home Assistant load the integration from custom_components."""
    yield


@pytest.fixture(autouse=True)
def capture_session_result(monkeypatch):
    """Keep session outcome assertions independent of exposed entities."""
    finish = ClimateController._finish

    async def record_result(controller, result, detail):
        controller.test_result = result
        await finish(controller, result, detail)

    monkeypatch.setattr(ClimateController, "_finish", record_result)


class Car:
    """Stands in for the MG SAIC entities.

    Records the service calls made on them and mirrors them into the state
    machine. Nothing happens on its own: a test sets the car's condition and
    calls ``publish`` where the real car would have reported it.
    """

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.log: list[tuple[str, str, Any]] = []
        self.temperature = 15.0
        self.exterior_temperature = 8.0
        self.soc = 80.0
        self.plugged = False
        self.locked = True
        self.doors_open = False
        self.ac_on = False
        self.defrost_on = False
        self.rear_on = False
        # What a refresh does: "live", "cached" (old data) or "none" (nothing).
        self.refresh = "live"
        # What a start does: "accept", "refuse" (error event) or "ignore".
        self.on_start = "accept"
        self._errors = 0

    async def async_install(self) -> None:
        # Set the real components up first, then take over their services;
        # otherwise loading our platforms would register over the stand-ins.
        assert await async_setup_component(self.hass, "switch", {})
        assert await async_setup_component(self.hass, "number", {})
        for service in ("turn_on", "turn_off"):
            self.hass.services.async_register("switch", service, self._switch)
        self.hass.services.async_register("number", "set_value", self._number)
        self.hass.services.async_register("button", "press", self._press)
        self.publish()

    def publish(self, *, temperature: bool = True, freshness: str = "live") -> None:
        states = self.hass.states
        states.async_set(
            CLIMATE,
            "off",
            {"min_temp": 17, "max_temp": 33, "target_temp_step": 1},
        )
        if temperature:
            states.async_set(TEMPERATURE, str(self.temperature))
        states.async_set(EXTERIOR_TEMPERATURE, str(self.exterior_temperature))
        states.async_set(FRESHNESS, freshness)
        states.async_set(REFRESHING, "off")
        states.async_set(SOC, str(self.soc))
        states.async_set(PLUG, "on" if self.plugged else "off")
        states.async_set(LOCK, "locked" if self.locked else "unlocked")
        for door in DOORS:
            states.async_set(door, "on" if self.doors_open else "off")
        states.async_set(AC, "on" if self.ac_on else "off")
        states.async_set(FRONT_DEFROST, "on" if self.defrost_on else "off")
        states.async_set(REAR_DEFROST, "on" if self.rear_on else "off")
        if states.get(TARGET_NUMBER) is None:
            states.async_set(TARGET_NUMBER, "21")
        if states.get(ERRORS) is None:
            states.async_set(ERRORS, "unknown")

    async def _press(self, call: ServiceCall) -> None:
        self.log.append((call.data["entity_id"], "press", None))
        if self.refresh == "live":
            self.publish()
        elif self.refresh == "cached":
            self.publish(freshness="cached")

    async def _switch(self, call: ServiceCall) -> None:
        entity_id = call.data["entity_id"]
        own = self.hass.data["switch"].get_entity(entity_id)
        if own is not None:
            await getattr(own, f"async_{call.service}")()
            return
        self.log.append((entity_id, call.service, None))
        flag = {AC: "ac_on", FRONT_DEFROST: "defrost_on", REAR_DEFROST: "rear_on"}[entity_id]
        if call.service == "turn_off":
            setattr(self, flag, False)
        elif self.on_start == "accept":
            setattr(self, flag, True)
        elif self.on_start == "refuse":
            self._errors += 1
            self.hass.states.async_set(ERRORS, f"2026-01-01T00:00:0{self._errors}")
        self.hass.states.async_set(entity_id, "on" if getattr(self, flag) else "off")

    async def _number(self, call: ServiceCall) -> None:
        entity_id = call.data["entity_id"]
        own = self.hass.data["number"].get_entity(entity_id)
        if own is not None:
            await own.async_set_native_value(call.data["value"])
            return
        self.log.append((entity_id, "set_value", call.data["value"]))
        self.hass.states.async_set(entity_id, str(call.data["value"]))

    def commands(self) -> list[tuple[str, str, Any]]:
        """Calls that are not a data refresh."""
        return [c for c in self.log if c[1] != "press"]

    def presses(self) -> int:
        return sum(1 for c in self.log if c[1] == "press")


@pytest.fixture
async def car(hass: HomeAssistant) -> Car:
    simulated = Car(hass)
    await simulated.async_install()
    return simulated


async def settle(hass: HomeAssistant) -> None:
    """Let the session task run until it waits again."""
    for _ in range(40):
        await asyncio.sleep(0)
    await hass.async_block_till_done()


async def advance(hass: HomeAssistant, freezer, seconds: float) -> None:
    freezer.tick(timedelta(seconds=seconds))
    async_fire_time_changed(hass)
    await settle(hass)


async def setup_entry(
    hass: HomeAssistant, data: dict[str, Any] | None = None, **extra: Any
) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN, title="MG4", data={**ENTRY_DATA, **(data or {})}, **extra
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def controller_of(hass: HomeAssistant, entry: MockConfigEntry):
    return hass.data[DOMAIN][entry.entry_id]
