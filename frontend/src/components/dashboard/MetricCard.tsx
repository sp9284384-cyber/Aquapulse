import type { ReactNode } from "react";

export function MetricCard({ title, value, unit, icon, detail, tone = "teal" }: {
  title: string;
  value: string;
  unit?: string;
  icon: ReactNode;
  detail: string;
  tone?: "blue" | "teal" | "amber" | "green" | "red";
}) {
  const colors = {
    blue: "bg-sky-50 text-sky-700",
    teal: "bg-teal-50 text-teal-700",
    amber: "bg-amber-50 text-amber-700",
    green: "bg-emerald-50 text-emerald-700",
    red: "bg-red-50 text-red-700",
  };
  return (
    <article className="panel">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <span className={`rounded-xl p-2 ${colors[tone]}`}>{icon}</span>
      </div>
      <div className="mt-5 flex items-baseline gap-2">
        <span className="text-3xl font-semibold tracking-tight">{value}</span>
        {unit && <span className="text-sm text-slate-500">{unit}</span>}
      </div>
      <p className="mt-2 text-xs text-slate-500">{detail}</p>
    </article>
  );
}
