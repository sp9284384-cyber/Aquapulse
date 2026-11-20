import ujson as json
import select
import sys
from time import ticks_diff, ticks_ms

import config
from core.salt_passage import SaltPassageMonitor
from drivers.led import AlertLed
from drivers.tds import TdsSensor
from drivers.temperature import TemperatureSensor
from storage.logger import ReadingLogger


def emit(reading):
    print(json.dumps(reading))


def describe_reading(command, reading, baseline):
    if command == "a":
        if reading["feed_tds"] is None:
            print("feed TDS unavailable")
        else:
            print("feed {:.0f} ppm, {:.1f} C".format(
                reading["feed_tds"],
                reading["temperature"] if reading["temperature"] is not None else 25.0,
            ))
    elif command == "b":
        if reading["permeate_tds"] is None:
            print("permeate TDS unavailable")
        elif reading["salt_passage"] is None:
            print("perm {:.0f} ppm, feed reading required for salt passage".format(
                reading["permeate_tds"]
            ))
        else:
            print("perm {:.0f} ppm, SP {:.3f}, {}, {}".format(
                reading["permeate_tds"],
                reading["salt_passage"],
                "baseline {:.3f}".format(baseline)
                if baseline is not None else "baseline pending",
                "FAULT" if reading["salt_passage_fault"] else "ok",
            ))


def run():
    tds = TdsSensor(scale=TdsSensor.load_scale())
    temperature = TemperatureSensor()
    led = AlertLed()
    logger = ReadingLogger(config.LOG_FILE)
    salt_monitor = SaltPassageMonitor()
    poller = select.poll()
    poller.register(sys.stdin, select.POLLIN)
    print("AquaPulse MicroPython ready at 115200 baud.")
    print("Send a=read feed, b=read permeate, f=toggle +25% feed fault.")

    latest = {
        "feed_tds": None,
        "permeate_tds": None,
        "temperature": None,
        "salt_passage": None,
        "salt_passage_fault": False,
        "fault_injected": False,
    }
    last_sample = ticks_ms()
    while True:
        for _ in poller.poll(100):
            command = sys.stdin.readline().strip().lower()
            if command == "f":
                latest["fault_injected"] = not latest["fault_injected"]
                print("Fault injection {}".format(
                    "ON (+25% on next feed read)" if latest["fault_injected"] else "OFF"
                ))
                ratio, fault = salt_monitor.update(
                    latest["feed_tds"], latest["permeate_tds"], latest["fault_injected"]
                )
                latest["salt_passage"] = ratio
                latest["salt_passage_fault"] = fault
                led.set_fault(fault)
                emit(latest)
            elif command in ("a", "b"):
                latest["temperature"] = temperature.read_celsius()
                measured_tds = tds.read_tds(latest["temperature"])
                if command == "a":
                    gain = config.FAULT_FEED_GAIN if latest["fault_injected"] else 1.0
                    latest["feed_tds"] = measured_tds * gain
                else:
                    latest["permeate_tds"] = measured_tds
                ratio, fault = salt_monitor.update(
                    latest["feed_tds"], latest["permeate_tds"], latest["fault_injected"]
                )
                latest["salt_passage"] = ratio
                latest["salt_passage_fault"] = fault
                led.set_fault(fault)
                logger.append(ticks_ms(), latest)
                describe_reading(command, latest, salt_monitor.baseline)
                emit(latest)

        if ticks_diff(ticks_ms(), last_sample) >= config.SAMPLE_INTERVAL_MS:
            latest["temperature"] = temperature.read_celsius()
            emit(latest)
            last_sample = ticks_ms()


run()
