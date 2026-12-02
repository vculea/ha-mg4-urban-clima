"""Discovery, config flow and the entities that carry the schedule."""

from __future__ import annotations

from datetime import timedelta

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.util import dt as dt_util

from custom_components.mg4_urban_clima.const import (
    CONF_AC_SWITCH,
    CONF_CLIMATE,
    CONF_DOORS,
    CONF_ERROR_EVENT,
    CONF_FRESHNESS,
    CONF_LOCK,
    CONF_PLUG,
    CONF_REFRESH_BUTTON,
    CONF_REFRESHING,
    CONF_SOC,
    CONF_TARGET_NUMBER,
    CONF_TEMPERATURE,
    CONF_EXTERIOR_TEMPERATURE,
    DOMAIN,
    STATE_ARMED,
)
from custom_components.mg4_urban_clima.discovery import discover_car

from .conftest import ENTRY_DATA, Car, advance, controller_of, setup_entry

# domain, unique-id suffix as MG SAIC writes it, entity id with the car's name
MG_ENTITIES = [
    ("button", "update_vehicle_data_button", "living_room_mg_update_vehicle_data"),
    ("climate", "climate", "living_room_mg_climate"),
    ("sensor", "interiorTemperature", "living_room_mg_interior_temperature"),
    ("number", "climate_target_temp", "living_room_mg_climate_target_temperature"),
    ("switch", "ac_switch", "living_room_mg_air_conditioning"),
    ("sensor", "data_freshness", "living_room_mg_data_freshness"),
    ("binary_sensor", "data_refresh", "living_room_mg_data_refresh"),
    ("sensor", "extendedData1_soc", "living_room_mg_state_of_charge"),
    ("binary_sensor", "chargingGunState_binary_sensor", "living_room_mg_charging_gun"),
    ("lock", "lock", "living_room_mg_lock"),
    ("binary_sensor", "driverDoor_binary_sensor", "living_room_mg_door_front_left"),
    ("binary_sensor", "passengerDoor_binary_sensor", "living_room_mg_door_front_right"),
    ("binary_sensor", "rearLeftDoor_binary_sensor", "living_room_mg_door_rear_left"),
    ("binary_sensor", "rearRightDoor_binary_sensor", "living_room_mg_door_rear_right"),
    ("event", "command_errors_event", "living_room_mg_command_errors"),
    # Same device, not ours: must not be picked up.
    ("sensor", "exteriorTemperature", "living_room_mg_exterior_temperature"),
    ("switch", "charging_switch", "living_room_mg_charging"),
]


def _register_mg_car(hass: HomeAssistant) -> dict[str, str]:
    mg = MockConfigEntry(domain="mg_saic", title="MG")
    mg.add_to_hass(hass)
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=mg.entry_id, identifiers={("mg_saic", "VIN1")}
    )
    registry = er.async_get(hass)
    ids: dict[str, str] = {}
    for domain, suffix, object_id in MG_ENTITIES:
        entry = registry.async_get_or_create(
            domain,
            "mg_saic",
            f"{mg.entry_id}_VIN1_{suffix}",
            suggested_object_id=object_id,
            config_entry=mg,
            device_id=device.id,
        )
        ids[object_id] = entry.entity_id
    return ids


async def test_discovery_finds_the_cars_entities_from_one_of_them(hass):
    ids = _register_mg_car(hass)

    found = discover_car(hass, ids["living_room_mg_lock"])

    assert found == {
        CONF_REFRESH_BUTTON: ids["living_room_mg_update_vehicle_data"],
        CONF_CLIMATE: ids["living_room_mg_climate"],
        CONF_TEMPERATURE: ids["living_room_mg_interior_temperature"],
        CONF_EXTERIOR_TEMPERATURE: ids["living_room_mg_exterior_temperature"],
        CONF_TARGET_NUMBER: ids["living_room_mg_climate_target_temperature"],
        CONF_AC_SWITCH: ids["living_room_mg_air_conditioning"],
        CONF_FRESHNESS: ids["living_room_mg_data_freshness"],
        CONF_REFRESHING: ids["living_room_mg_data_refresh"],
        CONF_SOC: ids["living_room_mg_state_of_charge"],
        CONF_PLUG: ids["living_room_mg_charging_gun"],
        CONF_LOCK: ids["living_room_mg_lock"],
        CONF_ERROR_EVENT: ids["living_room_mg_command_errors"],
        CONF_DOORS: sorted(
            ids[f"living_room_mg_door_{d}"]
            for d in ("front_left", "front_right", "rear_left", "rear_right")
        ),
    }


async def test_discovery_of_an_unknown_entity_finds_nothing(hass):
    assert discover_car(hass, "sensor.nowhere") == {}


async def test_config_flow_creates_an_entry_from_the_reviewed_entities(
    hass: HomeAssistant, car: Car
):
    ids = _register_mg_car(hass)
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {"name": "My MG4", "car_entity": ids["living_room_mg_lock"]},
    )
    assert result["step_id"] == "entities"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], ENTRY_DATA
    )

    assert result["type"] == FlowResultType.CREATE_ENTRY
    assert result["title"] == "My MG4"
    assert result["data"][CONF_CLIMATE] == ENTRY_DATA[CONF_CLIMATE]


async def test_config_flow_rejects_a_climate_that_does_not_exist(hass, car):
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"name": "MG4", "car_entity": "lock.x"}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {**ENTRY_DATA, CONF_CLIMATE: "climate.missing"}
    )

    assert result["type"] == FlowResultType.FORM
    assert result["errors"] == {CONF_CLIMATE: "climate_not_found"}


async def test_the_same_car_cannot_be_added_twice(hass, car):
    MockConfigEntry(
        domain=DOMAIN, data=ENTRY_DATA, unique_id=ENTRY_DATA[CONF_CLIMATE]
    ).add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"name": "MG4", "car_entity": "lock.x"}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], ENTRY_DATA
    )

    assert result["type"] == FlowResultType.ABORT


async def test_options_keep_whole_numbers_and_clear_optional_entities(hass, car):
    entry = await setup_entry(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    form = {
        key: value
        for key, value in ENTRY_DATA.items()
        if key not in (CONF_PLUG, CONF_REFRESHING)
    }
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {**form, "max_starts": 3.0, "min_battery": 30.0, "max_session_minutes": 45.0,
         "refresh_attempts": 2.0, "refresh_timeout_seconds": 60.0},
    )
    await hass.async_block_till_done()

    assert result["type"] == FlowResultType.CREATE_ENTRY
    assert result["data"]["max_starts"] == 3
    assert isinstance(result["data"]["max_starts"], int)
    assert result["data"][CONF_PLUG] is None
    assert controller_of(hass, entry).max_starts == 3


async def test_the_schedule_can_be_set_through_its_entities(hass, freezer, car):
    entry = await setup_entry(hass)
    rig = controller_of(hass, entry)
    start = dt_util.utcnow() + timedelta(hours=2)

    await hass.services.async_call(
        "datetime",
        "set_value",
        {"entity_id": "datetime.mg4_start", "datetime": start.isoformat()},
        blocking=True,
    )
    await hass.services.async_call(
        "number",
        "set_value",
        {"entity_id": "number.mg4_target_temperature", "value": 24},
        blocking=True,
    )
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": "switch.mg4_armed"}, blocking=True
    )

    assert rig.state == STATE_ARMED
    assert rig.target == 24
    assert hass.states.get("sensor.mg4_session").state == STATE_ARMED
    number = hass.states.get("number.mg4_target_temperature")
    assert (number.attributes["min"], number.attributes["max"]) == (17, 33)

    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": "switch.mg4_armed"}, blocking=True
    )
    assert hass.states.get("sensor.mg4_session").state == "idle"
    assert hass.states.get("sensor.mg4_last_result").state == "cancelled"


async def test_arm_and_cancel_actions(hass, freezer, car):
    await setup_entry(hass)
    start = dt_util.utcnow() + timedelta(hours=1)

    await hass.services.async_call(
        DOMAIN,
        "arm",
        {
            "entity_id": "sensor.mg4_session",
            "start": start.isoformat(),
            "temperature": 23,
        },
        blocking=True,
    )
    state = hass.states.get("sensor.mg4_session")
    assert state.state == STATE_ARMED
    assert state.attributes["target_temperature"] == 23

    await hass.services.async_call(
        DOMAIN, "cancel", {"entity_id": "sensor.mg4_session"}, blocking=True
    )
    assert hass.states.get("sensor.mg4_session").state == "idle"


async def test_arming_without_a_start_time_is_refused(hass, car):
    await setup_entry(hass)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            "switch", "turn_on", {"entity_id": "switch.mg4_armed"}, blocking=True
        )


async def test_the_schedule_is_kept_across_a_reload(hass, freezer, car):
    entry = await setup_entry(hass)
    rig = controller_of(hass, entry)
    start = dt_util.utcnow() + timedelta(hours=1)
    await rig.async_arm(start, 23)

    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    rig = controller_of(hass, entry)

    assert rig.armed and rig.target == 23 and rig.start == start
    await advance(hass, freezer, 3600)
    assert rig.running
