import asyncio

# Shared vessel state (in-memory)
vessel_state: dict[int, dict] = {}

# Lock to avoid race conditions
state_lock = asyncio.Lock()