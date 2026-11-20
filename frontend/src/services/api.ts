import axios from "axios";
import type { Alert, DeviceStatus, FilterStatus, Reading } from "../types/sensor";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api/v1",
  timeout: 5000,
});

export const getLatest = async (): Promise<Reading | null> => {
  try {
    const response = await api.get<Reading>("/sensors/latest");
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
};

export const getHistory = async () => (await api.get<Reading[]>("/sensors/history")).data;
export const getFilterStatus = async () => (await api.get<FilterStatus>("/filters/status")).data;
export const getAlerts = async () => (await api.get<Alert[]>("/alerts")).data;
export const getDeviceStatus = async () => (await api.get<DeviceStatus>("/device/status")).data;

export const sendCommand = async (command: "a" | "b" | "f") =>
  (await api.post<{ status: string }>("/device/command", { command })).data;

export const postDemoReading = async (faultInjected: boolean) =>
  (await api.post<Reading>("/sensors/readings", {
    feed_tds: 320,
    permeate_tds: faultInjected ? 64 : 28,
    temperature: 25.8,
    fault_injected: faultInjected,
    data_source: "demo",
  })).data;
