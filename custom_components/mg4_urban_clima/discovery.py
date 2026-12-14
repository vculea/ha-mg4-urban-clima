"""Find the car's MG SAIC entities from the one the user picked.

Matching is done on the entity registry (unique id suffix, translation key)
rather than on entity ids, because entity ids follow user-chosen device
names. Entity-id suffixes are only a fallback. Everything found here is a
suggestion the user can correct in the form.
"""

from __future__ import annotations

from collections.abc import Iterable
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from .const import (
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
)

MG_SAIC_DOMAIN = "mg_saic"

# (domain, unique-id suffixes, translation keys, entity-id suffixes)
_RULES: dict[str, tuple[str, tuple[str, ...], tuple[str, ...], tuple[str, ...]]] = {
    CONF_REFRESH_BUTTON: (
        "button",
        ("_update_vehicle_data_button",),
        (),
        ("_update_vehicle_data",),
    ),
    CONF_CLIMATE: ("climate", ("_climate",), ("climate",), ("_climate",)),
    CONF_TEMPERATURE: (
        "sensor",
        ("_interiorTemperature",),
        (),
        ("_interior_temperature",),
    ),
    CONF_EXTERIOR_TEMPERATURE: (
        "sensor",
        ("_exteriorTemperature",),
        (),
        ("_exterior_temperature",),
    ),
    CONF_TARGET_NUMBER: (
        "number",
        ("_climate_target_temp",),
        (),
        ("_climate_target_temperature",),
    ),
    CONF_AC_SWITCH: ("switch", ("_ac_switch",), (), ("_air_conditioning",)),
    CONF_FRONT_DEFROST: (
        "switch",
        ("_front_defrost_switch",),
        (),
        ("_front_defrost",),
    ),
    CONF_REAR_DEFROST: (
        "switch",
        ("_rear_window_defrost_switch",),
        (),
        ("_rear_window_defrost",),
    ),
    CONF_FRESHNESS: (
        "sensor",
        ("_data_freshness",),
        ("data_freshness",),
        ("_data_freshness",),
    ),
    CONF_REFRESHING: (
        "binary_sensor",
        ("_data_refresh",),
        (),
        ("_data_refresh",),
    ),
    CONF_SOC: ("sensor", (), (), ("_state_of_charge",)),
    CONF_PLUG: (
        "binary_sensor",
        ("_chargingGunState_binary_sensor",),
        (),
        ("_charging_gun_state",),
    ),
    CONF_LOCK: ("lock", ("_lock",), (), ("_lock",)),
    CONF_ERROR_EVENT: (
        "event",
        ("_command_errors_event",),
        ("command_errors",),
        ("_command_errors",),
    ),
}

# Optional entities that earlier versions did not store.
_ADDED_LATER = (CONF_EXTERIOR_TEMPERATURE, CONF_FRONT_DEFROST, CONF_REAR_DEFROST)

_DOOR_UID_SUFFIXES = (
    "_driverDoor_binary_sensor",
    "_passengerDoor_binary_sensor",
    "_rearLeftDoor_binary_sensor",
    "_rearRightDoor_binary_sensor",
)
_DOOR_ID_SUFFIXES = (
    "_door_front_left",
    "_door_front_right",
    "_door_rear_left",
    "_door_rear_right",
)


def _siblings(hass: HomeAssistant, entity_id: str | None) -> list[er.RegistryEntry]:
    """Enabled entities on the same device (or config entry) as entity_id."""
    if not entity_id:
        return []
    registry = er.async_get(hass)
    source = registry.async_get(entity_id)
    if source is None:
        return []
    found: dict[str, er.RegistryEntry] = {}
    if source.device_id:
        for entry in er.async_entries_for_device(registry, source.device_id):
            found[entry.entity_id] = entry
    elif source.config_entry_id:
        for entry in er.async_entries_for_config_entry(
            registry, source.config_entry_id
        ):
            found[entry.entity_id] = entry
    return [e for e in found.values() if not e.disabled_by]


def _find(
    pool: Iterable[er.RegistryEntry],
    domain: str,
    uid_suffixes: tuple[str, ...],
    translation_keys: tuple[str, ...],
    id_suffixes: tuple[str, ...],
) -> str | None:
    """First entity of ``domain`` matching, trying the strictest rule first."""
    candidates = [e for e in pool if e.domain == domain]
    for suffix in uid_suffixes:
        for entry in candidates:
            if (entry.unique_id or "").endswith(suffix):
                return entry.entity_id
    for entry in candidates:
        if entry.translation_key and entry.translation_key in translation_keys:
            return entry.entity_id
    for suffix in id_suffixes:
        for entry in candidates:
            if entry.entity_id.endswith(suffix):
                return entry.entity_id
    return None


def _only_car(hass: HomeAssistant) -> list[er.RegistryEntry]:
    """Entities of the MG SAIC car, when there is exactly one."""
    registry = er.async_get(hass)
    cars: dict[str, list[er.RegistryEntry]] = {}
    for entry in registry.entities.values():
        if entry.platform == MG_SAIC_DOMAIN and not entry.disabled_by:
            cars.setdefault(entry.device_id or entry.config_entry_id or "", []).append(
                entry
            )
    return next(iter(cars.values())) if len(cars) == 1 else []


def _exists(hass: HomeAssistant, entity_id: str) -> bool:
    return (
        er.async_get(hass).async_get(entity_id) is not None
        or hass.states.get(entity_id) is not None
    )


def discover_car(hass: HomeAssistant, entity_id: str | None) -> dict[str, Any]:
    """Every entity found next to ``entity_id``; missing ones are left out.

    When ``entity_id`` is unknown (MG SAIC renamed its entities) the car is
    the only one MG SAIC has, if it has just one.
    """
    pool = _siblings(hass, entity_id) or _only_car(hass)
    found: dict[str, Any] = {}
    for key, (domain, uids, tkeys, ids) in _RULES.items():
        if entity := _find(pool, domain, uids, tkeys, ids):
            found[key] = entity

    doors: list[str] = []
    for entry in pool:
        if entry.domain != "binary_sensor":
            continue
        uid = entry.unique_id or ""
        if uid.endswith(_DOOR_UID_SUFFIXES) or entry.entity_id.endswith(
            _DOOR_ID_SUFFIXES
        ):
            doors.append(entry.entity_id)
    if doors:
        found[CONF_DOORS] = sorted(doors)
    return found


def repair_entities(hass: HomeAssistant, config: dict[str, Any]) -> dict[str, Any]:
    """Replacements for configured entities that MG SAIC no longer has.

    MG SAIC renames its entities between versions, so the ones stored in the
    config can point at nothing. They are found again from the end of their id
    (the rules above), next to any configured entity that still exists. Entities
    the user left empty stay empty, except the exterior temperature and the
    two defrost switches, which older versions did not ask for.
    """
    probe = next(
        (
            entity_id
            for key in _RULES
            if (entity_id := config.get(key)) and _exists(hass, entity_id)
        ),
        None,
    )
    found = discover_car(hass, probe)
    changes: dict[str, Any] = {}
    for key, value in found.items():
        current = config.get(key)
        if key in _ADDED_LATER:
            stale = not current or not _exists(hass, current)
        elif key == CONF_DOORS:
            stale = bool(current) and not all(_exists(hass, door) for door in current)
        else:
            stale = bool(current) and not _exists(hass, current)
        if stale:
            changes[key] = value
    return changes
