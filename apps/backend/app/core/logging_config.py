import logging
import sys
from pythonjsonlogger import jsonlogger

def setup_logging(level: str = "INFO") -> None:
    logger = logging.getLogger()
    logger.setLevel(level)

    handler = logging.StreamHandler(sys.stdout)

    formatter = jsonlogger.JsonFormatter(
        fmt="%(asctime)s %(levelname)s %(name)s %(message)s",
        rename_fields={
            "asctime": "timestamp",
            "levelname": "level",
            "name": "logger",
        },
    )

    handler.setFormatter(formatter)

    logger.handlers = [handler]

    # Optional: suppress noisy libraries
    logging.getLogger("uvicorn.access").setLevel(logging.WARNING)