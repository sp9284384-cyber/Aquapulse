import config


class SaltPassageMonitor:
    def __init__(self, deviation=config.SALT_PASSAGE_DEVIATION):
        self.deviation = deviation
        self.baseline = None

    def update(self, feed_tds, permeate_tds, fault_injected=False):
        if feed_tds is None or feed_tds <= 0 or permeate_tds is None:
            return None, False
        ratio = permeate_tds / feed_tds
        if self.baseline is None and not fault_injected:
            self.baseline = ratio
        fault = fault_injected or (
            self.baseline is not None
            and self.baseline > 0
            and abs(ratio - self.baseline) / self.baseline > self.deviation
        )
        return ratio, fault
