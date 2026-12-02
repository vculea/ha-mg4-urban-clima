# MG4 Urban Clima

A Home Assistant custom integration, with its own dashboard card, that starts the climate of an MG4 EV Urban on weekly schedules, through the entities of the MG SAIC integration. Personal project of one Home Assistant user, installed on their own instance from this repo through the built-in Marketplace.

## Stack
- Integration: Python, Home Assistant custom component (`custom_components/mg4_urban_clima/`). CI runs Python 3.13; minimum Home Assistant is 2026.11, which includes the Marketplace (`hacs.json` remains its repository metadata file).
- Card: TypeScript + Lit 3, bundled with Rollup into one file.
- Tests: `pytest` with `pytest-homeassistant-custom-component`; Node's built-in runner (`node --test`) for the card's pure logic.

## Commands
Copied from `.github/workflows/test.yml`.

| Purpose | Command |
|---|---|
| Install (Python) | `python -m venv .venv && .venv/bin/pip install -r requirements_test.txt` |
| Install (card) | `cd card && npm ci` |
| Test integration | `.venv/bin/pytest` |
| Type-check card | `cd card && npm run typecheck` |
| Test card logic | `cd card && npm test` |
| Build card | `cd card && npm run build` |

Before a change is done: `pytest`, then in `card/` typecheck, test and build. `npm run build` writes `custom_components/mg4_urban_clima/frontend/mg4-urban-clima-card.js`, which is committed; CI fails if it differs from the source, so rebuild and commit it with every card change. CI also runs `hassfest` and Marketplace compatibility validation via `hacs/action` (the Marketplace still uses `hacs.json`), which cannot be run locally.

The Home Assistant test plugin does not start on native Windows as is (it needs `fcntl`, `resource` and a socket the asyncio loop uses); run `pytest` on Linux/WSL/CI.

## Layout
- `session.py` — pure decisions (`decide`, `check_car`, target reached). No Home Assistant imports.
- `controller.py` — one car: stored schedule, timer, the session task, refresh, commands, takeover watch, notifications.
- `weekly.py` — local-time weekly recurrence and daylight-saving calculations.
- `discovery.py` — finds the MG SAIC entities from one the user picked (entity registry first, entity-id suffix last).
- `config_flow.py` — pick one entity → review all → options flow (entities + limits in one form).
- `sensor.py` — the entity mirroring the controller; schedule and cancel actions are registered on the *Session* sensor (`services.yaml`).
- `messages.py` — persistent-notification texts (en/ro); everything else user-visible is in `translations/{en,ro}.json` and `card/src/i18n.ts`.
- `card/` — card source; `card/src/schedule.ts` holds the logic that is tested.
- `docs/requirements.md` — what the owner asked for, in Romanian. `plan-climatizare-mg4.md` — the original plan.

## Invariants
- **Every command is preceded by a fresh reading.** `_fresh_snapshot` presses the MG refresh button and accepts data only when freshness is `live`, no refresh is in progress, and the temperature sensor's `last_reported` is after the press. The sensor can keep an old value silently, so its own timestamp is the proof.
- **When in doubt, send nothing.** Unlock, open door, local control, unreliable data, refused or unconfirmed command all end the session without further commands. Only a climate we started, with a fresh reading showing the car locked and closed, is ever switched off.
- Local control is never overridden: a climate already on at the start is left alone.
- Weekly schedules persist, but missed occurrences are never run late. A session found `running` in storage is marked interrupted, never resumed.
- An overlapping occurrence replaces the pending target after the current car cycle ends; it does not reset the running session's command or time limits. MG SAIC sends the new target only with a subsequent AC command.
- A start counts against `max_starts` when sent, whether or not the car agrees; the default of 2 leaves one SAIC command for stopping.
- All waits go through `_wait_until` / `_sleep` (state changes and `async_call_later`), so tests move time with `freezer` + `async_fire_time_changed`.

## Testing
- `tests/conftest.py`: `Car` fakes the MG SAIC entities and records service calls; `advance` moves time and lets the session task run. No mocking library.
- Naming: a sentence describing behaviour. A change to what is sent to the car needs a test asserting which commands went out and in what order.

## Repository etiquette
- Code, comments, commits and docs are in English; the owner writes in Romanian and gets answers in Romanian.
- Ask the owner before every commit and push.
- When the owner asks for a feature, add it to `docs/requirements.md` in Romanian, as a requirement, not an implementation.
- Pushing a tag `vX.Y.Z` matching `version` in `manifest.json` publishes a release (`release.yml`). The version is the same in `manifest.json`, `const.py` (`VERSION`) and `card/package.json` (+ lock).
- Testing on the real car only with the owner's separate explicit agreement.
