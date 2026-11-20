import { AlertTriangle, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { AlertPanel } from "../components/alerts/AlertPanel";
import { Footer } from "../components/common/Footer";
import { FilterHealthCard } from "../components/dashboard/FilterHealthCard";
import { SaltPassageCard } from "../components/dashboard/SaltPassageCard";
import { SensorChart } from "../components/dashboard/SensorChart";
import { TemperatureCard } from "../components/dashboard/TemperatureCard";
import { TDSCard } from "../components/dashboard/TDSCard";
import { useSensorData } from "../hooks/useSensorData";

export function Dashboard() {
  const { latest, history, filter, alerts, deviceStatus, busy, addDemoReading, sendDeviceCommand } = useSensorData();
  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-5 rounded-3xl bg-emerald-950 p-6 text-white md:flex-row md:items-center md:p-8">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-emerald-100">
            <span className={`h-2 w-2 rounded-full ${latest?.data_source === "device" ? "bg-emerald-300" : "bg-amber-300"}`} />
            {latest?.data_source === "device" ? "Device connected" : latest ? "Demo reading" : "No device readings"}
          </div>
          <h2 className="max-w-xl text-2xl font-semibold tracking-tight md:text-3xl">Water insights, based on your purifier.</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-100/75">
            Track available sensor readings. Recommendations are advisory and never control purifier operation.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="action-button" disabled={busy} onClick={() => void addDemoReading(false)}>Add demo reading</button>
          <button className="action-button action-button-muted" disabled={busy} onClick={() => void addDemoReading(true)}>Simulate salt fault</button>
        </div>
      </section>

      {latest?.data_source === "demo" && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Demo data — these values are simulated and are not sensor measurements.
          {latest.fault_injected && " Fault injection is enabled."}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TDSCard reading={latest} />
        <TemperatureCard value={latest?.temperature} />
        <SaltPassageCard reading={latest} />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
        <div className="panel">
          <div className="mb-5">
            <h3 className="section-title">Water quality trend</h3>
            <p className="section-subtitle">Feed/permeate TDS (ppm); temperature is available on the Water quality page.</p>
          </div>
          <SensorChart readings={history} />
          <div className="mt-4 flex gap-5 text-xs text-slate-500">
            <span className="flex items-center gap-2"><i className="legend-dot bg-teal-700" /> Feed</span>
            <span className="flex items-center gap-2"><i className="legend-dot bg-sky-400" /> Permeate</span>
          </div>
        </div>
        <FilterHealthCard filter={filter} />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <AlertPanel alerts={alerts} />
        <div className="panel">
          <div className="mb-4"><h3 className="section-title">Device commands</h3><p className="section-subtitle">Read-only sensor requests and monitor test flag</p></div>
          <div className="mb-3 text-xs text-slate-500">
            {deviceStatus?.connected
              ? `Serial connected${deviceStatus.port ? ` on ${deviceStatus.port}` : ""} · ${latest?.data_source === "device" ? "telemetry received" : "waiting for device telemetry"}`
              : "Serial not connected"}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <CommandButton label="Read feed" command="a" icon={<ArrowUpRight size={16} />} busy={busy} send={sendDeviceCommand} />
            <CommandButton label="Read permeate" command="b" icon={<ArrowDownRight size={16} />} busy={busy} send={sendDeviceCommand} />
            <CommandButton label="Toggle fault" command="f" icon={<AlertTriangle size={16} />} busy={busy} send={sendDeviceCommand} />
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">Commands do not control the purifier pump or water flow.</p>
        </div>
      </section>
      <Footer />
    </div>
  );
}

function CommandButton({ label, command, icon, busy, send }: {
  label: string;
  command: "a" | "b" | "f";
  icon: React.ReactNode;
  busy: boolean;
  send: (command: "a" | "b" | "f") => Promise<boolean>;
}) {
  return <button className="command-button" disabled={busy} onClick={() => void send(command)}>{icon}<span>{label}</span></button>;
}
