from fastapi import APIRouter, WebSocket
import asyncio
import logging
from app.state import vessel_state, state_lock

router = APIRouter()
logger = logging.getLogger("websocket")

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    logger.info("Frontend connected")

    try:
        while True:
            async with state_lock:
                vessels = list(vessel_state.values())

            await websocket.send_json(vessels)
            await asyncio.sleep(2)

    except Exception:
        logger.info("Frontend disconnected")