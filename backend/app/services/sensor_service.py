from typing import Any

from app.database import connection as database
from app.schemas.sensor_schema import SensorReadingCreate


SALT_PASSAGE_DEVIATION = 0.15


def _salt_passage_baseline() -> float | None:
    readings = database.get_all_readings()
    for reading in readings:
        ratio = reading["salt_passage"]
        if ratio is not None and not reading["fault_injected"]:
            return float(ratio)
    return None


def save_reading(reading: SensorReadingCreate) -> dict[str, Any]:
    ratio: float | None = None
    if reading.feed_tds is not None and reading.feed_tds > 0 and reading.permeate_tds is not None:
        ratio = reading.permeate_tds / reading.feed_tds

    baseline = _salt_passage_baseline()
    fault = bool(
        ratio is not None
        and (
            reading.fault_injected
            or (baseline is not None and baseline > 0
                and abs(ratio - baseline) / baseline > SALT_PASSAGE_DEVIATION)
        )
    )
    values = reading.model_dump(mode="json")
    values.update(
        salt_passage=ratio,
        salt_passage_fault=fault,
        fault_injected=int(reading.fault_injected),
    )
    return database.insert_reading(values)
