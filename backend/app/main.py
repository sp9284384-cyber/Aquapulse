from dotenv import load_dotenv
load_dotenv()

import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.connection import initialize_database
from app.routes import alert_routes, device_routes, filter_routes, sensor_routes
from app.services.device_connection import serial_service


logging.basicConfig(level=os.getenv("AQUAPULSE_LOG_LEVEL", "INFO"))
@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    serial_service.start()
    try:
        yield
    finally:
        serial_service.stop()


app = FastAPI(title="AquaPulse API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv(
        "AQUAPULSE_CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(","),
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
app.include_router(sensor_routes.router, prefix="/api/v1")
app.include_router(filter_routes.router, prefix="/api/v1")
app.include_router(alert_routes.router, prefix="/api/v1")
app.include_router(device_routes.router, prefix="/api/v1")


@app.get("/")
def root() -> dict[str, str]:
    return {
        "status": "ok",
        "docs": "/docs",
        "health": "/api/v1/health",
    }


@app.get("/api/v1/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
