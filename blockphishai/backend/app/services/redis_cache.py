import redis.asyncio as redis
import json
import os
from typing import Optional, Any

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
redis_client = None

async def get_redis():
    global redis_client
    if redis_client is None:
        redis_client = redis.from_url(REDIS_URL, decode_responses=True)
    return redis_client

async def get_cached_result(key: str) -> Optional[Any]:
    try:
        r = await get_redis()
        data = await r.get(key)
        return json.loads(data) if data else None
    except Exception:
        return None

async def set_cached_result(key: str, value: Any, expire: int = 300):
    try:
        r = await get_redis()
        await r.set(key, json.dumps(value), ex=expire)
    except Exception:
        pass
