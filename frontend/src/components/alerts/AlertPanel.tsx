import { AlertTriangle } from "lucide-react";
import type { Alert } from "../../types/sensor";
import { FaultAlert } from "./FaultAlert";

export function AlertPanel({ alerts }: { alerts: Alert[] }) {
  return (
    <section className="panel">
      <div className="mb-4 flex items-center justify-between">
        <div><h3 className="section-title">Alerts</h3><p className="section-subtitle">Faults from recent readings</p></div>
        <AlertTriangle className="text-amber-500" size={19} />
      </div>
      {alerts.length ? alerts.map((alert) => <FaultAlert key={`${alert.type}-${alert.timestamp}`} alert={alert} />) : (
        <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No active alerts.</p>
      )}
    </section>
  );
}
