"""Sessions end to end against a simulated car."""

from __future__ import annotations

from datetime import timedelta

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from homeassistant.components import persistent_notification
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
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
    RESULT_MISSED,
    RESULT_TARGET_REACHED,
    RESULT_TIME_LIMIT,
    RESULT_UNLOCKED,
    RESULT_UNRELIABLE_DATA,
    STATE_ARMED,
    STATE_IDLE,
    STATE_RUNNING,
)

from .conftest import (
    AC,
    EXTERIOR_TEMPERATURE,
    TEMPERATURE,
    TARGET_NUMBER,
    Car,
    advance,
    controller_of,
    settle,
    setup_entry,
)

TARGET = 22.0
LEAD = 300  # seconds between arming and the scheduled start


async def arm_and_start(hass, freezer, controller, target=TARGET) -> None:
    """Arm for a start LEAD seconds ahead and let that moment arrive."""
    await controller.async_arm(dt_util.utcnow() + timedelta(seconds=LEAD), target)
    assert controller.state == STATE_ARMED
    await advance(hass, freezer, LEAD)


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


async def test_heats_and_ends_when_the_target_is_reached(hass, freezer, car, rig):
    await arm_and_start(hass, freezer, rig)

    assert rig.state == STATE_RUNNING
    # Temperature is set before the climate is switched on.
    assert car.commands() == [
        (TARGET_NUMBER, "set_value", TARGET),
        (AC, "turn_on", None),
    ]

    car.ac_on = False
    car.temperature = 22.0
    await end_of_cycle(hass, freezer)

    assert rig.last_result == RESULT_TARGET_REACHED
    assert rig.state == STATE_IDLE
    assert not rig.armed
    assert len(car.commands()) == 2  # nothing sent after the target
    assert car.presses() == 2  # before the start, and at the end of the cycle


async def test_cools_in_summer_and_target_is_met_at_or_below(hass, freezer, car, rig):
    car.temperature = 31.0
    await arm_and_start(hass, freezer, rig)
    assert car.commands()[-1] == (AC, "turn_on", None)

    car.ac_on = False
    car.temperature = 22.0
    await end_of_cycle(hass, freezer)
    assert rig.last_result == RESULT_TARGET_REACHED


async def test_a_car_already_at_the_target_is_left_alone(hass, freezer, car, rig):
    car.temperature = TARGET
    await arm_and_start(hass, freezer, rig)

    assert rig.last_result == RESULT_ALREADY_AT_TARGET
    assert car.commands() == []
    assert car.presses() == 1


async def test_runs_again_until_the_start_limit_then_stops_asking(
    hass, freezer, car, rig
):
    await arm_and_start(hass, freezer, rig)
    for temperature in (18.0, 19.0):
        car.ac_on = False
        car.temperature = temperature
        await end_of_cycle(hass, freezer)

    assert rig.last_result == RESULT_MAX_STARTS
    assert [c[1] for c in car.commands()] == ["set_value", "turn_on", "turn_on"]
    assert persistent_notification._async_get_or_create_notifications(hass)


async def test_stops_a_climate_that_reached_the_target_while_still_on(
    hass, freezer, car, rig
):
    await arm_and_start(hass, freezer, rig)
    car.temperature = 23.0  # AC still on in the car
    await end_of_cycle(hass, freezer)

    assert rig.last_result == RESULT_TARGET_REACHED
    assert car.commands()[-1] == (AC, "turn_off", None)
    assert not car.ac_on


async def test_stops_at_the_time_limit_when_it_still_owns_the_run(hass, freezer, car):
    entry = await setup_entry(hass, options={"max_session_minutes": 20})
    rig = controller_of(hass, entry)
    await arm_and_start(hass, freezer, rig)
    await run_to_end(hass, freezer, rig)

    assert rig.last_result == RESULT_TIME_LIMIT
    assert car.commands()[-1] == (AC, "turn_off", None)


async def test_data_that_never_turns_live_ends_the_session_quietly_of_commands(
    hass, freezer, car, rig
):
    car.refresh = "cached"
    await arm_and_start(hass, freezer, rig)
    await run_to_end(hass, freezer, rig, step=30)

    assert rig.last_result == RESULT_UNRELIABLE_DATA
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
    await arm_and_start(hass, freezer, rig)
    await run_to_end(hass, freezer, rig, step=30)

    assert rig.last_result == RESULT_UNRELIABLE_DATA
    assert car.commands() == []


async def test_a_refused_command_ends_the_session(hass, freezer, car, rig):
    car.on_start = "refuse"
    await arm_and_start(hass, freezer, rig)
    await settle(hass)

    assert rig.last_result == RESULT_COMMAND_REFUSED
    assert [c[1] for c in car.commands()] == ["set_value", "turn_on"]


async def test_a_command_the_car_never_confirms_ends_the_session(
    hass, freezer, car, rig
):
    car.on_start = "ignore"
    await arm_and_start(hass, freezer, rig)
    await run_to_end(hass, freezer, rig, step=30)

    assert rig.last_result == RESULT_COMMAND_UNCONFIRMED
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
    await arm_and_start(hass, freezer, rig)

    if result:
        assert rig.last_result == result
        assert car.commands() == []
    else:
        assert rig.state == STATE_RUNNING


async def test_an_open_door_before_the_start_hands_control_back(
    hass, freezer, car, rig
):
    car.doors_open = True
    await arm_and_start(hass, freezer, rig)

    assert rig.last_result == RESULT_DOOR_OPEN
    assert car.commands() == []


async def test_a_climate_started_by_someone_else_is_not_touched(
    hass, freezer, car, rig
):
    car.ac_on = True
    await arm_and_start(hass, freezer, rig)

    assert rig.last_result == RESULT_MANUAL_CONTROL
    assert car.commands() == []


async def test_unlocking_during_a_run_ends_it_without_another_command(
    hass, freezer, car, rig
):
    await arm_and_start(hass, freezer, rig)
    commands = list(car.commands())

    car.locked = False
    car.publish()
    await settle(hass)

    assert rig.last_result == RESULT_UNLOCKED
    assert car.commands() == commands
    assert car.ac_on  # left to the car's own cycle, not switched off


async def test_a_door_opening_during_a_run_ends_it_without_another_command(
    hass, freezer, car, rig
):
    await arm_and_start(hass, freezer, rig)
    commands = list(car.commands())

    car.doors_open = True
    car.publish()
    await settle(hass)
    await advance(hass, freezer, CYCLE_SECONDS)

    assert rig.last_result == RESULT_DOOR_OPEN
    assert car.commands() == commands


async def test_cancelling_a_run_sends_nothing_more(hass, freezer, car, rig):
    await arm_and_start(hass, freezer, rig)
    commands = list(car.commands())

    await rig.async_disarm()
    await advance(hass, freezer, CYCLE_SECONDS * 2)

    assert rig.last_result == RESULT_CANCELLED
    assert not rig.armed
    assert car.commands() == commands


async def test_a_disarmed_schedule_does_not_run(hass, freezer, car, rig):
    await rig.async_arm(dt_util.utcnow() + timedelta(seconds=LEAD), TARGET)
    await rig.async_disarm()
    await advance(hass, freezer, LEAD * 2)

    assert rig.last_result == RESULT_CANCELLED
    assert car.presses() == 0


async def test_arming_is_used_up_by_the_run(hass, freezer, car, rig):
    car.temperature = TARGET
    await arm_and_start(hass, freezer, rig)
    await advance(hass, freezer, 24 * 3600)

    assert not rig.armed
    assert car.presses() == 1


async def test_start_in_the_past_and_out_of_range_temperature_are_refused(
    hass, car, rig
):
    with pytest.raises(ServiceValidationError):
        await rig.async_arm(dt_util.utcnow() - timedelta(minutes=1))
    with pytest.raises(ServiceValidationError):
        await rig.async_arm(dt_util.utcnow() + timedelta(hours=1), 40)
    assert not rig.armed


async def test_cannot_change_the_schedule_while_it_runs(hass, freezer, car, rig):
    await arm_and_start(hass, freezer, rig)
    with pytest.raises(ServiceValidationError):
        await rig.async_set_target(25)


# --- Home Assistant restarts ---------------------------------------------------


def _stored(entry_id: str, **data) -> dict:
    return {
        "version": 1,
        "minor_version": 1,
        "key": f"{DOMAIN}.{entry_id}",
        "data": {"target": TARGET, **data},
    }


async def test_a_start_missed_while_home_assistant_was_down_is_not_run(
    hass, hass_storage, car
):
    past = (dt_util.utcnow() - timedelta(minutes=5)).isoformat()
    hass_storage[f"{DOMAIN}.e1"] = _stored("e1", armed=True, start=past)
    entry = await setup_entry(hass, entry_id="e1")
    rig = controller_of(hass, entry)
    await settle(hass)

    assert rig.last_result == RESULT_MISSED
    assert not rig.armed
    assert car.presses() == 0 and car.commands() == []
    assert persistent_notification._async_get_or_create_notifications(hass)


async def test_a_future_start_survives_a_restart(hass, hass_storage, freezer, car):
    future = (dt_util.utcnow() + timedelta(minutes=5)).isoformat()
    hass_storage[f"{DOMAIN}.e1"] = _stored("e1", armed=True, start=future)
    entry = await setup_entry(hass, entry_id="e1")
    rig = controller_of(hass, entry)
    assert rig.state == STATE_ARMED

    car.temperature = TARGET
    await advance(hass, freezer, 300)
    assert rig.last_result == RESULT_ALREADY_AT_TARGET


async def test_a_session_cut_short_by_a_restart_is_not_resumed(
    hass, hass_storage, freezer, car
):
    start = (dt_util.utcnow() - timedelta(minutes=3)).isoformat()
    hass_storage[f"{DOMAIN}.e1"] = _stored(
        "e1", armed=True, running=True, start=start
    )
    entry = await setup_entry(hass, entry_id="e1")
    rig = controller_of(hass, entry)
    await advance(hass, freezer, CYCLE_SECONDS)

    assert rig.last_result == RESULT_INTERRUPTED
    assert car.presses() == 0 and car.commands() == []


async def test_unloading_during_a_run_sends_nothing_more(hass, freezer, car):
    entry = await setup_entry(hass)
    rig = controller_of(hass, entry)
    await arm_and_start(hass, freezer, rig)
    commands = list(car.commands())

    assert await hass.config_entries.async_unload(entry.entry_id)
    await advance(hass, freezer, CYCLE_SECONDS)

    assert car.commands() == commands
    assert rig.last_result == RESULT_INTERRUPTED
