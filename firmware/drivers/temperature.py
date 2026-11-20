import onewire
import ds18x20
from machine import Pin
from time import sleep_ms

import config


class TemperatureSensor:
    def __init__(self, pin=config.TEMPERATURE_PIN):
        self.sensor = ds18x20.DS18X20(onewire.OneWire(Pin(pin)))
        self.devices = self.sensor.scan()

    def read_celsius(self):
        if not self.devices:
            return None
        self.sensor.convert_temp()
        sleep_ms(750)
        try:
            readings = [self.sensor.read_temp(device) for device in self.devices]
        except OSError:
            return None
        if any(value < -55 or value > 125 for value in readings):
            return None
        return sum(readings) / len(readings)
