export interface Reading {
  id: number;
  timestamp: string;
  feed_tds: number | null;
  permeate_tds: number | null;
  temperature: number | null;
  flow_lpm: number | null;
  inlet_pressure: number | null;
  outlet_pressure: number | null;
  fault_injected: boolean;
  data_source: "device" | "demo";
  salt_passage: number | null;
  salt_passage_fault: boolean;
}

export interface FilterStatus {
  status: "ok" | "soon" | "replace" | "attention";
  remaining_liters: number | null;
  remaining_days: number | null;
  max_interval_days: number;
  estimated_clogging_liters: number | null;
  salt_passage_fault: boolean;
  message: string;
}

export interface Alert {
  type: string;
  severity: string;
  message: string;
  timestamp: string;
}

export interface DeviceStatus {
  configured: boolean;
  connected: boolean;
  port: string | null;
}

export type SensorAvailability = "available" | "pending";
