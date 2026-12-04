"""Content schemas: public representations, admin representations and admin inputs."""

import re
import uuid
from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints, field_validator

from app.schemas.common import SLUG_PATTERN, HttpsUrl, ImagePath, ORMModel, TimestampedAdmin

Slug = Annotated[str, StringConstraints(pattern=SLUG_PATTERN, max_length=100)]
_TIME = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")
_SOCIAL_KEYS = {"instagram", "facebook", "tiktok", "x", "youtube"}


# --- Categories ---------------------------------------------------------------------------
class CategoryBase(BaseModel):
    slug: Slug
    name: str = Field(min_length=2, max_length=120)
    description: str | None = Field(default=None, max_length=1000)
    sort_order: int = 0


class CategoryIn(CategoryBase):
    pass


class CategoryPublic(CategoryBase, ORMModel):
    id: uuid.UUID


class CategoryAdmin(CategoryPublic, TimestampedAdmin):
    pass


# --- Services -----------------------------------------------------------------------------
class ServiceBase(BaseModel):
    category_id: uuid.UUID
    slug: Slug
    name: str = Field(min_length=2, max_length=160)
    summary: str = Field(min_length=2, max_length=400)
    description: str = Field(default="", max_length=8000)
    features: list[Annotated[str, Field(min_length=1, max_length=160)]] = Field(
        default_factory=list, max_length=12
    )
    price_info: str | None = Field(default=None, max_length=160)
    image_path: ImagePath
    image_alt: str = Field(default="", max_length=250)
    meta_title: str | None = Field(default=None, max_length=70)
    meta_description: str | None = Field(default=None, max_length=170)
    is_featured: bool = False
    sort_order: int = 0


class ServiceIn(ServiceBase):
    is_active: bool = True


class ServicePublic(ServiceBase, ORMModel):
    id: uuid.UUID


class ServiceAdmin(ServicePublic, TimestampedAdmin):
    is_active: bool


# --- FAQs ---------------------------------------------------------------------------------
class FaqBase(BaseModel):
    question: str = Field(min_length=3, max_length=300)
    answer: str = Field(min_length=3, max_length=4000)
    service_id: uuid.UUID | None = None
    sort_order: int = 0


class FaqIn(FaqBase):
    is_active: bool = True


class FaqPublic(FaqBase, ORMModel):
    id: uuid.UUID


class FaqAdmin(FaqPublic, TimestampedAdmin):
    is_active: bool


# --- Testimonials -------------------------------------------------------------------------
class TestimonialBase(BaseModel):
    author_name: str = Field(min_length=2, max_length=120)
    author_context: str | None = Field(default=None, max_length=160)
    quote: str = Field(min_length=5, max_length=2000)
    sort_order: int = 0


class TestimonialIn(TestimonialBase):
    is_active: bool = True


class TestimonialPublic(TestimonialBase, ORMModel):
    id: uuid.UUID


class TestimonialAdmin(TestimonialPublic, TimestampedAdmin):
    is_active: bool


# --- Showcase -----------------------------------------------------------------------------
class ShowcaseBase(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=400)
    image_path: ImagePath
    image_alt: str = Field(default="", max_length=250)
    service_id: uuid.UUID | None = None
    sort_order: int = 0


class ShowcaseIn(ShowcaseBase):
    is_active: bool = True


class ShowcasePublic(ShowcaseBase, ORMModel):
    id: uuid.UUID


class ShowcaseAdmin(ShowcasePublic, TimestampedAdmin):
    is_active: bool


# --- Site settings ------------------------------------------------------------------------
class OpeningHours(BaseModel):
    day: str = Field(min_length=3, max_length=12)
    opens: str | None = None
    closes: str | None = None
    closed: bool = False

    @field_validator("opens", "closes")
    @classmethod
    def _valid_time(cls, value: str | None) -> str | None:
        if value is not None and not _TIME.match(value):
            raise ValueError("Use 24-hour HH:MM format.")
        return value


class SettingsIn(BaseModel):
    business_name: str = Field(min_length=2, max_length=160)
    legal_name: str | None = Field(default=None, max_length=160)
    tagline: str | None = Field(default=None, max_length=200)
    description: str | None = Field(default=None, max_length=4000)
    phone: str | None = Field(default=None, max_length=40)
    whatsapp_number: str | None = None
    email: str | None = Field(default=None, max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    address_line: str | None = Field(default=None, max_length=250)
    area: str = Field(default="Surulere", max_length=80)
    city: str = Field(default="Lagos", max_length=80)
    state: str = Field(default="Lagos", max_length=80)
    country: str = Field(default="NG", min_length=2, max_length=2)
    postal_code: str | None = Field(default=None, max_length=20)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    google_maps_url: HttpsUrl | None = None
    opening_hours: list[OpeningHours] = Field(default_factory=list, max_length=7)
    social_links: dict[str, HttpsUrl] = Field(default_factory=dict)
    whatsapp_default_message: str | None = Field(default=None, max_length=300)

    @field_validator("whatsapp_number", mode="before")
    @classmethod
    def _digits_only(cls, value: str | None) -> str | None:
        if value is None or not str(value).strip():
            return None
        digits = re.sub(r"[\s+\-()]", "", str(value))
        if not re.fullmatch(r"\d{8,15}", digits):
            raise ValueError(
                "Enter the WhatsApp number in international format, e.g. 2348031234567."
            )
        return digits

    @field_validator("social_links")
    @classmethod
    def _known_networks(cls, value: dict[str, str]) -> dict[str, str]:
        unknown = set(value) - _SOCIAL_KEYS
        if unknown:
            raise ValueError(f"Unsupported networks: {', '.join(sorted(unknown))}.")
        return value


class SettingsPublic(SettingsIn, ORMModel):
    updated_at: datetime


# --- Bootstrap payload --------------------------------------------------------------------
class SiteBootstrap(BaseModel):
    """Everything the public website needs, in one response."""

    settings: SettingsPublic
    categories: list[CategoryPublic]
    services: list[ServicePublic]
    faqs: list[FaqPublic]
    testimonials: list[TestimonialPublic]
    showcase: list[ShowcasePublic]
