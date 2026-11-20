import os


class ReadingLogger:
    def __init__(self, path="readings.csv"):
        self.path = path

    def append(self, timestamp_ms, reading):
        has_file = self.path in os.listdir()
        with open(self.path, "a") as log_file:
            if not has_file:
                log_file.write(
                    "timestamp_ms,feed_tds,permeate_tds,temperature,"
                    "salt_passage,salt_passage_fault,fault_injected\n"
                )
            log_file.write(
                "{},{},{},{},{},{},{}\n".format(
                    timestamp_ms,
                    reading.get("feed_tds", ""),
                    reading.get("permeate_tds", ""),
                    reading.get("temperature", ""),
                    reading.get("salt_passage", ""),
                    reading.get("salt_passage_fault", False),
                    reading.get("fault_injected", False),
                )
            )
