"""In-memory sliding-window rate limiter.

State lives in the process, which is adequate for a single-instance deployment. If the API is
ever scaled horizontally, replace the store with a shared one (e.g. Redis) behind the same
dependency interface.
"""

import threading
import time
from collections import deque
from collections.abc import Callable

from fastapi import Request

from app.core.errors import RateLimitedError

_MAX_TRACKED_KEYS = 10_000


class SlidingWindowLimiter:
    """Thread-safe sliding-window counter keyed by an arbitrary string."""

    def __init__(self, clock: Callable[[], float] = time.monotonic) -> None:
        self._hits: dict[str, deque[float]] = {}
        self._lock = threading.Lock()
        self._clock = clock

    def check(self, key: str, limit: int, window_seconds: int) -> int:
        """Record a hit. Returns 0 if allowed, otherwise the seconds until retry is possible."""
        now = self._clock()
        cutoff = now - window_seconds
        with self._lock:
            if len(self._hits) > _MAX_TRACKED_KEYS:
                self._evict_expired(cutoff)
            hits = self._hits.setdefault(key, deque())
            while hits and hits[0] <= cutoff:
                hits.popleft()
            if len(hits) >= limit:
                return max(1, int(hits[0] + window_seconds - now) + 1)
            hits.append(now)
            return 0

    def reset(self) -> None:
        """Forget all recorded hits (used by tests)."""
        with self._lock:
            self._hits.clear()

    def _evict_expired(self, cutoff: float) -> None:
        for key in [k for k, v in self._hits.items() if not v or v[-1] <= cutoff]:
            del self._hits[key]


limiter = SlidingWindowLimiter()


def client_ip(request: Request) -> str:
    """Client address as resolved by uvicorn (honours proxy headers when configured)."""
    return request.client.host if request.client else "unknown"


def rate_limit(
    bucket: str, limit_getter: Callable[[], tuple[int, int]]
) -> Callable[[Request], None]:
    """Build a FastAPI dependency enforcing ``limit_getter() -> (limit, window_seconds)`` per IP."""

    def dependency(request: Request) -> None:
        limit, window = limit_getter()
        retry_after = limiter.check(f"{bucket}:{client_ip(request)}", limit, window)
        if retry_after:
            raise RateLimitedError(retry_after)

    return dependency
