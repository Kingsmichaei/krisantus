"""Enquiry and authentication schemas."""

import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.core.security import MIN_PASSWORD_LENGTH
from app.models.enums import AdminRole, EnquiryStatus, NotificationStatus
from app.schemas.common import ORMModel
from app.utils.phone import clean_phone, is_valid_phone
from app.utils.text import collapse_whitespace, count_urls, has_control_chars, tidy_multiline

MAX_URLS_IN_MESSAGE = 2


class EnquiryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(max_length=40)
    email: EmailStr | None = None
    service_slug: str | None = Field(default=None, max_length=100)
    message: str = Field(min_length=10, max_length=3000)
    website: str = Field(default="", max_length=200, description="Honeypot; must stay empty.")

    @field_validator("name")
    @classmethod
    def _clean_name(cls, value: str) -> str:
        value = collapse_whitespace(value)
        if len(value) < 2 or has_control_chars(value):
            raise ValueError("Enter your name.")
        return value

    @field_validator("phone")
    @classmethod
    def _clean_phone(cls, value: str) -> str:
        if not is_valid_phone(value):
            raise ValueError("Enter a valid phone number, e.g. 0803 123 4567 or +234 803 123 4567.")
        return clean_phone(value)

    @field_validator("email", mode="before")
    @classmethod
    def _blank_email_is_none(cls, value: object) -> object:
        return None if isinstance(value, str) and not value.strip() else value

    @field_validator("service_slug", mode="before")
    @classmethod
    def _blank_slug_is_none(cls, value: object) -> object:
        return None if isinstance(value, str) and not value.strip() else value

    @field_validator("message")
    @classmethod
    def _clean_message(cls, value: str) -> str:
        if has_control_chars(value):
            raise ValueError("Message contains unsupported characters.")
        value = tidy_multiline(value)
        if len(value) < 10:
            raise ValueError("Please tell us a little more (at least 10 characters).")
        if count_urls(value) > MAX_URLS_IN_MESSAGE:
            raise ValueError("Please remove some links from your message.")
        return value


class EnquiryReceipt(BaseModel):
    reference: str
    message: str


class EnquiryOut(ORMModel):
    id: uuid.UUID
    reference: str
    name: str
    phone: str
    email: str | None
    service_id: uuid.UUID | None
    service_name: str | None
    message: str
    status: EnquiryStatus
    is_archived: bool
    internal_notes: str | None
    whatsapp_url: str | None = None
    notification_status: NotificationStatus
    notification_error: str | None
    created_at: datetime
    updated_at: datetime


class EnquiryUpdate(BaseModel):
    status: EnquiryStatus | None = None
    internal_notes: str | None = Field(default=None, max_length=4000)
    is_archived: bool | None = None


class EnquiryPage(BaseModel):
    items: list[EnquiryOut]
    total: int
    page: int
    page_size: int
    pages: int


class EnquiryStats(BaseModel):
    new: int
    active: int
    archived: int
    total: int
    by_status: dict[str, int]
    latest_new_at: datetime | None


# --- Auth ---------------------------------------------------------------------------------
class LoginRequest(BaseModel):
    email: str = Field(max_length=254)
    password: str = Field(min_length=1, max_length=256)


class AdminUserOut(ORMModel):
    id: uuid.UUID
    email: str
    full_name: str
    role: AdminRole
    last_login_at: datetime | None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: AdminUserOut


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(max_length=256)
    new_password: str = Field(min_length=MIN_PASSWORD_LENGTH, max_length=256)
