from fastapi import APIRouter, HTTPException, Query

from app.database import connection as database
from app.schemas.sensor_schema import SensorReading, SensorReadingCreate
from app.services.sensor_service import save_reading


router = APIRouter(prefix="/sensors", tags=["sensors"])


@router.post("/readings", response_model=SensorReading, status_code=201)
def create_reading(reading: SensorReadingCreate) -> dict:
    return save_reading(reading)


@router.get("/latest", response_model=SensorReading)
def latest_reading() -> dict:
    reading = database.get_latest_reading()
    if reading is None:
        raise HTTPException(status_code=404, detail="No sensor readings have been recorded")
    return reading


@router.get("/history", response_model=list[SensorReading])
def reading_history(limit: int = Query(default=100, ge=1, le=500)) -> list[dict]:
    return database.get_reading_history(limit)
