"""Shared schema building blocks."""

import re
import uuid
from datetime import datetime
from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict

SLUG_PATTERN = r"^[a-z0-9]+(?:-[a-z0-9]+)*$"
_HTTPS = re.compile(r"^https://\S+$")


class ORMModel(BaseModel):
    """Base for models serialised from ORM objects."""

    model_config = ConfigDict(from_attributes=True)


class TimestampedAdmin(ORMModel):
    """Fields appended to every admin-facing representation."""

    created_at: datetime
    updated_at: datetime


def _check_image_path(value: str) -> str:
    if value.startswith("/") and not value.startswith("//") or _HTTPS.match(value):
        return value
    raise ValueError("Image path must start with '/' (site asset) or 'https://'.")


def _check_https_url(value: str) -> str:
    if not _HTTPS.match(value):
        raise ValueError("Must be an https:// URL.")
    return value


ImagePath = Annotated[str, AfterValidator(_check_image_path)]
HttpsUrl = Annotated[str, AfterValidator(_check_https_url)]
UUIDStr = uuid.UUID
