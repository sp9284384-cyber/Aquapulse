export const formatNumber = (value: number | null | undefined, digits = 0) =>
  value == null || !Number.isFinite(value) ? "—" : value.toFixed(digits);

export const formatTimestamp = (value: string | null | undefined) =>
  value ? new Date(value).toLocaleString() : "No readings yet";
