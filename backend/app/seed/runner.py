"""Idempotent database seeding with deterministic IDs."""

import uuid
from dataclasses import dataclass

from sqlalchemy.orm import Session

from app.models import Category, Faq, Service, ShowcaseItem, SiteSettings
from app.seed import content as c

NAMESPACE = uuid.UUID("6f1c2b3e-0d4a-4c7e-9a51-4b8f2f6d9c10")


def seed_id(kind: str, key: str) -> uuid.UUID:
    """Stable UUID so the static frontend snapshot and the database agree on IDs."""
    return uuid.uuid5(NAMESPACE, f"{kind}:{key}")


@dataclass
class SeedReport:
    created: int = 0
    updated: int = 0
    skipped: int = 0


def _upsert(
    db: Session, model: type, pk: uuid.UUID, values: dict, force: bool, r: SeedReport
) -> None:
    row = db.get(model, pk)
    if row is None:
        db.add(model(id=pk, **values))
        r.created += 1
    elif force:
        for key, value in values.items():
            setattr(row, key, value)
        r.updated += 1
    else:
        r.skipped += 1


def seed_database(db: Session, *, force: bool = False) -> SeedReport:
    """Insert missing seed rows; owner-edited rows are kept unless ``force`` is set.

    Site settings are only ever inserted when missing, even with ``force``.
    """
    report = SeedReport()

    if db.query(SiteSettings).count() == 0:
        db.add(
            SiteSettings(
                business_name=c.BUSINESS_NAME,
                legal_name=c.BUSINESS_NAME,
                tagline=c.TAGLINE,
                description=c.SITE_DESCRIPTION,
                whatsapp_default_message=c.WHATSAPP_DEFAULT_MESSAGE,
                area="Surulere",
                city="Lagos",
                state="Lagos",
                country="NG",
                opening_hours=[],
                social_links={},
            )
        )
        report.created += 1
    else:
        report.skipped += 1

    for item in c.CATEGORIES:
        _upsert(db, Category, seed_id("category", item["slug"]), dict(item), force, report)
    db.flush()

    for item in c.SERVICES:
        values = {k: v for k, v in item.items() if k != "category"}
        values["category_id"] = seed_id("category", item["category"])
        values["price_info"] = c.QUOTE
        _upsert(db, Service, seed_id("service", item["slug"]), values, force, report)
    db.flush()

    for index, item in enumerate(c.SHOWCASE):
        values = {k: v for k, v in item.items() if k != "service"}
        values["service_id"] = seed_id("service", item["service"])
        values["sort_order"] = (index + 1) * 10
        _upsert(db, ShowcaseItem, seed_id("showcase", item["image_path"]), values, force, report)

    for index, item in enumerate(c.FAQS):
        values = {
            "question": item["q"],
            "answer": item["a"],
            "sort_order": (index + 1) * 10,
            "service_id": seed_id("service", item["service"]) if "service" in item else None,
        }
        _upsert(db, Faq, seed_id("faq", item["q"]), values, force, report)

    db.commit()
    return report
