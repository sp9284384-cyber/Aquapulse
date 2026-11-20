import { Footer } from "../components/common/Footer";
import { UnavailableCard } from "../components/common/UnavailableCard";
import { SensorChart } from "../components/dashboard/SensorChart";
import { useSensorData } from "../hooks/useSensorData";
import { PageIntro } from "./WaterQuality";

export function Analytics() {
  const { history } = useSensorData();
  return (
    <div className="space-y-6">
      <PageIntro title="Analytics" subtitle="Explore recorded samples. Accuracy metrics require paired reference-meter measurements." />
      <div className="panel">
        <h2 className="section-title">Recorded sensor trends</h2>
        <p className="section-subtitle">TDS and temperature over time; demo samples are stored with a Demo source label.</p>
        <div className="mt-5"><SensorChart readings={history} showTemperature /></div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <UnavailableCard title="Measurement accuracy" description="Percentage error and mean absolute percentage error will appear after reference-meter data is entered. No accuracy result has been validated yet." />
        <UnavailableCard title="Clogging test analysis" description="Requires collected volume-versus-flow test data using a documented filter stand-in or real cartridge." />
      </div>
      <Footer />
    </div>
  );
}
