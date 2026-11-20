import argparse
import json
import time
from collections import deque

import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation
import serial


def main():
    parser = argparse.ArgumentParser(description="Plot AquaPulse feed and permeate TDS over USB serial.")
    parser.add_argument("port", help="Serial port, for example COM3")
    parser.add_argument("--baud", type=int, default=115200)
    args = parser.parse_args()

    times = deque(maxlen=120)
    feed_values = deque(maxlen=120)
    permeate_values = deque(maxlen=120)
    connection = serial.Serial(args.port, args.baud, timeout=0.1)
    last_request = 0.0
    requested_feed = False
    sample_index = 0

    figure, axis = plt.subplots()
    feed_line, = axis.plot([], [], label="Feed TDS")
    permeate_line, = axis.plot([], [], label="Permeate TDS")
    axis.set_title("AquaPulse water quality")
    axis.set_xlabel("Sample")
    axis.set_ylabel("TDS (ppm)")
    axis.legend()

    def update(_):
        nonlocal last_request, requested_feed, sample_index
        now = time.monotonic()
        if now - last_request >= 3:
            connection.write(b"a\n" if requested_feed else b"b\n")
            requested_feed = not requested_feed
            last_request = now
        line = connection.readline()
        if line:
            try:
                reading = json.loads(line.decode("utf-8").strip())
            except (UnicodeDecodeError, json.JSONDecodeError):
                return feed_line, permeate_line
            times.append(sample_index)
            sample_index += 1
            feed_values.append(reading.get("feed_tds"))
            permeate_values.append(reading.get("permeate_tds"))
            feed_points = [(x, y) for x, y in zip(times, feed_values) if y is not None]
            permeate_points = [(x, y) for x, y in zip(times, permeate_values) if y is not None]
            feed_x, feed_y = zip(*feed_points) if feed_points else ([], [])
            permeate_x, permeate_y = zip(*permeate_points) if permeate_points else ([], [])
            feed_line.set_data(feed_x, feed_y)
            permeate_line.set_data(permeate_x, permeate_y)
            axis.relim()
            axis.autoscale_view()
        return feed_line, permeate_line

    animation = FuncAnimation(figure, update, interval=200, blit=False, cache_frame_data=False)
    try:
        plt.show()
    finally:
        animation.event_source.stop()
        connection.close()


if __name__ == "__main__":
    main()
