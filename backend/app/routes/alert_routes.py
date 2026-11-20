from fastapi import APIRouter

from app.database import connection as database


router = APIRouter(prefix="/alerts", tags=["alerts"])


@router.get("")
def alerts() -> list[dict[str, str]]:
    reading = database.get_latest_reading()
    if reading is None:
        return []
    if reading["salt_passage_fault"]:
        return [{
            "type": "salt_passage",
            "severity": "warning",
            "message": "Elevated salt passage detected; check the RO membrane.",
            "timestamp": reading["timestamp"],
        }]
    return []
