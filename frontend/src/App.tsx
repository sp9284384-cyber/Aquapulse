import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Navbar } from "./components/common/Navbar";
import { SensorProvider } from "./context/SensorContext";
import { Analytics } from "./pages/Analytics";
import { Dashboard } from "./pages/Dashboard";
import { FilterMonitoring } from "./pages/FilterMonitoring";
import { Settings } from "./pages/Settings";
import { WaterQuality } from "./pages/WaterQuality";
import { useSensorData } from "./hooks/useSensorData";
import { AlertTriangle } from "lucide-react";

export default function App() {
  return (
    <BrowserRouter>
      <SensorProvider>
        <div className="min-h-screen bg-[#f5f8f6] text-slate-900">
          <Navbar />
          <main className="mx-auto max-w-7xl space-y-6 px-5 py-7 lg:px-8">
            <ApplicationRoutes />
          </main>
        </div>
      </SensorProvider>
    </BrowserRouter>
  );
}

function ApplicationRoutes() {
  const { error } = useSensorData();
  return (
    <>
      {error && <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert"><AlertTriangle className="mr-2 inline" size={17} />{error}</div>}
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/water-quality" element={<WaterQuality />} />
        <Route path="/filter-monitoring" element={<FilterMonitoring />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
