"""Pure decision rules."""

from custom_components.mg4_urban_clima.const import (
    RESULT_ALREADY_AT_TARGET,
    RESULT_DOOR_OPEN,
    RESULT_LOW_BATTERY,
    RESULT_MANUAL_CONTROL,
    RESULT_UNLOCKED,
    RESULT_UNRELIABLE_DATA,
)
from custom_components.mg4_urban_clima.session import (
    ABORT,
    COOL,
    FINISH,
    HEAT,
    START,
    Snapshot,
    decide,
    mode_for,
    target_reached,
)


def snap(**changes) -> Snapshot:
    base = dict(
        temperature=15.0,
        soc=80.0,
        plugged=False,
        lock_state="locked",
        doors_open=(False, False, False, False),
        ac_on=False,
    )
    return Snapshot(**{**base, **changes})


def test_heats_below_the_target_and_cools_above_it():
    assert mode_for(15, 21) == HEAT
    assert mode_for(28, 21) == COOL
    assert mode_for(21, 21) is None


def test_target_is_reached_without_tolerance():
    assert target_reached(HEAT, 21.0, 21)
    assert not target_reached(HEAT, 20.9, 21)
    assert target_reached(COOL, 21.0, 21)
    assert not target_reached(COOL, 21.1, 21)


def test_already_at_target_does_not_start():
    d = decide(snap(temperature=21.0), 21, mode=None, min_battery=20)
    assert (d.action, d.result) == (FINISH, RESULT_ALREADY_AT_TARGET)


def test_a_heat_only_run_leaves_a_car_warmer_than_the_target_alone():
    d = decide(snap(temperature=30), 21, mode=None, min_battery=20, heat_only=True)
    assert (d.action, d.result) == (FINISH, RESULT_ALREADY_AT_TARGET)
    assert decide(snap(temperature=15), 21, mode=None, min_battery=20, heat_only=True).mode == HEAT


def test_a_run_that_overshoots_ends_instead_of_switching_mode():
    d = decide(snap(temperature=25.0), 21, mode=HEAT, min_battery=20)
    assert d.action == FINISH


def test_starts_in_the_mode_the_first_reading_calls_for():
    assert decide(snap(temperature=15), 21, mode=None, min_battery=20).mode == HEAT
    assert decide(snap(temperature=30), 21, mode=None, min_battery=20).mode == COOL
    assert decide(snap(temperature=18), 21, mode=HEAT, min_battery=20).action == START


def test_low_battery_blocks_only_when_not_plugged_in():
    low = decide(snap(soc=19), 21, mode=None, min_battery=20)
    assert (low.action, low.result) == (ABORT, RESULT_LOW_BATTERY)
    assert decide(snap(soc=19, plugged=True), 21, mode=None, min_battery=20).action == START
    assert decide(snap(soc=20), 21, mode=None, min_battery=20).action == START


def test_missing_battery_reading_is_unreliable_when_not_plugged_in():
    d = decide(snap(soc=None), 21, mode=None, min_battery=20)
    assert d.result == RESULT_UNRELIABLE_DATA
    assert decide(snap(soc=None, plugged=True), 21, mode=None, min_battery=20).action == START


def test_climate_already_on_is_left_alone():
    d = decide(snap(ac_on=True), 21, mode=None, min_battery=20)
    assert (d.action, d.result) == (ABORT, RESULT_MANUAL_CONTROL)


def test_unlocked_car_or_open_door_hands_control_back():
    assert decide(snap(lock_state="unlocked"), 21, mode=None, min_battery=20).result == RESULT_UNLOCKED
    d = decide(snap(doors_open=(False, True, False, False)), 21, mode=None, min_battery=20)
    assert d.result == RESULT_DOOR_OPEN


def test_unknown_readings_are_never_assumed_safe():
    for changes in (
        {"temperature": None},
        {"lock_state": "unavailable"},
        {"doors_open": (False, None, False, False)},
        {"ac_on": None},
    ):
        d = decide(snap(**changes), 21, mode=None, min_battery=20)
        assert (d.action, d.result) == (ABORT, RESULT_UNRELIABLE_DATA)
