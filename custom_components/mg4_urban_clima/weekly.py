"""Calendar calculations for weekly schedules."""

from datetime import datetime, time, timedelta, timezone, tzinfo


def next_occurrence(
    now: datetime, zone: tzinfo, days: list[int], at: str
) -> datetime:
    """Find the next real local occurrence; skip nonexistent DST times."""
    hour, minute = map(int, at.split(":"))
    local_now = now.astimezone(zone)
    for offset in range(15):
        day = local_now.date() + timedelta(days=offset)
        if day.weekday() not in days:
            continue
        local = datetime.combine(day, time(hour, minute), zone)
        candidate = local.astimezone(timezone.utc)
        if candidate.astimezone(zone).replace(tzinfo=None) != local.replace(tzinfo=None):
            continue
        if candidate > now:
            return candidate
    raise ValueError("No valid occurrence in the next two weeks")
