"""Sessions end to end against a simulated car."""

from __future__ import annotations

from datetime import timedelta

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from homeassistant.components import persistent_notification
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from custom_components.mg4_urban_clima.const import (
    CYCLE_SECONDS,
    DOMAIN,
    RESULT_ALREADY_AT_TARGET,
    RESULT_CANCELLED,
    RESULT_COMMAND_REFUSED,
    RESULT_COMMAND_UNCONFIRMED,
    RESULT_DOOR_OPEN,
    RESULT_INTERRUPTED,
    RESULT_LOW_BATTERY,
    RESULT_MANUAL_CONTROL,
    RESULT_MAX_STARTS,
    RESULT_TARGET_REACHED,
    RESULT_TIME_LIMIT,
    RESULT_UNLOCKED,
    RESULT_UNRELIABLE_DATA,
    STATE_IDLE,
    STATE_RUNNING,
)

from .conftest import (
    AC,
    DEFROST_ENTITIES,
    EXTERIOR_TEMPERATURE,
    FRONT_DEFROST,
    REAR_DEFROST,
    TEMPERATURE,
    TARGET_NUMBER,
    Car,
    advance,
    controller_of,
    settle,
    setup_entry,
)

TARGET = 22.0
LEAD = 300


async def schedule_and_start(hass, freezer, controller, target=TARGET, **options) -> None:
    """Schedule a weekly occurrence and let its start time arrive."""
    start = (dt_util.utcnow() + timedelta(seconds=LEAD)).replace(second=0, microsecond=0)
    local = dt_util.as_local(start)
    await controller.async_save_weekly(
        local.strftime("%H:%M"), [local.weekday()], target, **options
    )
    await advance(hass, freezer, (start - dt_util.utcnow()).total_seconds())


async def end_of_cycle(hass, freezer) -> None:
    await advance(hass, freezer, CYCLE_SECONDS)


async def run_to_end(hass, freezer, controller, step=60, limit=200) -> None:
    for _ in range(limit):
        if not controller.running:
            return
        await advance(hass, freezer, step)
    raise AssertionError("session did not end")


@pytest.fixture
async def rig(hass: HomeAssistant, car: Car):
    entry = await setup_entry(hass)
    return controller_of(hass, entry)


async def test_temperature_attributes_follow_source_sensors(hass, car, rig):
    hass.states.async_set(TEMPERATURE, "19")
    hass.states.async_set(EXTERIOR_TEMPERATURE, "7")
    await settle(hass)

    attributes = hass.states.get("sensor.mg4_session").attributes
    assert attributes["interior_temperature"] == 19
    assert attributes["exterior_temperature"] == 7


@pytest.mark.parametrize(
    ("locked", "doors_open", "expected_result"),
    [(False, False, RESULT_UNLOCKED), (True, True, RESULT_DOOR_OPEN)],
)
async def test_user_cancel_does_not_stop_climate_when_safety_check_fails(
    hass, freezer, car, rig, locked, doors_open, expected_result
):
    await schedule_and_start(hass, freezer, rig)
    car.locked = locked
    car.doors_open = doors_open

    await rig.async_cancel()

    assert rig.test_result == expected_result
    assert (AC, "turn_off", None) not in car.commands()


async def test_heats_and_ends_when_the_target_is_reached(hass, freezer, car, rig):
    await schedule_and_start(hass, freezer, rig)

    assert rig.state == STATE_RUNNING
    # Temperature is set before the climate is switched on.
    assert car.commands() == [
        (TARGET_NUMBER, "set_value", TARGET),
        (AC, "turn_on", None),
    ]

    car.ac_on = False
    car.temperature = 22.0
    await end_of_cycle(hass, freezer)

    assert rig.test_result == RESULT_TARGET_REACHED
    assert rig.state == STATE_IDLE
    assert len(car.commands()) == 2  # nothing sent after the target
    assert car.presses() == 2  # before the start, and at the end of the cycle


async def test_cools_in_summer_and_target_is_met_at_or_below(hass, freezer, car, rig):
    car.temperature = 31.0
    await schedule_and_start(hass, freezer, rig)
    assert car.commands()[-1] == (AC, "turn_on", None)

    car.ac_on = False
    car.temperature = 22.0
    await end_of_cycle(hass, freezer)
    assert rig.test_result == RESULT_TARGET_REACHED


async def test_a_car_already_at_the_target_is_left_alone(hass, freezer, car, rig):
    car.temperature = TARGET
    await schedule_and_start(hass, freezer, rig)

    assert rig.test_result == RESULT_ALREADY_AT_TARGET
    assert car.commands() == []
    assert car.presses() == 1


async def test_runs_again_until_the_start_limit_then_stops_asking(
    hass, freezer, car, rig
):
    await schedule_and_start(hass, freezer, rig)
    for temperature in (18.0, 19.0):
        car.ac_on = False
        car.temperature = temperature
        await end_of_cycle(hass, freezer)

    assert rig.test_result == RESULT_MAX_STARTS
    assert [c[1] for c in car.commands()] == ["set_value", "turn_on", "turn_on"]
    assert persistent_notification._async_get_or_create_notifications(hass)


async def test_stops_a_climate_that_reached_the_target_while_still_on(
    hass, freezer, car, rig
):
    await schedule_and_start(hass, freezer, rig)
    car.temperature = 23.0  # AC still on in the car
    await end_of_cycle(hass, freezer)

    assert rig.test_result == RESULT_TARGET_REACHED
    assert car.commands()[-1] == (AC, "turn_off", None)
    assert not car.ac_on


async def test_stops_at_the_time_limit_when_it_still_owns_the_run(hass, freezer, car):
    entry = await setup_entry(hass, options={"max_session_minutes": 20})
    rig = controller_of(hass, entry)
    await schedule_and_start(hass, freezer, rig)
    await run_to_end(hass, freezer, rig)

    assert rig.test_result == RESULT_TIME_LIMIT
    assert car.commands()[-1] == (AC, "turn_off", None)


async def test_data_that_never_turns_live_ends_the_session_quietly_of_commands(
    hass, freezer, car, rig
):
    car.refresh = "cached"
    await schedule_and_start(hass, freezer, rig)
    await run_to_end(hass, freezer, rig, step=30)

    assert rig.test_result == RESULT_UNRELIABLE_DATA
    assert car.presses() == 3
    assert car.commands() == []


async def test_a_temperature_not_rewritten_after_the_refresh_is_not_trusted(
    hass, freezer, car, rig
):
    # Live freshness, but the sensor kept its old value and never reported.
    car.refresh = "none"
    await advance(hass, freezer, 60)
    car.publish()
    await advance(hass, freezer, 60)
    await schedule_and_start(hass, freezer, rig)
    await run_to_end(hass, freezer, rig, step=30)

    assert rig.test_result == RESULT_UNRELIABLE_DATA
    assert car.commands() == []


async def test_a_refused_command_ends_the_session(hass, freezer, car, rig):
    car.on_start = "refuse"
    await schedule_and_start(hass, freezer, rig)
    await settle(hass)

    assert rig.test_result == RESULT_COMMAND_REFUSED
    assert [c[1] for c in car.commands()] == ["set_value", "turn_on"]


async def test_a_command_the_car_never_confirms_ends_the_session(
    hass, freezer, car, rig
):
    car.on_start = "ignore"
    await schedule_and_start(hass, freezer, rig)
    await run_to_end(hass, freezer, rig, step=30)

    assert rig.test_result == RESULT_COMMAND_UNCONFIRMED
    assert [c[1] for c in car.commands()] == ["set_value", "turn_on"]


@pytest.mark.parametrize(
    ("plugged", "soc", "result"),
    [
        (False, 19.0, RESULT_LOW_BATTERY),
        (True, 19.0, None),
        (False, 20.0, None),
    ],
)
async def test_battery_minimum_applies_only_when_not_plugged_in(
    hass, freezer, car, rig, plugged, soc, result
):
    car.plugged, car.soc = plugged, soc
    await schedule_and_start(hass, freezer, rig)

    if result:
        assert rig.test_result == result
        assert car.commands() == []
    else:
        assert rig.state == STATE_RUNNING


async def test_an_open_door_before_the_start_hands_control_back(
    hass, freezer, car, rig
):
    car.doors_open = True
    await schedule_and_start(hass, freezer, rig)

    assert rig.test_result == RESULT_DOOR_OPEN
    assert car.commands() == []


async def test_a_climate_started_by_someone_else_is_not_touched(
    hass, freezer, car, rig
):
    car.ac_on = True
    await schedule_and_start(hass, freezer, rig)

    assert rig.test_result == RESULT_MANUAL_CONTROL
    assert car.commands() == []


async def test_unlocking_during_a_run_ends_it_without_another_command(
    hass, freezer, car, rig
):
    await schedule_and_start(hass, freezer, rig)
    commands = list(car.commands())

    car.locked = False
    car.publish()
    await settle(hass)

    assert rig.test_result == RESULT_UNLOCKED
    assert car.commands() == commands
    assert car.ac_on  # left to the car's own cycle, not switched off


async def test_a_door_opening_during_a_run_ends_it_without_another_command(
    hass, freezer, car, rig
):
    await schedule_and_start(hass, freezer, rig)
    commands = list(car.commands())

    car.doors_open = True
    car.publish()
    await settle(hass)
    await advance(hass, freezer, CYCLE_SECONDS)

    assert rig.test_result == RESULT_DOOR_OPEN
    assert car.commands() == commands


async def test_cancelling_a_run_stops_owned_climate(hass, freezer, car, rig):
    await schedule_and_start(hass, freezer, rig)
    commands = list(car.commands())

    await hass.services.async_call(
        DOMAIN, "cancel", {"entity_id": "sensor.mg4_session"}, blocking=True
    )
    await advance(hass, freezer, CYCLE_SECONDS * 2)

    assert rig.test_result == RESULT_CANCELLED
    assert len(rig.weekly_schedules) == 1
    assert rig.state == STATE_IDLE
    assert car.commands() == commands + [(AC, "turn_off", None)]


# --- front defrost and rear window heating -------------------------------------


@pytest.fixture
async def defrost_rig(hass: HomeAssistant, car: Car):
    entry = await setup_entry(hass, DEFROST_ENTITIES)
    return controller_of(hass, entry)


async def test_front_defrost_replaces_the_ac_and_leaves_the_target_number_alone(
    hass, freezer, car, defrost_rig
):
    await schedule_and_start(hass, freezer, defrost_rig, front_defrost=True)

    assert defrost_rig.state == STATE_RUNNING
    assert car.commands() == [(FRONT_DEFROST, "turn_on", None)]


async def test_front_defrost_is_stopped_when_the_target_is_reached_while_it_still_runs(
    hass, freezer, car, defrost_rig
):
    await schedule_and_start(hass, freezer, defrost_rig, front_defrost=True)
    car.temperature = 23.0
    await end_of_cycle(hass, freezer)

    assert defrost_rig.test_result == RESULT_TARGET_REACHED
    assert car.commands() == [(FRONT_DEFROST, "turn_on", None), (FRONT_DEFROST, "turn_off", None)]


async def test_front_defrost_is_not_started_in_a_car_already_warmer_than_the_target(
    hass, freezer, car, defrost_rig
):
    car.temperature = 25.0
    await schedule_and_start(hass, freezer, defrost_rig, front_defrost=True)

    assert defrost_rig.test_result == RESULT_ALREADY_AT_TARGET
    assert car.commands() == []


async def test_a_front_defrost_started_by_someone_else_is_not_touched(
    hass, freezer, car, defrost_rig
):
    car.defrost_on = True
    car.publish()
    await schedule_and_start(hass, freezer, defrost_rig)

    assert defrost_rig.test_result == RESULT_MANUAL_CONTROL
    assert car.commands() == []


async def test_rear_heater_goes_first_counts_as_a_start_and_is_not_repeated(
    hass, freezer, car, defrost_rig
):
    await schedule_and_start(hass, freezer, defrost_rig, rear_heater=True)

    assert car.commands() == [
        (REAR_DEFROST, "turn_on", None),
        (TARGET_NUMBER, "set_value", TARGET),
        (AC, "turn_on", None),
    ]
    assert defrost_rig.starts == 2

    car.ac_on = False
    await end_of_cycle(hass, freezer)

    assert defrost_rig.test_result == RESULT_MAX_STARTS
    assert len(car.commands()) == 3  # no second rear command, no second start


async def test_a_refused_rear_heater_ends_the_session_before_the_climate_starts(
    hass, freezer, car, defrost_rig
):
    car.on_start = "refuse"
    await schedule_and_start(hass, freezer, defrost_rig, rear_heater=True)
    await settle(hass)

    assert defrost_rig.test_result == RESULT_COMMAND_REFUSED
    assert car.commands() == [(REAR_DEFROST, "turn_on", None)]


async def test_the_rear_heater_needs_room_for_both_commands(hass, freezer, car):
    entry = await setup_entry(hass, DEFROST_ENTITIES, options={"max_starts": 1})
    rig = controller_of(hass, entry)
    await schedule_and_start(hass, freezer, rig, rear_heater=True)

    assert rig.test_result == RESULT_MAX_STARTS
    assert car.commands() == []


# --- Home Assistant restarts ---------------------------------------------------


def _stored(entry_id: str, **data) -> dict:
    return {
        "version": 1,
        "minor_version": 1,
        "key": f"{DOMAIN}.{entry_id}",
        "data": data,
    }


async def test_legacy_one_off_is_not_run_after_upgrade(hass, hass_storage, freezer, car):
    future = (dt_util.utcnow() + timedelta(minutes=5)).isoformat()
    hass_storage[f"{DOMAIN}.e1"] = _stored(
        "e1", armed=True, start=future, target=TARGET, last_result="cancelled",
        weekly_schedules=[
            {"id": "weekly", "time": "07:30", "days": [0], "temperature": 22, "enabled": False}
        ],
    )
    entry = await setup_entry(hass, entry_id="e1")
    rig = controller_of(hass, entry)
    await advance(hass, freezer, 600)
    assert not rig.running
    assert rig.weekly_schedules[0]["id"] == "weekly"
    assert car.presses() == 0 and not car.commands()
    assert "start" not in hass.states.get("sensor.mg4_session").attributes
    assert "last_result" not in hass.states.get("sensor.mg4_session").attributes
    stored = await rig._store.async_load()
    assert not {"start", "armed", "target", "last_result"} & stored.keys()
    assert stored["weekly_schedules"] == rig.weekly_schedules


async def test_a_session_cut_short_by_a_restart_is_not_resumed(
    hass, hass_storage, freezer, car
):
    start = (dt_util.utcnow() - timedelta(minutes=3)).isoformat()
    hass_storage[f"{DOMAIN}.e1"] = _stored(
        "e1", running=True, active_start=start, active_target=TARGET
    )
    entry = await setup_entry(hass, entry_id="e1")
    rig = controller_of(hass, entry)
    await advance(hass, freezer, CYCLE_SECONDS)

    assert rig.test_result == RESULT_INTERRUPTED
    assert car.presses() == 0 and car.commands() == []


async def test_unloading_during_a_run_sends_nothing_more(hass, freezer, car):
    entry = await setup_entry(hass)
    rig = controller_of(hass, entry)
    await schedule_and_start(hass, freezer, rig)
    commands = list(car.commands())

    assert await hass.config_entries.async_unload(entry.entry_id)
    await advance(hass, freezer, CYCLE_SECONDS)

    assert car.commands() == commands
    assert rig.test_result == RESULT_INTERRUPTED
