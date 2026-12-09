"""Read-only MCP server for inspecting the Home Assistant instance this integration runs on.

It can only read states and the error log, so it can never send a command to the car.
Configuration comes from the HA_URL and HA_TOKEN environment variables.
"""

from __future__ import annotations

import asyncio
import json
import os
import urllib.error
import urllib.request

from pathlib import Path

from mcp.server.fastmcp import FastMCP

mcp = FastMCP("mg4-urban-clima-ha")

MAX_LOG_LINES = 500


def _load_env_file() -> None:
    """Fill HA_URL / HA_TOKEN from the git-ignored .env next to this file, without
    overriding variables already set in the environment."""
    path = Path(__file__).with_name(".env")
    if not path.is_file():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


_load_env_file()


def _get(path: str) -> str:
    url = os.environ.get("HA_URL", "").rstrip("/")
    token = os.environ.get("HA_TOKEN", "")
    if not url or not token:
        raise RuntimeError("HA_URL and HA_TOKEN must be set")
    request = urllib.request.Request(
        f"{url}{path}", headers={"Authorization": f"Bearer {token}"}
    )
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            return response.read().decode("utf-8")
    except urllib.error.HTTPError as err:
        raise RuntimeError(f"Home Assistant answered {err.code} for {path}") from err


async def _fetch(path: str) -> str:
    return await asyncio.to_thread(_get, path)


@mcp.tool()
async def list_states(search: str = "", domain: str = "") -> str:
    """List entity states, optionally filtered by a case-insensitive text in the
    entity id or friendly name (e.g. "mg", "mg4") and/or by domain (e.g. "sensor")."""
    states = json.loads(await _fetch("/api/states"))
    needle = search.lower()
    rows = []
    for state in states:
        entity_id = state["entity_id"]
        name = state["attributes"].get("friendly_name", "")
        if domain and not entity_id.startswith(f"{domain}."):
            continue
        if needle and needle not in entity_id.lower() and needle not in name.lower():
            continue
        rows.append(f"{entity_id} = {state['state']}  ({name})")
    return "\n".join(rows) or "No matching entities"


@mcp.tool()
async def get_state(entity_id: str) -> str:
    """Return the full state of one entity: value, attributes, last_changed, last_reported."""
    return await _fetch(f"/api/states/{entity_id}")


@mcp.tool()
async def error_log(lines: int = 100, search: str = "") -> str:
    """Return the last lines of the Home Assistant error log, optionally only the lines
    containing a text (e.g. "mg4_urban_clima")."""
    log = (await _fetch("/api/error_log")).splitlines()
    if search:
        log = [line for line in log if search.lower() in line.lower()]
    return "\n".join(log[-min(max(lines, 1), MAX_LOG_LINES) :]) or "No matching lines"


if __name__ == "__main__":
    mcp.run()
