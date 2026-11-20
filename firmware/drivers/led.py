from machine import Pin

import config


class AlertLed:
    def __init__(self, pin=config.LED_PIN):
        self.pin = Pin(pin, Pin.OUT)
        self.off()

    def set_fault(self, active):
        self.pin.value(1 if active else 0)

    def off(self):
        self.set_fault(False)
