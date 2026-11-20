import { Thermometer } from "lucide-react";
import { MetricCard } from "./MetricCard";
import { formatNumber } from "../../utils/formatters";

export function TemperatureCard({ value }: { value: number | null | undefined }) {
  return <MetricCard title="Water temperature" value={formatNumber(value, 1)} unit="°C" icon={<Thermometer size={19} />} detail="Latest DS18B20 reading" tone="amber" />;
}
