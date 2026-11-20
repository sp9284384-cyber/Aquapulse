import { useContext } from "react";
import { SensorContext } from "../context/SensorContext";

export function useSensorData() {
  const context = useContext(SensorContext);
  if (!context) {
    throw new Error("useSensorData must be used within a SensorProvider");
  }
  return context;
}
