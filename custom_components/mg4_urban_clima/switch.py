"""Switch: whether the schedule is armed."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN
from .controller import ClimateController
from .entity import ControllerEntity


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    controller: ClimateController = hass.data[DOMAIN][entry.entry_id]
    async_add_entities([ArmedSwitch(controller)])


class ArmedSwitch(ControllerEntity, SwitchEntity):
    """On: one climate run is scheduled. It switches itself off afterwards."""

    def __init__(self, controller: ClimateController) -> None:
        super().__init__(controller, "armed")

    @property
    def is_on(self) -> bool:
        return self.controller.armed

    async def async_turn_on(self, **kwargs: Any) -> None:
        if self.controller.start is None:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="start_missing"
            )
        await self.controller.async_arm(self.controller.start)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.controller.async_disarm()
