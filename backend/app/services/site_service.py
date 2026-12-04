"""Public site content assembly and the settings singleton."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Category, Faq, Service, ShowcaseItem, SiteSettings, Testimonial
from app.schemas.content import SiteBootstrap

DEFAULT_BUSINESS_NAME = "KRISANTUS Special Collections"


def get_or_create_settings(db: Session) -> SiteSettings:
    """Return the singleton settings row, creating it with known-safe defaults if missing."""
    row = db.scalars(select(SiteSettings).limit(1)).first()
    if row is None:
        row = SiteSettings(
            business_name=DEFAULT_BUSINESS_NAME,
            legal_name=DEFAULT_BUSINESS_NAME,
            opening_hours=[],
            social_links={},
        )
        db.add(row)
        db.commit()
        db.refresh(row)
    return row


def build_bootstrap(db: Session) -> SiteBootstrap:
    """Collect everything the public website renders (active records only)."""

    def active(model: type, *order: object) -> list:
        return list(db.scalars(select(model).where(model.is_active.is_(True)).order_by(*order)))

    return SiteBootstrap.model_validate(
        {
            "settings": get_or_create_settings(db),
            "categories": list(
                db.scalars(select(Category).order_by(Category.sort_order, Category.name))
            ),
            "services": active(Service, Service.sort_order, Service.name),
            "faqs": active(Faq, Faq.sort_order, Faq.created_at),
            "testimonials": active(Testimonial, Testimonial.sort_order, Testimonial.created_at),
            "showcase": active(ShowcaseItem, ShowcaseItem.sort_order, ShowcaseItem.created_at),
        },
        from_attributes=True,
    )
