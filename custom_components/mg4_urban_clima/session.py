"""Pure session logic: what to do given what the car reports.

No Home Assistant imports, so every rule here is tested without a hass.
"""

from __future__ import annotations

from dataclasses import dataclass, field

from .const import (
    RESULT_ALREADY_AT_TARGET,
    RESULT_DOOR_OPEN,
    RESULT_LOW_BATTERY,
    RESULT_MANUAL_CONTROL,
    RESULT_UNLOCKED,
    RESULT_UNRELIABLE_DATA,
)

HEAT = "heat"
COOL = "cool"

START = "start"
FINISH = "finish"
ABORT = "abort"


@dataclass(frozen=True)
class Snapshot:
    """What the car reported after a refresh."""

    temperature: float | None
    soc: float | None
    plugged: bool | None
    lock_state: str | None
    doors_open: tuple[bool | None, ...]
    ac_on: bool | None


@dataclass(frozen=True)
class Decision:
    action: str
    mode: str | None = None
    result: str | None = None
    detail: dict = field(default_factory=dict)


def mode_for(temperature: float, target: float) -> str | None:
    """Heat below the target, cool above it, nothing when equal."""
    if temperature < target:
        return HEAT
    if temperature > target:
        return COOL
    return None


def target_reached(mode: str, temperature: float, target: float) -> bool:
    """No tolerance: heating needs at least the target, cooling at most."""
    return temperature >= target if mode == HEAT else temperature <= target


def check_car(snapshot: Snapshot) -> str | None:
    """Result code when the car is not in a state to be commanded, else None.

    Local control comes first: a climate the owner started is not ours to
    touch, whatever else the data says.
    """
    if snapshot.ac_on is None:
        return RESULT_UNRELIABLE_DATA
    if snapshot.ac_on:
        return RESULT_MANUAL_CONTROL
    if snapshot.lock_state == "unlocked":
        return RESULT_UNLOCKED
    if snapshot.lock_state != "locked":
        return RESULT_UNRELIABLE_DATA
    if any(door is True for door in snapshot.doors_open):
        return RESULT_DOOR_OPEN
    if any(door is None for door in snapshot.doors_open):
        return RESULT_UNRELIABLE_DATA
    return None


def decide(
    snapshot: Snapshot,
    target: float,
    *,
    mode: str | None,
    min_battery: float,
    heat_only: bool = False,
) -> Decision:
    """Whether to (re)start the climate, finish, or give up.

    ``mode`` is None for the first decision of a session and the session's
    mode afterwards, so a run that overshoots ends instead of flipping to
    the opposite mode. ``heat_only`` is for a run that can only warm (front
    defrost): a car already warmer than the target is left alone.
    """
    problem = check_car(snapshot)
    if problem:
        return Decision(ABORT, result=problem)
    if snapshot.temperature is None:
        return Decision(ABORT, result=RESULT_UNRELIABLE_DATA)

    # The battery rule only applies when nothing is feeding the car.
    if not snapshot.plugged:
        if snapshot.soc is None:
            return Decision(ABORT, result=RESULT_UNRELIABLE_DATA)
        if snapshot.soc < min_battery:
            return Decision(
                ABORT,
                result=RESULT_LOW_BATTERY,
                detail={"soc": snapshot.soc, "min_battery": min_battery},
            )

    if mode is None:
        mode = mode_for(snapshot.temperature, target)
        if mode is None or (heat_only and mode == COOL):
            return Decision(FINISH, result=RESULT_ALREADY_AT_TARGET)
    elif target_reached(mode, snapshot.temperature, target):
        return Decision(FINISH, mode=mode)
    return Decision(START, mode=mode)
