"""Domain exceptions and the API error response shape (see docs/API_CONTRACT.md)."""

from typing import Any


class APIError(Exception):
    """Base class for errors rendered as ``{"error": {"code", "message", "fields"?}}``."""

    status_code = 500
    code = "server_error"

    def __init__(self, message: str, *, fields: dict[str, str] | None = None) -> None:
        super().__init__(message)
        self.message = message
        self.fields = fields
        self.headers: dict[str, str] = {}

    def body(self) -> dict[str, Any]:
        error: dict[str, Any] = {"code": self.code, "message": self.message}
        if self.fields:
            error["fields"] = self.fields
        return {"error": error}


class UnauthorizedError(APIError):
    status_code = 401
    code = "unauthorized"

    def __init__(self, message: str = "Authentication required.") -> None:
        super().__init__(message)
        self.headers = {"WWW-Authenticate": "Bearer"}


class ForbiddenError(APIError):
    status_code = 403
    code = "forbidden"

    def __init__(self, message: str = "You do not have permission to do this.") -> None:
        super().__init__(message)


class NotFoundError(APIError):
    status_code = 404
    code = "not_found"

    def __init__(self, message: str = "Resource not found.") -> None:
        super().__init__(message)


class ConflictError(APIError):
    status_code = 409
    code = "conflict"


class ValidationFailedError(APIError):
    status_code = 422
    code = "validation_error"


class RateLimitedError(APIError):
    status_code = 429
    code = "rate_limited"

    def __init__(self, retry_after: int) -> None:
        super().__init__("Too many requests. Please try again later.")
        self.headers = {"Retry-After": str(retry_after)}
