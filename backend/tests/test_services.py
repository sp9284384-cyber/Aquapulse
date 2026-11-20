from datetime import datetime, timedelta, timezone

import pytest

from app.database import connection as database
from app.services.prediction_service import build_filter_status, cumulative_volume
from app.schemas.sensor_schema import SensorReadingCreate
from app.services.esp32_service import parse_firmware_reading
from app.services.sensor_service import SALT_PASSAGE_DEVIATION, save_reading


@pytest.fixture
def isolated_database(tmp_path, monkeypatch):
    monkeypatch.setattr(database, "DATABASE_PATH", tmp_path / "test.sqlite3")
    database.initialize_database()


def reading(timestamp: datetime, flow: float | None, fault: bool = False) -> dict:
    return {
        "timestamp": timestamp.isoformat(),
        "flow_lpm": flow,
        "salt_passage_fault": fault,
    }


def test_cumulative_volume_integrates_between_samples() -> None:
    start = datetime(2026, 1, 1, tzinfo=timezone.utc)
    values = [reading(start, 2), reading(start + timedelta(minutes=10), 4)]
    assert cumulative_volume(values) == 30


def test_cumulative_volume_ignores_large_sampling_gaps() -> None:
    start = datetime(2026, 1, 1, tzinfo=timezone.utc)
    values = [reading(start, 2), reading(start + timedelta(hours=2), 4)]
    assert cumulative_volume(values) == 0


def test_filter_recommendation_never_exceeds_maximum_interval() -> None:
    start = datetime(2026, 1, 1, tzinfo=timezone.utc)
    status = build_filter_status([reading(start, None)], 5000, 180, 0)
    assert status["remaining_days"] == 180
    assert status["remaining_days"] <= status["max_interval_days"]


def test_filter_days_count_down_from_first_observation() -> None:
    start = datetime(2026, 1, 1, tzinfo=timezone.utc)
    latest = start + timedelta(days=40)
    status = build_filter_status(
        [reading(start, None), reading(latest, None)],
        5000,
        180,
        0,
    )
    assert status["remaining_days"] == 140


def test_filter_schedule_handles_naive_timestamps() -> None:
    start = datetime(2026, 1, 1)
    latest = start + timedelta(days=7)
    status = build_filter_status(
        [reading(start, None), reading(latest, None)],
        5000,
        180,
        0,
    )
    assert status["remaining_days"] == 173


def test_salt_passage_deviation_threshold_is_fifteen_percent() -> None:
    assert SALT_PASSAGE_DEVIATION == 0.15


def test_salt_passage_fault_compares_to_first_valid_baseline(isolated_database) -> None:
    first = save_reading(SensorReadingCreate(feed_tds=1000, permeate_tds=100))
    within_limit = save_reading(SensorReadingCreate(feed_tds=1000, permeate_tds=114))
    over_limit = save_reading(SensorReadingCreate(feed_tds=1000, permeate_tds=116))

    assert first["salt_passage"] == 0.1
    assert first["salt_passage_fault"] == 0
    assert within_limit["salt_passage_fault"] == 0
    assert over_limit["salt_passage_fault"] == 1


def test_injected_fault_is_marked_without_changing_sensor_measurements(isolated_database) -> None:
    result = save_reading(SensorReadingCreate(
        feed_tds=500,
        permeate_tds=50,
        fault_injected=True,
    ))
    assert result["permeate_tds"] == 50
    assert result["salt_passage_fault"] == 1


def test_demo_source_is_persisted_separately_from_device_data(isolated_database) -> None:
    demo = save_reading(SensorReadingCreate(
        feed_tds=320,
        permeate_tds=28,
        data_source="demo",
    ))
    device = save_reading(SensorReadingCreate(
        feed_tds=320,
        permeate_tds=28,
    ))

    assert demo["data_source"] == "demo"
    assert device["data_source"] == "device"


def test_firmware_json_line_is_accepted_and_recomputed_by_backend(isolated_database) -> None:
    firmware_json = (
        b'{"feed_tds":1000,"permeate_tds":100,"temperature":25.0,'
        b'"salt_passage":0.1,"salt_passage_fault":false,"fault_injected":false}'
    )
    reading = parse_firmware_reading(firmware_json)
    assert reading is not None
    saved = save_reading(reading)

    assert saved["data_source"] == "device"
    assert saved["salt_passage"] == 0.1
    assert saved["salt_passage_fault"] == 0


def test_firmware_temperature_only_json_is_saved_without_fabricated_tds(isolated_database) -> None:
    reading = parse_firmware_reading(
        '{"feed_tds":null,"permeate_tds":null,"temperature":26.5,'
        '"salt_passage":null,"salt_passage_fault":false,"fault_injected":false}'
    )
    assert reading is not None
    saved = save_reading(reading)
    assert saved["temperature"] == 26.5
    assert saved["feed_tds"] is None
    assert saved["permeate_tds"] is None


def test_firmware_status_only_line_is_ignored() -> None:
    assert parse_firmware_reading('{"salt_passage_fault":false,"fault_injected":false}') is None
    assert parse_firmware_reading(b"\r\n") is None
    assert parse_firmware_reading("MicroPython prompt") is None
