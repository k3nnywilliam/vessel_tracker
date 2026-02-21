import os
from dotenv import load_dotenv
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BASE_DIR / "keys" / ".env"

if ENV_PATH.exists():
    load_dotenv(dotenv_path=ENV_PATH)

AISSTREAM_API_KEY = os.getenv("AISSTREAM_API_KEY")
#REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
SERVICE_NAME = os.getenv("SERVICE_NAME", "fleet-backend")
ENVIRONMENT = os.getenv("ENVIRONMENT", "dev")

if not AISSTREAM_API_KEY:
    raise RuntimeError("AISSTREAM_API_KEY is not set")