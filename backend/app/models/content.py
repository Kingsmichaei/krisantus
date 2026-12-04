"""Business content managed by administrators."""

import uuid

from sqlalchemy import JSON, Boolean, Float, ForeignKey, Index, Integer, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, IdMixin, TimestampMixin


class Category(IdMixin, TimestampMixin, Base):
    __tablename__ = "service_categories"

    slug: Mapped[str] = mapped_column(String(80), unique=True)
    name: Mapped[str] = mapped_column(String(120))
    description: Mapped[str | None] = mapped_column(Text)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)

    services: Mapped[list["Service"]] = relationship(back_populates="category")


class Service(IdMixin, TimestampMixin, Base):
    __tablename__ = "services"
    __table_args__ = (Index("ix_services_active_sort", "is_active", "sort_order"),)

    category_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("service_categories.id", ondelete="RESTRICT"), index=True
    )
    slug: Mapped[str] = mapped_column(String(100), unique=True)
    name: Mapped[str] = mapped_column(String(160))
    summary: Mapped[str] = mapped_column(String(400))
    description: Mapped[str] = mapped_column(Text, default="")
    features: Mapped[list[str]] = mapped_column(JSON, default=list)
    price_info: Mapped[str | None] = mapped_column(String(160))
    image_path: Mapped[str] = mapped_column(String(500))
    image_alt: Mapped[str] = mapped_column(String(250), default="")
    meta_title: Mapped[str | None] = mapped_column(String(70))
    meta_description: Mapped[str | None] = mapped_column(String(170))
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)

    category: Mapped[Category] = relationship(back_populates="services")


class Faq(IdMixin, TimestampMixin, Base):
    __tablename__ = "faqs"

    question: Mapped[str] = mapped_column(String(300))
    answer: Mapped[str] = mapped_column(Text)
    service_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("services.id", ondelete="CASCADE"), index=True
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)


class Testimonial(IdMixin, TimestampMixin, Base):
    __tablename__ = "testimonials"

    author_name: Mapped[str] = mapped_column(String(120))
    author_context: Mapped[str | None] = mapped_column(String(160))
    quote: Mapped[str] = mapped_column(Text)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)


class ShowcaseItem(IdMixin, TimestampMixin, Base):
    __tablename__ = "showcase_items"

    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str | None] = mapped_column(String(400))
    image_path: Mapped[str] = mapped_column(String(500))
    image_alt: Mapped[str] = mapped_column(String(250), default="")
    service_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("services.id", ondelete="SET NULL"), index=True
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)


class SiteSettings(IdMixin, TimestampMixin, Base):
    """Singleton row holding the public business information."""

    __tablename__ = "site_settings"

    business_name: Mapped[str] = mapped_column(String(160))
    legal_name: Mapped[str | None] = mapped_column(String(160))
    tagline: Mapped[str | None] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text)
    phone: Mapped[str | None] = mapped_column(String(40))
    whatsapp_number: Mapped[str | None] = mapped_column(String(20))
    email: Mapped[str | None] = mapped_column(String(254))
    address_line: Mapped[str | None] = mapped_column(String(250))
    area: Mapped[str] = mapped_column(String(80), default="Surulere")
    city: Mapped[str] = mapped_column(String(80), default="Lagos")
    state: Mapped[str] = mapped_column(String(80), default="Lagos")
    country: Mapped[str] = mapped_column(String(2), default="NG")
    postal_code: Mapped[str | None] = mapped_column(String(20))
    latitude: Mapped[float | None] = mapped_column(Float)
    longitude: Mapped[float | None] = mapped_column(Float)
    google_maps_url: Mapped[str | None] = mapped_column(String(500))
    opening_hours: Mapped[list[dict]] = mapped_column(JSON, default=list)
    social_links: Mapped[dict[str, str]] = mapped_column(JSON, default=dict)
    whatsapp_default_message: Mapped[str | None] = mapped_column(String(300))
