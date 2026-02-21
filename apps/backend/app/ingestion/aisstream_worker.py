import asyncio
import json
import websockets
import logging
from app.config import AISSTREAM_API_KEY
from app.ingestion.normalizer import normalize_position
from app.state import vessel_state, state_lock

logger = logging.getLogger("aisstream")

AISSTREAM_URL = "wss://stream.aisstream.io/v0/stream"

async def stream_ais():
    logger.info("Connecting to AISStream")

    async with websockets.connect(AISSTREAM_URL) as websocket:

        subscribe_message = {
            "APIKey": AISSTREAM_API_KEY,
            "BoundingBoxes": [[[1.0, 100.0], [7.0, 105.0]]],
        }

        await websocket.send(json.dumps(subscribe_message))
        logger.info("Subscription sent")

        while True:
            raw = await websocket.recv()
            message = json.loads(raw)
            
            vessel = normalize_position(message)
            if vessel:
                async with state_lock:
                    vessel_state[vessel["mmsi"]] = vessel


async def start_worker():
    while True:
        try:
            await stream_ais()
        except Exception:
            logger.exception("AISStream error, retrying in 5 seconds")
            await asyncio.sleep(5)