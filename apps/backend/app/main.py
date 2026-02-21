from fastapi import FastAPI
import asyncio
import logging
from app.api.websocket import router as ws_router
from app.ingestion.aisstream_worker import start_worker
from app.core.logging_config import setup_logging
from app.config import LOG_LEVEL

setup_logging(LOG_LEVEL)
logger = logging.getLogger("app")

app = FastAPI()
app.include_router(ws_router)

@app.on_event("startup")
async def startup_event():
    logger.info("Starting AIS ingestion worker")
    asyncio.create_task(start_worker())