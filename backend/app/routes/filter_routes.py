import os

from fastapi import APIRouter

from app.database import connection as database
from app.schemas.sensor_schema import FilterStatus
from app.services.prediction_service import build_filter_status


router = APIRouter(prefix="/filters", tags=["filters"])


@router.get("/status", response_model=FilterStatus)
def filter_status() -> dict:
    return build_filter_status(
        database.get_all_readings(),
        max_liters=float(os.getenv("AQUAPULSE_FILTER_MAX_LITERS", "5000")),
        max_days=int(os.getenv("AQUAPULSE_FILTER_MAX_DAYS", "180")),
        daily_usage_liters=float(os.getenv("AQUAPULSE_DAILY_USAGE_LITERS", "20")),
    )
