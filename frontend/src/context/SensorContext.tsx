import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { getAlerts, getDeviceStatus, getFilterStatus, getHistory, getLatest, postDemoReading, sendCommand } from "../services/api";
import type { Alert, DeviceStatus, FilterStatus, Reading } from "../types/sensor";

interface SensorContextValue {
  latest: Reading | null;
  history: Reading[];
  filter: FilterStatus | null;
  alerts: Alert[];
  deviceStatus: DeviceStatus | null;
  error: string;
  busy: boolean;
  updatedAt: Date | null;
  refresh: () => Promise<void>;
  addDemoReading: (faultInjected: boolean) => Promise<boolean>;
  sendDeviceCommand: (command: "a" | "b" | "f") => Promise<boolean>;
}

export const SensorContext = createContext<SensorContextValue | null>(null);

export function SensorProvider({ children }: { children: React.ReactNode }) {
  const [latest, setLatest] = useState<Reading | null>(null);
  const [history, setHistory] = useState<Reading[]>([]);
  const [filter, setFilter] = useState<FilterStatus | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const isRefreshingRef = useRef(false);

  const refresh = useCallback(async () => {
    if (isRefreshingRef.current) return;
    isRefreshingRef.current = true;
    try {
      const [current, rows, filterStatus, currentAlerts, connection] = await Promise.all([
        getLatest(),
        getHistory(),
        getFilterStatus(),
        getAlerts(),
        getDeviceStatus(),
      ]);
      setLatest(current);
      setHistory(rows);
      setFilter(filterStatus);
      setAlerts(currentAlerts);
      setDeviceStatus(connection);
      setError("");
      setUpdatedAt(new Date());
    } catch (requestError) {
      const detail = axios.isAxiosError(requestError)
        ? requestError.response?.data?.detail ?? requestError.message
        : "Unexpected dashboard error";
      setError(`Backend unavailable: ${String(detail)}. Start the API and try again.`);
    } finally {
      isRefreshingRef.current = false;
    }
  }, []);

  useEffect(() => {
    void refresh();
    // 1200ms interval for near real-time live telemetry
    const timer = window.setInterval(() => void refresh(), 1200);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const performAction = useCallback(async (action: () => Promise<unknown>): Promise<boolean> => {
    setBusy(true);
    setError("");
    try {
      await action();
      await refresh();
      return true;
    } catch (requestError) {
      const detail = axios.isAxiosError(requestError)
        ? requestError.response?.data?.detail ?? requestError.message
        : "Unexpected device error";
      setError(String(detail));
      return false;
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  const addDemoReading = useCallback(
    (faultInjected: boolean) => performAction(() => postDemoReading(faultInjected)),
    [performAction],
  );

  const sendDeviceCommand = useCallback(
    (command: "a" | "b" | "f") =>
      performAction(async () => {
        await sendCommand(command);
        // Wait 850ms for the physical ESP32 to finish DS18B20 750ms conversion + TDS reading
        await new Promise((resolve) => setTimeout(resolve, 850));
      }),
    [performAction],
  );

  const value = useMemo(() => ({
    latest, history, filter, alerts, deviceStatus, error, busy, updatedAt,
    refresh, addDemoReading, sendDeviceCommand,
  }), [latest, history, filter, alerts, deviceStatus, error, busy, updatedAt, refresh, addDemoReading, sendDeviceCommand]);

  return <SensorContext.Provider value={value}>{children}</SensorContext.Provider>;
}
