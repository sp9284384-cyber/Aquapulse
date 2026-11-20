import { Waves } from "lucide-react";
import { Footer } from "../components/common/Footer";
import { UnavailableCard } from "../components/common/UnavailableCard";
import { SensorChart } from "../components/dashboard/SensorChart";
import { TemperatureCard } from "../components/dashboard/TemperatureCard";
import { TDSCard } from "../components/dashboard/TDSCard";
import { MetricCard } from "../components/dashboard/MetricCard";
import { useSensorData } from "../hooks/useSensorData";
import { formatTimestamp } from "../utils/formatters";

export function WaterQuality() {
  const { latest, history } = useSensorData();
  return (
    <div className="space-y-6">
      <PageIntro title="Water quality" subtitle="Available TDS and temperature readings; unintegrated sensors remain explicitly pending." />
      {latest?.data_source === "demo" && <DemoNotice />}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <TDSCard reading={latest} />
        <TemperatureCard value={latest?.temperature} />
        <MetricCard title="Turbidity" value="Pending" icon={<Waves size={19} />} detail="No turbidity sensor connected" tone="blue" />
      </section>
      <div className="panel">
        <h2 className="section-title">Sensor history</h2>
        <p className="section-subtitle">TDS (left axis) and temperature (right axis)</p>
        <div className="mt-5"><SensorChart readings={history} showTemperature /></div>
      </div>
      <UnavailableCard title="Reference meter comparison" description="Accuracy and percentage error are not available until reference measurements are recorded and matched to sensor samples." />
      <div className="panel overflow-x-auto">
        <h2 className="section-title">Recent readings</h2>
        <table className="mt-4 w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>{["Timestamp", "Source", "Feed TDS", "Permeate TDS", "Temperature"].map((item) => <th className="px-3 py-3 font-medium" key={item}>{item}</th>)}</tr>
          </thead>
          <tbody>{[...history].reverse().slice(0, 10).map((reading) => (
            <tr key={reading.id} className="border-b border-slate-100 last:border-0">
              <td className="px-3 py-3">{formatTimestamp(reading.timestamp)}</td>
              <td className="px-3 py-3">{reading.data_source === "demo" ? "Demo" : "Device"}</td>
              <td className="px-3 py-3">{reading.feed_tds == null ? "—" : `${reading.feed_tds} ppm`}</td>
              <td className="px-3 py-3">{reading.permeate_tds == null ? "—" : `${reading.permeate_tds} ppm`}</td>
              <td className="px-3 py-3">{reading.temperature == null ? "—" : `${reading.temperature} °C`}</td>
            </tr>
          ))}</tbody>
        </table>
        {history.length === 0 && <p className="py-6 text-sm text-slate-500">No readings collected yet.</p>}
      </div>
      <Footer />
    </div>
  );
}

export function PageIntro({ title, subtitle }: { title: string; subtitle: string }) {
  return <div><h1 className="text-2xl font-semibold tracking-tight">{title}</h1><p className="mt-1 text-sm text-slate-500">{subtitle}</p></div>;
}

export function DemoNotice() {
  return <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">The latest reading is simulated demo data, not a sensor measurement.</div>;
}
