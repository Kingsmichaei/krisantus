"""Shared FastAPI dependencies: database session, authentication and role checks."""

import uuid
from typing import Annotated

import jwt
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.errors import ForbiddenError, UnauthorizedError
from app.core.security import decode_access_token
from app.db.session import get_db
from app.models import AdminUser
from app.models.enums import AdminRole

DbSession = Annotated[Session, Depends(get_db)]
AppSettings = Annotated[Settings, Depends(get_settings)]
_bearer = HTTPBearer(auto_error=False)


def get_current_admin(
    db: DbSession,
    settings: AppSettings,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
) -> AdminUser:
    """Resolve the bearer token to an active administrator (re-checked against the database)."""
    if credentials is None:
        raise UnauthorizedError()
    try:
        claims = decode_access_token(settings, credentials.credentials)
        user_id = uuid.UUID(claims["sub"])
    except (jwt.PyJWTError, ValueError, KeyError):
        raise UnauthorizedError("Your session has expired. Please sign in again.") from None
    user = db.get(AdminUser, user_id)
    if user is None or not user.is_active:
        raise UnauthorizedError("Your session has expired. Please sign in again.")
    return user


CurrentAdmin = Annotated[AdminUser, Depends(get_current_admin)]


def require_owner(admin: CurrentAdmin) -> AdminUser:
    """Allow only the owner role (content and settings management)."""
    if admin.role != AdminRole.OWNER.value:
        raise ForbiddenError()
    return admin
