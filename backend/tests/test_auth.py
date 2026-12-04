from datetime import UTC, datetime, timedelta

import jwt
import pytest

from app.core.config import Settings
from app.core.security import create_access_token
from app.models import AdminUser
from app.models.enums import AdminRole
from app.scripts.create_admin import AdminCreationError, create_admin
from tests.conftest import PASSWORD, _make_admin

LOGIN = "/api/v1/auth/login"


def test_login_success_returns_token_and_user(client, db):
    _make_admin(db, "owner@example.com", AdminRole.OWNER)
    response = client.post(LOGIN, json={"email": "OWNER@example.com", "password": PASSWORD})
    body = response.json()
    assert response.status_code == 200 and body["token_type"] == "bearer"
    assert body["expires_in"] == 3600 and body["user"]["role"] == "owner"
    assert "password" not in str(body)


def test_login_failure_is_generic(client, db):
    _make_admin(db, "owner@example.com", AdminRole.OWNER)
    wrong = client.post(LOGIN, json={"email": "owner@example.com", "password": "nope-nope-nope"})
    unknown = client.post(LOGIN, json={"email": "ghost@example.com", "password": "nope-nope-nope"})
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()


def test_inactive_admin_cannot_login(client, db):
    _make_admin(db, "off@example.com", AdminRole.STAFF, active=False)
    assert (
        client.post(LOGIN, json={"email": "off@example.com", "password": PASSWORD}).status_code
        == 401
    )


def test_login_is_rate_limited(client):
    codes = [
        client.post(LOGIN, json={"email": "a@b.co", "password": "x"}).status_code for _ in range(11)
    ]
    assert codes[:10] == [401] * 10 and codes[10] == 429


@pytest.mark.parametrize(
    "path",
    [
        "/api/v1/auth/me",
        "/api/v1/admin/enquiries",
        "/api/v1/admin/enquiries/stats",
        "/api/v1/admin/services",
        "/api/v1/admin/settings",
    ],
)
def test_protected_routes_require_token(client, path):
    response = client.get(path)
    assert response.status_code == 401 and response.json()["error"]["code"] == "unauthorized"


def test_garbage_token_rejected(client):
    assert (
        client.get("/api/v1/auth/me", headers={"Authorization": "Bearer not.a.jwt"}).status_code
        == 401
    )


def test_expired_token_rejected(client, db, settings):
    user = _make_admin(db, "owner@example.com", AdminRole.OWNER)
    expired = jwt.encode(
        {
            "sub": str(user.id),
            "role": "owner",
            "iat": datetime.now(UTC) - timedelta(hours=2),
            "exp": datetime.now(UTC) - timedelta(hours=1),
        },
        settings.effective_jwt_secret,
        algorithm="HS256",
    )
    assert (
        client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {expired}"}).status_code
        == 401
    )


def test_token_signed_with_other_secret_rejected(client, db, settings):
    user = _make_admin(db, "owner@example.com", AdminRole.OWNER)
    other = settings.model_copy(update={"jwt_secret": "x" * 40})
    token, _ = create_access_token(other, subject=str(user.id), role="owner")
    assert (
        client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"}).status_code
        == 401
    )


def test_deactivated_admin_token_stops_working(client, db, owner_headers):
    assert client.get("/api/v1/auth/me", headers=owner_headers).status_code == 200
    user = db.query(AdminUser).one()
    user.is_active = False
    db.commit()
    assert client.get("/api/v1/auth/me", headers=owner_headers).status_code == 401


def test_change_password(client, db, owner_headers):
    bad = client.post(
        "/api/v1/auth/change-password",
        headers=owner_headers,
        json={"current_password": "wrong", "new_password": "a-brand-new-password"},
    )
    assert bad.status_code == 422
    short = client.post(
        "/api/v1/auth/change-password",
        headers=owner_headers,
        json={"current_password": PASSWORD, "new_password": "short"},
    )
    assert short.status_code == 422
    ok = client.post(
        "/api/v1/auth/change-password",
        headers=owner_headers,
        json={"current_password": PASSWORD, "new_password": "a-brand-new-password"},
    )
    assert ok.status_code == 204
    assert (
        client.post(
            LOGIN, json={"email": "owner@example.com", "password": "a-brand-new-password"}
        ).status_code
        == 200
    )


def test_no_public_registration_route(client):
    assert client.post("/api/v1/auth/register", json={}).status_code in (404, 405)


def test_production_requires_strong_jwt_secret():
    with pytest.raises(ValueError):
        Settings(environment="production", jwt_secret="short")
    with pytest.raises(ValueError):
        Settings(environment="production", jwt_secret="change-me")
    assert Settings(environment="production", jwt_secret="s" * 40).is_production


def test_create_admin_script(db):
    user = create_admin(
        db,
        email=" Boss@Example.com ",
        full_name="Boss",
        password="long-enough-password",
        role=AdminRole.OWNER,
    )
    assert user.email == "boss@example.com" and user.password_hash.startswith("$argon2")
    with pytest.raises(AdminCreationError, match="at least 12"):
        create_admin(
            db, email="x@example.com", full_name="X", password="short", role=AdminRole.STAFF
        )
    with pytest.raises(AdminCreationError, match="already exists"):
        create_admin(
            db,
            email="boss@example.com",
            full_name="Boss",
            password="long-enough-password",
            role=AdminRole.OWNER,
        )
