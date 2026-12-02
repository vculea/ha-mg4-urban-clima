"""Start time of the scheduled climate run."""

from __future__ import annotations

from datetime import datetime

from homeassistant.components.datetime import DateTimeEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN
from .controller import ClimateController
from .entity import ControllerEntity


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    controller: ClimateController = hass.data[DOMAIN][entry.entry_id]
    async_add_entities([StartDateTime(controller)])


class StartDateTime(ControllerEntity, DateTimeEntity):
    """When the climate is to start, not when the target is to be reached."""

    def __init__(self, controller: ClimateController) -> None:
        super().__init__(controller, "start")

    @property
    def native_value(self) -> datetime | None:
        return self.controller.start

    async def async_set_value(self, value: datetime) -> None:
        await self.controller.async_set_start(value)
