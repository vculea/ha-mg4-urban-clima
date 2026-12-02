"""Constants for MG4 Urban Clima."""

from __future__ import annotations

DOMAIN = "mg4_urban_clima"
VERSION = "0.1.3"

PLATFORMS = ["datetime", "number", "sensor", "switch"]

CARD_FILENAME = "mg4-urban-clima-card.js"
CARD_URL = f"/{DOMAIN}/{CARD_FILENAME}"

# --- config entry keys: entities of the MG SAIC integration ------------------
CONF_REFRESH_BUTTON = "refresh_button"
CONF_CLIMATE = "climate"
CONF_TEMPERATURE = "temperature_entity"
CONF_EXTERIOR_TEMPERATURE = "exterior_temperature_entity"
CONF_TARGET_NUMBER = "target_number"
CONF_AC_SWITCH = "ac_switch"
CONF_FRESHNESS = "freshness_entity"
CONF_REFRESHING = "refreshing_entity"
CONF_SOC = "soc_entity"
CONF_PLUG = "plug_entity"
CONF_LOCK = "lock_entity"
CONF_DOORS = "door_entities"
CONF_ERROR_EVENT = "error_event"

# --- config entry keys: behaviour (options) ----------------------------------
CONF_MAX_STARTS = "max_starts"
CONF_MIN_BATTERY = "min_battery"
CONF_MAX_SESSION_MINUTES = "max_session_minutes"
CONF_REFRESH_ATTEMPTS = "refresh_attempts"
CONF_REFRESH_TIMEOUT = "refresh_timeout_seconds"

DEFAULT_MAX_STARTS = 2
DEFAULT_MIN_BATTERY = 20
DEFAULT_MAX_SESSION_MINUTES = 60
DEFAULT_REFRESH_ATTEMPTS = 3
DEFAULT_REFRESH_TIMEOUT = 90

# The car stops a remote climate run by itself after about 10 minutes; ask
# for fresh data a little after that, then look again at a shorter interval
# while the climate still reports on.
CYCLE_SECONDS = 11 * 60
RECHECK_SECONDS = 2 * 60
# How long to wait for the car to confirm a start before giving up on it.
COMMAND_TIMEOUT = 60
# Pause between failed refresh attempts.
REFRESH_RETRY_PAUSE = 10

# Used when the climate entity does not state its range.
DEFAULT_MIN_TEMP = 17.0
DEFAULT_MAX_TEMP = 33.0
DEFAULT_TEMP_STEP = 1.0
DEFAULT_TARGET = 21.0

FRESHNESS_LIVE = "live"

# --- services / attributes ---------------------------------------------------
SERVICE_ARM = "arm"
SERVICE_CANCEL = "cancel"
ATTR_START = "start"
ATTR_TEMPERATURE = "temperature"

# --- session states (state of the "Session" sensor) --------------------------
STATE_IDLE = "idle"
STATE_ARMED = "armed"
STATE_REFRESHING = "refreshing"
STATE_RUNNING = "running"
STATES = [STATE_IDLE, STATE_ARMED, STATE_REFRESHING, STATE_RUNNING]

# --- results (state of the "Last result" sensor) -----------------------------
RESULT_TARGET_REACHED = "target_reached"
RESULT_ALREADY_AT_TARGET = "already_at_target"
RESULT_TIME_LIMIT = "time_limit"
RESULT_MAX_STARTS = "max_starts"
RESULT_CANCELLED = "cancelled"
RESULT_MISSED = "missed"
RESULT_INTERRUPTED = "interrupted"
RESULT_MANUAL_CONTROL = "manual_control"
RESULT_UNLOCKED = "unlocked"
RESULT_DOOR_OPEN = "door_open"
RESULT_LOW_BATTERY = "low_battery"
RESULT_UNRELIABLE_DATA = "unreliable_data"
RESULT_COMMAND_REFUSED = "command_refused"
RESULT_COMMAND_UNCONFIRMED = "command_unconfirmed"
RESULT_ERROR = "error"

RESULTS = [
    RESULT_TARGET_REACHED,
    RESULT_ALREADY_AT_TARGET,
    RESULT_TIME_LIMIT,
    RESULT_MAX_STARTS,
    RESULT_CANCELLED,
    RESULT_MISSED,
    RESULT_INTERRUPTED,
    RESULT_MANUAL_CONTROL,
    RESULT_UNLOCKED,
    RESULT_DOOR_OPEN,
    RESULT_LOW_BATTERY,
    RESULT_UNRELIABLE_DATA,
    RESULT_COMMAND_REFUSED,
    RESULT_COMMAND_UNCONFIRMED,
    RESULT_ERROR,
]

# Results that end without needing the owner's attention (no notification).
QUIET_RESULTS = {
    RESULT_TARGET_REACHED,
    RESULT_ALREADY_AT_TARGET,
    RESULT_CANCELLED,
}
