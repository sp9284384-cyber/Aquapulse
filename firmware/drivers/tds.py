import ujson as json

from machine import ADC, Pin

import config


class TdsSensor:
    def __init__(self, pin=config.TDS_PIN, scale=1.0):
        self.adc = ADC(Pin(pin))
        self.adc.atten(ADC.ATTN_11DB)
        self.scale = scale

    @staticmethod
    def load_scale(path=config.CALIBRATION_FILE):
        try:
            with open(path, "r") as calibration_file:
                return float(json.load(calibration_file).get("tds_scale", 1.0))
        except (OSError, ValueError, TypeError):
            return 1.0

    def read_voltage(self, samples=40):
        total_uv = 0
        for _ in range(samples):
            if hasattr(self.adc, "read_uv"):
                total_uv += self.adc.read_uv()
            else:
                total_uv += self.adc.read_u16() * 3300000 // 65535
        return total_uv / samples / 1000000

    def read_tds(self, temperature_c=None):
        voltage = self.read_voltage()
        if temperature_c is None:
            temperature_c = 25.0
        compensation = 1.0 + config.TEMPERATURE_COEFFICIENT * (temperature_c - 25.0)
        compensated_voltage = voltage / compensation
        ppm = (
            133.42 * compensated_voltage ** 3
            - 255.86 * compensated_voltage ** 2
            + 857.39 * compensated_voltage
        ) * 0.5
        return max(0.0, ppm * self.scale)
