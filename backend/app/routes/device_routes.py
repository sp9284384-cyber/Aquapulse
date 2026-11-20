from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.device_connection import serial_service
from app.services.esp32_service import SUPPORTED_COMMANDS


router = APIRouter(prefix="/device", tags=["device"])


class DeviceCommand(BaseModel):
    command: str = Field(pattern="^[abf]$")


@router.post("/command")
def send_device_command(payload: DeviceCommand) -> dict[str, str]:
    if payload.command not in SUPPORTED_COMMANDS:
        raise HTTPException(status_code=422, detail="Unsupported device command")
    try:
        serial_service.send_command(payload.command)
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    return {"status": "sent", "command": payload.command}


@router.get("/status")
def device_status() -> dict[str, bool | str | None]:
    return {
        "configured": serial_service.configured,
        "connected": serial_service.connected,
        "port": serial_service.port_name,
    }
