"""Config flow: pick any entity of the car, review the entities found.

The options flow shows the entity form again, with the behaviour settings.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlowWithReload,
)
from homeassistant.const import CONF_NAME
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import (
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
    DEFAULT_MAX_SESSION_MINUTES,
    DEFAULT_MAX_STARTS,
    DEFAULT_MIN_BATTERY,
    DEFAULT_REFRESH_ATTEMPTS,
    DEFAULT_REFRESH_TIMEOUT,
    DOMAIN,
)
from .discovery import discover_car

CONF_CAR_ENTITY = "car_entity"

# (key, domain, required, multiple)
_ENTITY_FIELDS: list[tuple[str, str, bool, bool]] = [
    (CONF_REFRESH_BUTTON, "button", True, False),
    (CONF_CLIMATE, "climate", True, False),
    (CONF_TEMPERATURE, "sensor", True, False),
    (CONF_EXTERIOR_TEMPERATURE, "sensor", False, False),
    (CONF_TARGET_NUMBER, "number", True, False),
    (CONF_AC_SWITCH, "switch", True, False),
    (CONF_FRESHNESS, "sensor", True, False),
    (CONF_REFRESHING, "binary_sensor", False, False),
    (CONF_SOC, "sensor", True, False),
    (CONF_PLUG, "binary_sensor", False, False),
    (CONF_LOCK, "lock", True, False),
    (CONF_DOORS, "binary_sensor", True, True),
    (CONF_ERROR_EVENT, "event", True, False),
]


def _entities_schema(values: dict[str, Any]) -> vol.Schema:
    fields: dict[Any, Any] = {}
    for key, domain, required, multiple in _ENTITY_FIELDS:
        marker = vol.Required if required else vol.Optional
        suggested = values.get(key)
        description = {"suggested_value": suggested} if suggested else None
        fields[marker(key, description=description)] = selector.EntitySelector(
            selector.EntitySelectorConfig(domain=domain, multiple=multiple)
        )
    return vol.Schema(fields)


def _settings_schema(values: dict[str, Any]) -> vol.Schema:
    def number(key: str, default: int, minimum: int, maximum: int, unit: str | None):
        config: dict[str, Any] = {
            "min": minimum,
            "max": maximum,
            "step": 1,
            "mode": selector.NumberSelectorMode.BOX,
        }
        if unit:
            config["unit_of_measurement"] = unit
        return {
            vol.Required(key, default=values.get(key, default)): selector.NumberSelector(
                selector.NumberSelectorConfig(**config)
            )
        }

    fields: dict[Any, Any] = {}
    fields.update(number(CONF_MAX_STARTS, DEFAULT_MAX_STARTS, 1, 5, None))
    fields.update(number(CONF_MIN_BATTERY, DEFAULT_MIN_BATTERY, 0, 100, "%"))
    fields.update(
        number(CONF_MAX_SESSION_MINUTES, DEFAULT_MAX_SESSION_MINUTES, 10, 180, "min")
    )
    fields.update(number(CONF_REFRESH_ATTEMPTS, DEFAULT_REFRESH_ATTEMPTS, 1, 5, None))
    fields.update(number(CONF_REFRESH_TIMEOUT, DEFAULT_REFRESH_TIMEOUT, 30, 300, "s"))
    return vol.Schema(fields)


def _clean(user_input: dict[str, Any]) -> dict[str, Any]:
    """Whole numbers stay whole (selectors return floats); cleared fields are None.

    An option that is missing would fall back to the value given when the
    entry was created, so a field the user cleared is stored as None.
    """
    out = dict(user_input)
    for key, _domain, required, _multiple in _ENTITY_FIELDS:
        if not required:
            out.setdefault(key, None)
    for key in (
        CONF_MAX_STARTS,
        CONF_MIN_BATTERY,
        CONF_MAX_SESSION_MINUTES,
        CONF_REFRESH_ATTEMPTS,
        CONF_REFRESH_TIMEOUT,
    ):
        if key in out:
            out[key] = int(out[key])
    return out


def _problems(hass, data: dict[str, Any]) -> dict[str, str]:
    """Errors keyed by field; the climate entity must exist to read its range."""
    errors: dict[str, str] = {}
    if hass.states.get(data[CONF_CLIMATE]) is None:
        errors[CONF_CLIMATE] = "climate_not_found"
    return errors


class MG4ClimateConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    def __init__(self) -> None:
        self._name = ""
        self._found: dict[str, Any] = {}

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        if user_input is not None:
            self._name = user_input[CONF_NAME]
            self._found = discover_car(self.hass, user_input[CONF_CAR_ENTITY])
            return await self.async_step_entities()
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_NAME, default="MG4"): str,
                    vol.Required(CONF_CAR_ENTITY): selector.EntitySelector(
                        selector.EntitySelectorConfig(integration="mg_saic")
                    ),
                }
            ),
        )

    async def async_step_entities(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        values = self._found
        if user_input is not None:
            values = user_input
            errors = _problems(self.hass, user_input)
            if not errors:
                await self.async_set_unique_id(user_input[CONF_CLIMATE])
                self._abort_if_unique_id_configured()
                return self.async_create_entry(title=self._name, data=user_input)
        return self.async_show_form(
            step_id="entities",
            data_schema=_entities_schema(values),
            errors=errors,
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlowWithReload:
        return MG4ClimateOptionsFlow()


class MG4ClimateOptionsFlow(OptionsFlowWithReload):
    """Entities and behaviour settings in one form."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        current = {**self.config_entry.data, **self.config_entry.options}
        if not current.get(CONF_EXTERIOR_TEMPERATURE):
            probe = next(
                (
                    entity_id
                    for entity_id in (
                        current.get(CONF_LOCK),
                        current.get(CONF_CLIMATE),
                        current.get(CONF_TEMPERATURE),
                        current.get(CONF_REFRESH_BUTTON),
                    )
                    if entity_id
                ),
                None,
            )
            discovered = discover_car(self.hass, probe)
            if exterior := discovered.get(CONF_EXTERIOR_TEMPERATURE):
                current[CONF_EXTERIOR_TEMPERATURE] = exterior
        errors: dict[str, str] = {}
        if user_input is not None:
            errors = _problems(self.hass, user_input)
            if not errors:
                return self.async_create_entry(data=_clean(user_input))
            current = user_input
        schema = _entities_schema(current).extend(_settings_schema(current).schema)
        return self.async_show_form(step_id="init", data_schema=schema, errors=errors)
