"""Test fixtures: an isolated SQLite database per test and a configured TestClient."""

import os
import tempfile
from collections.abc import Iterator

import pytest

_TMP = tempfile.mkdtemp(prefix="krisantus-tests-")
os.environ.update(
    {
        "ENVIRONMENT": "test",
        "DATABASE_URL": f"sqlite:///{_TMP}/test.db",
        "JWT_SECRET": "test-secret-test-secret-test-secret-123456",
        "SMTP_HOST": "",
        "ENQUIRY_NOTIFICATION_EMAIL": "",
    }
)

from fastapi.testclient import TestClient  # noqa: E402

from app.core.config import get_settings  # noqa: E402
from app.core.rate_limit import limiter  # noqa: E402
from app.core.security import hash_password  # noqa: E402
from app.db.base import Base  # noqa: E402
from app.db.session import get_engine, get_session_factory  # noqa: E402
from app.main import create_app  # noqa: E402
from app.models import AdminUser  # noqa: E402
from app.models.enums import AdminRole  # noqa: E402
from app.seed import seed_database  # noqa: E402

PASSWORD = "correct-horse-battery"


@pytest.fixture(autouse=True)
def _database() -> Iterator[None]:
    """Fresh schema and rate-limit state for every test."""
    engine = get_engine()
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    limiter.reset()
    yield


@pytest.fixture
def db():
    with get_session_factory()() as session:
        yield session


@pytest.fixture
def client() -> Iterator[TestClient]:
    with TestClient(create_app()) as test_client:
        yield test_client


@pytest.fixture
def seeded(db) -> None:
    seed_database(db)


def _make_admin(db, email: str, role: AdminRole, active: bool = True) -> AdminUser:
    user = AdminUser(
        email=email,
        full_name="Test Admin",
        password_hash=hash_password(PASSWORD),
        role=role.value,
        is_active=active,
    )
    db.add(user)
    db.commit()
    return user


def _login(client: TestClient, email: str) -> dict[str, str]:
    response = client.post("/api/v1/auth/login", json={"email": email, "password": PASSWORD})
    assert response.status_code == 200, response.text
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


@pytest.fixture
def owner_headers(client, db) -> dict[str, str]:
    _make_admin(db, "owner@example.com", AdminRole.OWNER)
    return _login(client, "owner@example.com")


@pytest.fixture
def staff_headers(client, db) -> dict[str, str]:
    _make_admin(db, "staff@example.com", AdminRole.STAFF)
    return _login(client, "staff@example.com")


@pytest.fixture
def settings():
    return get_settings()


VALID_ENQUIRY = {
    "name": "Ada Obi",
    "phone": "0803 123 4567",
    "email": "ada@example.com",
    "message": "I need 20 custom jerseys for my team.",
}
