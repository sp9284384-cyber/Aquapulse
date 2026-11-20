import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { Reading } from "../../types/sensor";

export function SensorChart({ readings, showTemperature = false }: {
  readings: Reading[];
  showTemperature?: boolean;
}) {
  const data = readings.map((reading) => ({
    time: new Date(reading.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    feed: reading.feed_tds,
    permeate: reading.permeate_tds,
    temperature: reading.temperature,
  }));
  if (data.length < 2) {
    return (
      <div className="grid h-64 place-items-center rounded-2xl bg-slate-50 text-center">
        <div><p className="text-sm font-medium text-slate-600">Waiting for trend data</p><p className="mt-1 text-xs text-slate-400">Add or collect readings to build a chart.</p></div>
      </div>
    );
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
          <CartesianGrid stroke="#e8eeea" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} />
          <YAxis yAxisId="tds" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} />
          {showTemperature && <YAxis yAxisId="temperature" orientation="right" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} />}
          <Tooltip />
          <Line yAxisId="tds" type="monotone" dataKey="feed" name="Feed TDS (ppm)" stroke="#0f766e" strokeWidth={2.5} dot={false} connectNulls />
          <Line yAxisId="tds" type="monotone" dataKey="permeate" name="Permeate TDS (ppm)" stroke="#38bdf8" strokeWidth={2.5} dot={false} connectNulls />
          {showTemperature && <Line yAxisId="temperature" type="monotone" dataKey="temperature" name="Temperature (°C)" stroke="#f59e0b" strokeWidth={2} dot={false} connectNulls />}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
