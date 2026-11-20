from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class SensorReadingCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    feed_tds: float | None = Field(default=None, ge=0, le=10000)
    permeate_tds: float | None = Field(default=None, ge=0, le=10000)
    temperature: float | None = Field(default=None, ge=-10, le=100)
    flow_lpm: float | None = Field(default=None, ge=0, le=100)
    inlet_pressure: float | None = Field(default=None, ge=0, le=2000)
    outlet_pressure: float | None = Field(default=None, ge=0, le=2000)
    fault_injected: bool = False
    data_source: Literal["device", "demo"] = "device"


class SensorReading(SensorReadingCreate):
    id: int
    salt_passage: float | None
    salt_passage_fault: bool


class FilterStatus(BaseModel):
    status: str
    remaining_liters: float | None
    remaining_days: float | None
    max_interval_days: int
    estimated_clogging_liters: float | None
    salt_passage_fault: bool
    message: str
