"""Create an administrator account (the only way to provision admins; there is no public signup).

Usage:
    python -m app.scripts.create_admin --email owner@example.com --name "Owner Name" --role owner
The password is read from ADMIN_PASSWORD if set, otherwise prompted for (never an argument).
"""

import argparse
import getpass
import os
import sys

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password, validate_password_strength
from app.db.session import get_session_factory
from app.models import AdminUser
from app.models.enums import AdminRole


class AdminCreationError(Exception):
    """Raised when the account cannot be created."""


def create_admin(
    db: Session, *, email: str, full_name: str, password: str, role: AdminRole
) -> AdminUser:
    """Create and persist an administrator. Raises ``AdminCreationError`` on invalid input."""
    email = email.strip().lower()
    if "@" not in email or not full_name.strip():
        raise AdminCreationError("A valid email and full name are required.")
    try:
        validate_password_strength(password)
    except ValueError as exc:
        raise AdminCreationError(str(exc)) from exc
    if db.scalars(select(AdminUser).where(AdminUser.email == email)).first():
        raise AdminCreationError(f"An administrator with email {email} already exists.")
    user = AdminUser(
        email=email,
        full_name=full_name.strip(),
        password_hash=hash_password(password),
        role=role.value,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def main() -> None:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("--email", required=True)
    parser.add_argument("--name", required=True, help="Full name")
    parser.add_argument(
        "--role", choices=[r.value for r in AdminRole], default=AdminRole.OWNER.value
    )
    args = parser.parse_args()
    password = os.environ.get("ADMIN_PASSWORD") or getpass.getpass("Password (min 12 chars): ")
    try:
        with get_session_factory()() as db:
            user = create_admin(
                db,
                email=args.email,
                full_name=args.name,
                password=password,
                role=AdminRole(args.role),
            )
    except AdminCreationError as exc:
        sys.exit(f"Error: {exc}")
    print(f"Created {user.role} account for {user.email}.")


if __name__ == "__main__":
    main()
