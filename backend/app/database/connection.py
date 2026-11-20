import os
import sqlite3
from pathlib import Path
from typing import Any


DATABASE_PATH = Path(
    os.getenv("AQUAPULSE_DATABASE", str(Path(__file__).resolve().parents[2] / "aquapulse.db"))
)


def connect() -> sqlite3.Connection:
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DATABASE_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database() -> None:
    with connect() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS sensor_readings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                feed_tds REAL,
                permeate_tds REAL,
                temperature REAL,
                flow_lpm REAL,
                inlet_pressure REAL,
                outlet_pressure REAL,
                fault_injected INTEGER NOT NULL DEFAULT 0,
                data_source TEXT NOT NULL DEFAULT 'device',
                salt_passage REAL,
                salt_passage_fault INTEGER NOT NULL DEFAULT 0
            )
            """
        )
        columns = {
            row["name"]
            for row in connection.execute("PRAGMA table_info(sensor_readings)").fetchall()
        }
        if "data_source" not in columns:
            connection.execute(
                "ALTER TABLE sensor_readings ADD COLUMN data_source TEXT NOT NULL DEFAULT 'device'"
            )


def insert_reading(values: dict[str, Any]) -> dict[str, Any]:
    with connect() as connection:
        cursor = connection.execute(
            """
            INSERT INTO sensor_readings (
                timestamp, feed_tds, permeate_tds, temperature, flow_lpm,
                inlet_pressure, outlet_pressure, fault_injected,
                data_source, salt_passage, salt_passage_fault
            ) VALUES (
                :timestamp, :feed_tds, :permeate_tds, :temperature, :flow_lpm,
                :inlet_pressure, :outlet_pressure, :fault_injected,
                :data_source, :salt_passage, :salt_passage_fault
            )
            """,
            values,
        )
        row = connection.execute(
            "SELECT * FROM sensor_readings WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()
    if row is None:
        raise RuntimeError("Inserted sensor reading could not be retrieved")
    return dict(row)


def get_latest_reading() -> dict[str, Any] | None:
    with connect() as connection:
        row = connection.execute(
            "SELECT * FROM sensor_readings ORDER BY id DESC LIMIT 1"
        ).fetchone()
    return dict(row) if row is not None else None


def get_reading_history(limit: int) -> list[dict[str, Any]]:
    with connect() as connection:
        rows = connection.execute(
            "SELECT * FROM sensor_readings ORDER BY id DESC LIMIT ?", (limit,)
        ).fetchall()
    return [dict(row) for row in reversed(rows)]


def get_all_readings() -> list[dict[str, Any]]:
    with connect() as connection:
        rows = connection.execute(
            "SELECT * FROM sensor_readings ORDER BY id ASC"
        ).fetchall()
    return [dict(row) for row in rows]
