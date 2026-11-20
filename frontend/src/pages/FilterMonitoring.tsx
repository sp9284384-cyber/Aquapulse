import { Gauge } from "lucide-react";
import { Footer } from "../components/common/Footer";
import { UnavailableCard } from "../components/common/UnavailableCard";
import { FilterHealthCard } from "../components/dashboard/FilterHealthCard";
import { useSensorData } from "../hooks/useSensorData";
import { PageIntro } from "./WaterQuality";

export function FilterMonitoring() {
  const { filter, latest } = useSensorData();
  return (
    <div className="space-y-6">
      <PageIntro title="Filter monitoring" subtitle="Prototype estimates are advisory and are not validated cartridge-life predictions." />
      {latest?.data_source === "demo" && <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">The latest sensor record is simulated; do not treat it as filter-test evidence.</div>}
      <section className="grid gap-6 lg:grid-cols-2">
        <FilterHealthCard filter={filter} />
        <div className="panel">
          <h2 className="section-title">Measurement coverage</h2>
          <div className="mt-4 space-y-3">
            <Coverage label="Flow rate" icon={<Gauge size={17} />} present={latest?.flow_lpm != null} detail="A flow sensor is required for measured throughput and clogging trends." />
            <Coverage label="Pressure across filter stages" icon={<Gauge size={17} />} present={latest?.inlet_pressure != null && latest?.outlet_pressure != null} detail="Pressure sensors are not connected in this prototype." />
          </div>
        </div>
      </section>
      <UnavailableCard title="Validated cartridge-life model" description="Pending real cartridge testing and comparison against measured flow, pressure, and manufacturer service limits. This prototype does not claim prediction accuracy." />
      <Footer />
    </div>
  );
}

function Coverage({ label, icon, present, detail }: {
  label: string; icon: React.ReactNode; present: boolean; detail: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
      <span className="text-slate-500">{icon}</span>
      <div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><p className="text-sm font-medium">{label}</p><span className={`text-xs ${present ? "text-emerald-700" : "text-slate-500"}`}>{present ? "Available" : "Pending"}</span></div><p className="mt-1 text-xs leading-5 text-slate-500">{detail}</p></div>
    </div>
  );
}
