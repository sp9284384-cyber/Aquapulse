from datetime import datetime, timezone
from typing import Any


def _parse_timestamp(value: str) -> datetime:
    parsed = datetime.fromisoformat(value)
    if parsed.tzinfo is None:
        return parsed.replace(tzinfo=timezone.utc)
    return parsed


def cumulative_volume(readings: list[dict[str, Any]]) -> float:
    total_liters = 0.0
    for previous, current in zip(readings, readings[1:]):
        previous_flow = previous["flow_lpm"]
        current_flow = current["flow_lpm"]
        if previous_flow is None or current_flow is None:
            continue
        start = _parse_timestamp(previous["timestamp"])
        end = _parse_timestamp(current["timestamp"])
        elapsed_minutes = (end - start).total_seconds() / 60
        if 0 < elapsed_minutes <= 60:
            total_liters += (previous_flow + current_flow) / 2 * elapsed_minutes
    return total_liters


def estimate_clogging_liters(readings: list[dict[str, Any]]) -> float | None:
    points: list[tuple[float, float]] = []
    volume = 0.0
    for index, reading in enumerate(readings):
        if index:
            volume += cumulative_volume(readings[index - 1:index + 1])
        flow = reading["flow_lpm"]
        if flow is not None and flow > 0:
            points.append((volume, flow))
    if len(points) < 3:
        return None

    baseline = points[0][1]
    target_flow = baseline * 0.5
    x_mean = sum(point[0] for point in points) / len(points)
    y_mean = sum(point[1] for point in points) / len(points)
    denominator = sum((x - x_mean) ** 2 for x, _ in points)
    if denominator <= 0:
        return None
    slope = sum((x - x_mean) * (y - y_mean) for x, y in points) / denominator
    if slope >= 0:
        return None
    intercept = y_mean - slope * x_mean
    predicted_volume = (target_flow - intercept) / slope
    return max(0.0, predicted_volume - points[-1][0])


def build_filter_status(
    readings: list[dict[str, Any]],
    max_liters: float,
    max_days: int,
    daily_usage_liters: float,
) -> dict[str, Any]:
    total_liters = cumulative_volume(readings)
    remaining_liters: float | None = max(0.0, max_liters - total_liters)
    days_from_liters = remaining_liters / daily_usage_liters if daily_usage_liters > 0 else None
    days_from_schedule = float(max_days)
    if readings:
        elapsed_days = (
            _parse_timestamp(readings[-1]["timestamp"])
            - _parse_timestamp(readings[0]["timestamp"])
        ).total_seconds() / 86400
        days_from_schedule = max(0.0, max_days - max(0.0, elapsed_days))
    remaining_days = (
        min(days_from_schedule, days_from_liters)
        if days_from_liters is not None
        else days_from_schedule
    )
    clogging_liters = estimate_clogging_liters(readings)
    if clogging_liters is not None:
        remaining_liters = min(remaining_liters, clogging_liters)
        days_to_clogging = remaining_liters / daily_usage_liters if daily_usage_liters > 0 else None
        if days_to_clogging is not None:
            remaining_days = min(remaining_days, days_to_clogging)
    salt_fault = bool(readings and readings[-1]["salt_passage_fault"])

    if salt_fault:
        status, message = "attention", "Elevated salt passage detected; check the RO membrane."
    elif remaining_liters <= 0 or remaining_days <= 0:
        status, message = "replace", "The configured replacement limit has been reached."
    elif remaining_days <= 30:
        status, message = "soon", "Plan a filter replacement soon."
    else:
        status, message = "ok", "Filter readings are within the configured advisory limits."

    return {
        "status": status,
        "remaining_liters": round(remaining_liters, 1),
        "remaining_days": round(remaining_days, 1),
        "max_interval_days": max_days,
        "estimated_clogging_liters": round(clogging_liters, 1) if clogging_liters is not None else None,
        "salt_passage_fault": salt_fault,
        "message": message,
    }
