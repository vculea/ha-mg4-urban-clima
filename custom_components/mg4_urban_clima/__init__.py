"""MG4 Urban Clima: scheduled climate runs for an MG4 EV."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components import frontend
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.typing import ConfigType

from .const import (
    CARD_FILENAME,
    CARD_URL,
    DOMAIN,
    PLATFORMS,
    VERSION,
)
from .controller import ClimateController
from .discovery import repair_entities

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the dashboard card and load it in the frontend."""
    hass.data.setdefault(DOMAIN, {})
    card = Path(__file__).parent / "frontend" / CARD_FILENAME
    if card.is_file():
        await hass.http.async_register_static_paths(
            [StaticPathConfig(CARD_URL, str(card), cache_headers=False)]
        )
        # The frontend is only an "after" dependency so the integration also
        # loads without it.
        if "frontend" in hass.config.components:
            frontend.add_extra_js_url(hass, f"{CARD_URL}?v={VERSION}")
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    registry = er.async_get(hass)
    for domain, key in (
        ("datetime", "start"),
        ("number", "target_temperature"),
        ("switch", "armed"),
        ("sensor", "last_result"),
    ):
        entity_id = registry.async_get_entity_id(domain, DOMAIN, f"{entry.entry_id}_{key}")
        if entity_id:
            registry.async_remove(entity_id)
    # Options (edited later) override the data given at creation.
    config = {**entry.data, **entry.options}
    if repaired := repair_entities(hass, config):
        config.update(repaired)
        hass.config_entries.async_update_entry(
            entry, options={**entry.options, **repaired}
        )

    controller = ClimateController(hass, entry, config)
    hass.data[DOMAIN][entry.entry_id] = controller
    await controller.async_start()
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        controller: ClimateController = hass.data[DOMAIN].pop(entry.entry_id)
        await controller.async_stop()
    return unloaded


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Drop the stored schedule together with the entry."""
    await ClimateController(
        hass, entry, {**entry.data, **entry.options}
    ).async_remove_storage()
