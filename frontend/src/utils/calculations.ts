import type { Reading } from "../types/sensor";

export const getSaltPassagePercent = (reading: Reading | null) =>
  reading?.salt_passage == null ? null : reading.salt_passage * 100;

export const hasFlowMeasurements = (readings: Reading[]) =>
  readings.some((reading) => reading.flow_lpm != null);
