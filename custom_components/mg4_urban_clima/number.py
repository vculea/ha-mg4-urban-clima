"""Temperature the cabin is to reach."""

from __future__ import annotations

from homeassistant.components.number import (
    NumberDeviceClass,
    NumberEntity,
    NumberMode,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import UnitOfTemperature
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN
from .controller import ClimateController
from .entity import ControllerEntity


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    controller: ClimateController = hass.data[DOMAIN][entry.entry_id]
    async_add_entities([TargetTemperature(controller)])


class TargetTemperature(ControllerEntity, NumberEntity):
    """Range and step follow what the car's climate entity allows."""

    _attr_device_class = NumberDeviceClass.TEMPERATURE
    _attr_native_unit_of_measurement = UnitOfTemperature.CELSIUS
    _attr_mode = NumberMode.BOX

    def __init__(self, controller: ClimateController) -> None:
        super().__init__(controller, "target_temperature")

    @property
    def native_value(self) -> float:
        return self.controller.target

    @property
    def native_min_value(self) -> float:
        return self.controller.temperature_range()[0]

    @property
    def native_max_value(self) -> float:
        return self.controller.temperature_range()[1]

    @property
    def native_step(self) -> float:
        return self.controller.temperature_range()[2]

    async def async_set_native_value(self, value: float) -> None:
        await self.controller.async_set_target(value)
