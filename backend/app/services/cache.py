import json
from collections.abc import Callable
from typing import TypeVar

from redis import Redis

from app.core.config import settings

T = TypeVar("T")


class CacheService:
    def __init__(self) -> None:
        self.client = Redis.from_url(settings.redis_url, decode_responses=True)

    def get_or_set(self, key: str, factory: Callable[[], T], ttl: int | None = None) -> T:
        cached = self.client.get(key)
        if cached:
            return json.loads(cached)
        value = factory()
        self.client.setex(key, ttl or settings.cache_ttl_seconds, json.dumps(value))
        return value

