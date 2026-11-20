import { Droplets, Waves } from "lucide-react";
import { MetricCard } from "./MetricCard";
import { formatNumber } from "../../utils/formatters";
import type { Reading } from "../../types/sensor";

export function TDSCard({ reading, side = "both" }: { reading: Reading | null; side?: "both" | "feed" | "permeate" }) {
  return (
    <>
      {side !== "permeate" && <MetricCard title="Feed water TDS" value={formatNumber(reading?.feed_tds)} unit="ppm" icon={<Waves size={19} />} detail="Inlet water dissolved solids" tone="blue" />}
      {side !== "feed" && <MetricCard title="Permeate TDS" value={formatNumber(reading?.permeate_tds)} unit="ppm" icon={<Droplets size={19} />} detail="Filtered water dissolved solids" tone="teal" />}
    </>
  );
}
