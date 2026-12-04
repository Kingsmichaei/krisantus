"""Administrator authentication."""

from datetime import UTC, datetime

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy import select

from app.api.deps import AppSettings, CurrentAdmin, DbSession
from app.core.config import get_settings
from app.core.errors import UnauthorizedError, ValidationFailedError
from app.core.rate_limit import rate_limit
from app.core.security import create_access_token, hash_password, verify_password
from app.models import AdminUser
from app.schemas.enquiry import (
    AdminUserOut,
    ChangePasswordRequest,
    LoginRequest,
    TokenResponse,
)

router = APIRouter(prefix="/auth", tags=["auth"])


def _login_limit() -> tuple[int, int]:
    s = get_settings()
    return s.login_rate_limit, s.login_rate_window_seconds


@router.post(
    "/login",
    response_model=TokenResponse,
    dependencies=[Depends(rate_limit("login", _login_limit))],
)
def login(payload: LoginRequest, db: DbSession, settings: AppSettings) -> TokenResponse:
    user = db.scalars(
        select(AdminUser).where(AdminUser.email == payload.email.strip().lower())
    ).first()
    valid = verify_password(payload.password, user.password_hash if user else None)
    if not (user and valid and user.is_active):
        raise UnauthorizedError("Incorrect email or password.")
    user.last_login_at = datetime.now(UTC)
    db.commit()
    token, expires_in = create_access_token(settings, subject=str(user.id), role=user.role)
    return TokenResponse(
        access_token=token, expires_in=expires_in, user=AdminUserOut.model_validate(user)
    )


@router.get("/me", response_model=AdminUserOut)
def me(admin: CurrentAdmin) -> AdminUser:
    return admin


@router.post("/change-password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(payload: ChangePasswordRequest, admin: CurrentAdmin, db: DbSession) -> Response:
    if not verify_password(payload.current_password, admin.password_hash):
        raise ValidationFailedError(
            "Current password is incorrect.", fields={"current_password": "Incorrect password."}
        )
    admin.password_hash = hash_password(payload.new_password)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
