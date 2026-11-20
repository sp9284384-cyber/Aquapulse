import { AlertTriangle } from "lucide-react";
import type { Alert } from "../../types/sensor";
import { formatTimestamp } from "../../utils/formatters";

export function FaultAlert({ alert }: { alert: Alert }) {
  return (
    <div className="mb-2 flex gap-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
      <AlertTriangle className="mt-0.5 shrink-0" size={17} />
      <div><p>{alert.message}</p><p className="mt-1 text-xs text-amber-700">{formatTimestamp(alert.timestamp)}</p></div>
    </div>
  );
}
