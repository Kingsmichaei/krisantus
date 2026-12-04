"""Export the public site payload from a freshly seeded in-memory database.

The frontend uses the snapshot as build-time fallback content (e.g. when the API is unreachable
during prerendering). Output is deterministic.
"""

import argparse
import json
from pathlib import Path

from sqlalchemy import StaticPool, create_engine
from sqlalchemy.orm import sessionmaker

import app.models  # noqa: F401
from app.db.base import Base
from app.seed import seed_database
from app.services.site_service import build_bootstrap


def build_snapshot() -> dict:
    engine = create_engine(
        "sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False}
    )
    Base.metadata.create_all(engine)
    with sessionmaker(bind=engine)() as db:
        seed_database(db)
        payload = build_bootstrap(db).model_dump(mode="json")
    # updated_at differs per run; pin it so the snapshot is stable under version control.
    payload["settings"]["updated_at"] = "2026-01-01T00:00:00Z"
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", required=True, type=Path)
    args = parser.parse_args()
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(
        json.dumps(build_snapshot(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"Wrote {args.out}")


if __name__ == "__main__":
    main()
