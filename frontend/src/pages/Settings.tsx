import { useState } from "react";
import { Footer } from "../components/common/Footer";
import { StatusBadge } from "../components/common/StatusBadge";
import { useSensorData } from "../hooks/useSensorData";
import { PageIntro } from "./WaterQuality";

export function Settings() {
  const { latest, deviceStatus, busy, sendDeviceCommand } = useSensorData();
  const [commandResult, setCommandResult] = useState("");
  const deviceConnected = deviceStatus?.connected ?? false;
  const send = async (command: "a" | "b" | "f") => {
    setCommandResult("");
    const sent = await sendDeviceCommand(command);
    if (sent) {
      setCommandResult(`Command '${command}' sent. A sensor reading will appear after the device responds.`);
    }
    return sent;
  };
  return (
    <div className="space-y-6">
      <PageIntro title="Settings & device" subtitle="Connection details and hardware capabilities for this prototype." />
      <section className="panel">
        <h2 className="section-title">ESP32 connection</h2>
        <p className="section-subtitle">USB serial commands use newline-delimited JSON telemetry.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <StatusBadge tone={deviceConnected ? "green" : "amber"}>
            {deviceConnected ? `Serial connected${deviceStatus?.port ? ` (${deviceStatus.port})` : ""}` : deviceStatus?.configured ? "Serial connection unavailable" : "Serial not configured"}
          </StatusBadge>
          <StatusBadge tone={latest?.data_source === "device" ? "green" : "neutral"}>
            {latest?.data_source === "device" ? "Device telemetry received" : "No device telemetry yet"}
          </StatusBadge>
          {!deviceConnected && <span className="text-xs text-slate-500">Configure AQUAPULSE_SERIAL_PORT on the backend.</span>}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <CommandButton label="Read feed (a)" command="a" busy={busy} send={send} />
          <CommandButton label="Read permeate (b)" command="b" busy={busy} send={send} />
          <CommandButton label="Toggle test fault (f)" command="f" busy={busy} send={send} />
        </div>
        {commandResult && <p className="mt-3 text-sm text-emerald-700" role="status">{commandResult}</p>}
        <p className="mt-4 text-xs leading-5 text-slate-500">The fault command changes only the monitoring indicator state. It never controls the purifier pump or water path.</p>
      </section>
      <section className="panel">
        <h2 className="section-title">Configuration</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <Setting label="API base URL" value={import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api/v1"} />
          <Setting label="TDS calibration" value="Default scale 1.0; requires reference-meter calibration" />
          <Setting label="Filter interval" value="Configured on backend; must not exceed manufacturer guidance" />
          <Setting label="Pressure / flow / turbidity" value="Not connected — pending integration" />
        </dl>
      </section>
      <Footer />
    </div>
  );
}

function Setting({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-slate-50 p-4"><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div>;
}

function CommandButton({ label, command, busy, send }: {
  label: string; command: "a" | "b" | "f"; busy: boolean; send: (command: "a" | "b" | "f") => Promise<boolean>;
}) {
  return <button className="command-button" disabled={busy} onClick={() => void send(command)}>{label}</button>;
}
