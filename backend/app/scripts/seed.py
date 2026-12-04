"""Seed the database with the initial business content (safe to run repeatedly)."""

import argparse

from app.db.session import get_session_factory
from app.seed import seed_database


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--force", action="store_true", help="Overwrite existing seeded rows.")
    args = parser.parse_args()
    with get_session_factory()() as db:
        report = seed_database(db, force=args.force)
    print(
        f"Seed complete: {report.created} created, "
        f"{report.updated} updated, {report.skipped} unchanged."
    )


if __name__ == "__main__":
    main()
