import { Activity } from "lucide-react";
import { MetricCard } from "./MetricCard";
import { getSaltPassagePercent } from "../../utils/calculations";
import { formatNumber } from "../../utils/formatters";
import type { Reading } from "../../types/sensor";

export function SaltPassageCard({ reading }: { reading: Reading | null }) {
  const percent = getSaltPassagePercent(reading);
  return (
    <MetricCard
      title="Salt passage"
      value={percent == null ? "—" : `${formatNumber(percent, 1)}%`}
      icon={<Activity size={19} />}
      detail={reading?.salt_passage_fault ? "Deviation detected" : "Permeate / feed TDS"}
      tone={reading?.salt_passage_fault ? "red" : "green"}
    />
  );
}
