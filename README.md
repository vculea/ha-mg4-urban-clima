# MG4 Urban Clima

A Home Assistant custom integration that starts the climate of an **MG4 EV Urban** on a schedule, at a temperature you choose. It drives the entities of the [MG SAIC](https://github.com/townsmcp/mg-saic-ha) integration, which must already be installed and working.

The card supports multiple weekly schedules, each with its own time, weekdays and temperature. Use **Add schedule** to create one; each schedule can be edited, deleted, or temporarily disabled with its switch.

## Install from the Marketplace

The Marketplace is built into Home Assistant 2026.11 and newer. To add this repository:

1. Go to **Settings → Marketplace** and select **Add from link**.
2. Under **GitHub link**, enter `https://github.com/vculea/ha-mg4-urban-clima` and select **Add**. Connect GitHub if prompted; if asked for a type, choose **Integration**.
3. Open **MG4 Urban Clima** in the Marketplace and select **Install**. The setup flow opens after installation. If you close it, go to **Settings → Devices & services → Add integration → MG4 Urban Clima**.
4. Pick any entity of the car; the others are found automatically and shown for review. Correct anything that is wrong.
5. Add the card to a dashboard: **Add card → MG4 Urban Clima**, then pick the *Session* sensor. The card is served by the integration; no extra resource is needed.
   Charging entities are discovered automatically where possible and can be reviewed or corrected in the card editor.

See the [Home Assistant Marketplace documentation](https://www.home-assistant.io/integrations/marketplace/) for details.

## What you get

| Entity | Purpose |
|---|---|
| `sensor` *Session* | `idle`, `refreshing`, `running`, with the details as attributes |

The `mg4_urban_clima.cancel` action targets the *Session* sensor and ends a running session. It refreshes car data first and sends a climate-off command only if this integration started the run and the car is still locked with all doors closed. If those checks fail, it leaves the car untouched and reports why. Weekly schedules remain active.

On upgrade, any previously armed one-off schedule is discarded and its entities and action are removed. Weekly schedules are preserved.

The card shows the temperature range and step reported by the climate entity. Values outside that range or step are rejected rather than changed automatically; if the entity does not provide a range, the default is 17–33 °C in 1 °C steps.

Weekly times use Home Assistant's configured time zone. They survive restarts, but occurrences missed while Home Assistant is down are not run late; a notification reports the first missed occurrence. A nonexistent local time during a daylight-saving transition is skipped; an ambiguous time runs once, at its first occurrence. Schedules cannot have the same time on the same day. Editing, disabling or deleting a schedule withdraws its waiting replacement, but does not cancel a running session. Disabling persists across restarts; re-enabling schedules the next future occurrence.

If a new occurrence arrives during a session, the latest temperature is applied after the current car cycle ends. MG SAIC does not send a new temperature to the car until the next AC command. The existing session's time and start limits continue to apply, so a replacement may not run if a limit is reached. Safety checks remain in force.

Actions `mg4_urban_clima.save_weekly_schedule`, `mg4_urban_clima.delete_weekly_schedule` and `mg4_urban_clima.set_weekly_schedule_enabled` also target the *Session* sensor. Weekdays are 0–6, Monday through Sunday; the save action accepts `time` in `HH:MM` format, `days`, `temperature`, optionally `front_defrost` and `rear_heater` (see below), and optionally `schedule_id` for editing. An edit that leaves out an option keeps what the schedule had. The enable action accepts `schedule_id` and `enabled`.

### Front defrost and rear window heating

Each schedule can also start, independently of each other:

- **Front defrost**, used instead of the air conditioning. The car runs it at its own fixed 22 °C and ends it after about 10 minutes, so the schedule's temperature only decides when to stop (and the session is skipped if the car is already warmer than it). The car refuses it while the air conditioning runs, so it is only started when nothing else is running.
- **Rear window and mirrors heating**, switched on once, before the climate. It uses one of the car's commands, which counts towards the start limit; the car ends it by itself and this integration never switches it off. With the default limit of 2 that leaves one command for stopping but no second start.

Both need the *Front defrost* and *Rear window defrost* switches of MG SAIC, which are found automatically and can be corrected in the integration's options. The card shows the options only when the switches are set up. A front defrost started by someone else counts as local control, like the air conditioning.

## How a session runs

1. At the start time it asks the car to refresh (MG SAIC's *Update vehicle data* button) and waits for **live** data whose interior temperature was written after the refresh. If that does not happen it retries a few times, then stops and notifies you.
2. It starts only if the car is locked, all doors are closed, nobody else has the climate on, and the battery is at least 20% (not required when plugged in). If the car is already at the target (heating: at or above it; cooling: at or below it, no tolerance) nothing is sent.
3. If the schedule asks for it, it first switches on the rear window and mirrors heating. Then it sets the target temperature and switches the air conditioning on (or starts the front defrost instead), and checks the car's *Command errors* event.
4. The car ends a remote run by itself after about 10 minutes. A little after that it refreshes again: target reached → done; otherwise it starts again, up to the start limit (default 2) and the session ceiling (default 60 minutes).
5. If the car is unlocked, a door opens, someone else controls the climate, the data cannot be trusted, or a command is refused or unconfirmed, it **hands control back**: no further commands, and a persistent notification says why.

The card's red X beside the running status, or the `mg4_urban_clima.cancel` action, requests an immediate stop. The integration refreshes car data and switches the climate off only when it still owns the run and the car is locked with all doors closed; otherwise it sends no stop command and reports the reason. This does not disable weekly schedules.

Limits (start count, minimum battery, session length, refresh attempts) are in the integration's options.

## Things to know

- **The car limits remote commands** (about three between key starts, and stopping uses one). The start limit of 2 leaves room to stop, but the car may already have used its budget. It is not possible to read the budget; the integration tries, and stops at the first refusal.
- The 60-minute session length is a ceiling, not a promise that the car accepts commands for that long.
- Unlocking, doors and temperature are only known as of the car's last update, so a short change between updates can be missed.
- If Home Assistant is down at the start time the run is **missed**, not run late, and you are notified. A session cut short by a restart is not resumed.
- Sending a command does not prove the car obeyed. The integration checks the air-conditioning state and the error event, but test it yourself on the car first.

## Development

```
python -m venv .venv
.venv/bin/pip install -r requirements_test.txt
.venv/bin/pytest
cd card && npm ci && npm run typecheck && npm test && npm run build
```

`npm run build` writes the committed card into `custom_components/mg4_urban_clima/frontend/`; CI fails if it differs from the source.