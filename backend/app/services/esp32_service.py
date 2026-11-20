import json
import logging
import os
import threading
from typing import Any

from app.schemas.sensor_schema import SensorReadingCreate
from app.services.sensor_service import save_reading


logger = logging.getLogger(__name__)
SUPPORTED_COMMANDS = {"a", "b", "f"}
READ_COMMAND_DELAY_SECONDS = 1
FIRMWARE_READING_FIELDS = {
    "feed_tds",
    "permeate_tds",
    "temperature",
    "flow_lpm",
    "inlet_pressure",
    "outlet_pressure",
    "fault_injected",
}


def parse_firmware_reading(line: bytes | str) -> SensorReadingCreate | None:
    if isinstance(line, bytes):
        line = line.decode("utf-8")
    line = line.strip()
    if not line or not line.startswith("{"):
        return None
    payload = json.loads(line)
    if not isinstance(payload, dict) or not any(
        payload.get(field) is not None
        for field in FIRMWARE_READING_FIELDS - {"fault_injected"}
    ):
        return None

    reading = {
        field: payload[field]
        for field in FIRMWARE_READING_FIELDS
        if field in payload
    }
    reading["data_source"] = "device"
    return SensorReadingCreate.model_validate(reading)


class Esp32SerialService:
    def __init__(self) -> None:
        self._port_name = os.getenv("AQUAPULSE_SERIAL_PORT")
        self._baud_rate = int(os.getenv("AQUAPULSE_SERIAL_BAUD", "115200"))
        self._serial: Any = None
        self._thread: threading.Thread | None = None
        self._poll_thread: threading.Thread | None = None
        self._poll_interval = float(os.getenv("AQUAPULSE_POLL_INTERVAL_SECONDS", "15"))
        self._stop = threading.Event()
        self._lock = threading.Lock()

    @property
    def configured(self) -> bool:
        return bool(self._port_name)

    @property
    def port_name(self) -> str | None:
        return self._port_name

    @property
    def connected(self) -> bool:
        return self._serial is not None and self._serial.is_open

    def start(self) -> None:
        if not self.configured:
            logger.info("USB serial disabled; set AQUAPULSE_SERIAL_PORT to connect an ESP32")
            return
        try:
            import serial

            self._serial = serial.Serial(self._port_name, self._baud_rate, timeout=1)
        except (OSError, ValueError, ImportError):
            logger.exception("Could not open AquaPulse serial port %s", self._port_name)
            raise
        self._thread = threading.Thread(target=self._read_loop, daemon=True)
        self._thread.start()
        self._poll_thread = threading.Thread(target=self._poll_loop, daemon=True)
        self._poll_thread.start()
        logger.info("AquaPulse serial connected on %s", self._port_name)

    def stop(self) -> None:
        self._stop.set()
        if self._thread is not None:
            self._thread.join(timeout=2)
        if self._poll_thread is not None:
            self._poll_thread.join(timeout=2)
        if self._serial is not None and self._serial.is_open:
            self._serial.close()

    def send_command(self, command: str) -> None:
        if command not in SUPPORTED_COMMANDS:
            raise ValueError(f"Unsupported device command: {command}")
        if self._serial is None or not self._serial.is_open:
            raise RuntimeError("ESP32 serial connection is not available")
        with self._lock:
            self._serial.write((command + "\n").encode("ascii"))

    def _poll_loop(self) -> None:
        while not self._stop.is_set():
            try:
                self.send_command("a")
                if self._stop.wait(READ_COMMAND_DELAY_SECONDS):
                    return
                self.send_command("b")
            except (OSError, RuntimeError):
                logger.exception("Could not request an automatic ESP32 sensor reading")
            self._stop.wait(self._poll_interval)

    def _read_loop(self) -> None:
        while not self._stop.is_set():
            try:
                line = self._serial.readline()
                if not line:
                    continue
                reading = parse_firmware_reading(line)
                if reading is not None:
                    save_reading(reading)
            except (UnicodeDecodeError, json.JSONDecodeError, ValueError):
                logger.warning("Ignoring invalid ESP32 serial message", exc_info=True)
            except OSError:
                if not self._stop.is_set():
                    logger.exception("AquaPulse serial read failed")
                return
