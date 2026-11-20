def flow_rate_lpm(volume_liters, elapsed_seconds):
    if elapsed_seconds <= 0:
        raise ValueError("elapsed_seconds must be positive")
    return volume_liters * 60.0 / elapsed_seconds


def relative_resistance(flow_lpm, baseline_flow_lpm):
    if flow_lpm <= 0 or baseline_flow_lpm <= 0:
        raise ValueError("flow rates must be positive")
    return baseline_flow_lpm / flow_lpm


def estimate_liters_to_limit(cumulative_liters, flow_rates, limit_ratio=0.5):
    if len(cumulative_liters) != len(flow_rates) or len(flow_rates) < 3:
        return None
    baseline = flow_rates[0]
    target = baseline * limit_ratio
    x_mean = sum(cumulative_liters) / len(cumulative_liters)
    y_mean = sum(flow_rates) / len(flow_rates)
    denominator = sum((x - x_mean) ** 2 for x in cumulative_liters)
    if denominator <= 0:
        return None
    slope = sum(
        (x - x_mean) * (y - y_mean)
        for x, y in zip(cumulative_liters, flow_rates)
    ) / denominator
    if slope >= 0:
        return None
    intercept = y_mean - slope * x_mean
    return max(0.0, (target - intercept) / slope - cumulative_liters[-1])
