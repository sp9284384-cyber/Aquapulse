import type { ReactNode } from "react";

export function StatusBadge({ children, tone = "neutral" }: {
  children: ReactNode;
  tone?: "green" | "amber" | "red" | "neutral";
}) {
  const styles = {
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-800",
    red: "bg-red-50 text-red-700",
    neutral: "bg-slate-100 text-slate-600",
  };
  return <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${styles[tone]}`}>{children}</span>;
}
