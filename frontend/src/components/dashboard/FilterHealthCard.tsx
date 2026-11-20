import { Gauge } from "lucide-react";
import type { FilterStatus } from "../../types/sensor";
import { formatNumber } from "../../utils/formatters";

export function FilterHealthCard({ filter }: { filter: FilterStatus | null }) {
  const tone = filter?.status === "attention" || filter?.status === "replace"
    ? "red"
    : filter?.status === "soon" ? "amber" : "green";
  const classes = {
    red: "border-t-red-500 bg-red-500",
    amber: "border-t-amber-400 bg-amber-400",
    green: "border-t-emerald-600 bg-emerald-600",
  }[tone];
  return (
    <section className={`panel border-t-4 ${classes.split(" ")[0]}`}>
      <div className="flex items-start justify-between">
        <div><h3 className="section-title">Filter life estimate</h3><p className="section-subtitle">Unvalidated prototype estimate</p></div>
        <div className="rounded-xl bg-emerald-50 p-2 text-emerald-700"><Gauge size={19} /></div>
      </div>
      <div className="my-7">
        <p className="text-4xl font-semibold tracking-tight">
          {formatNumber(filter?.remaining_days)}
          <span className="ml-2 text-base font-normal text-slate-500">days approx.</span>
        </p>
        <p className="mt-2 text-sm text-slate-500">
          {filter?.remaining_liters == null ? "—" : `${formatNumber(filter.remaining_liters)} L`} estimated remaining
        </p>
      </div>
      <div className="rounded-2xl bg-slate-50 p-4">
        <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
          <span>Configured maximum interval</span><span>{filter?.max_interval_days ?? "—"} days</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
          <div
            className={`h-full rounded-full ${classes.split(" ")[1]}`}
            style={{ width: `${Math.min(100, Math.max(4, ((filter?.remaining_days ?? 0) / (filter?.max_interval_days || 180)) * 100))}%` }}
          />
        </div>
        <p className="mt-3 text-sm leading-5 text-slate-600">{filter?.message ?? "Waiting for filter status."}</p>
      </div>
      <p className="mt-4 text-xs leading-5 text-amber-800">
        Not validated against cartridge testing. Follow the manufacturer’s replacement interval.
      </p>
      {filter?.estimated_clogging_liters != null && (
        <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <Gauge size={15} /> Flow-based trend: ~{formatNumber(filter.estimated_clogging_liters)} L
        </p>
      )}
    </section>
  );
}
