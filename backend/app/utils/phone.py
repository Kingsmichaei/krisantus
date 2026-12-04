"""Phone number normalisation and WhatsApp link helpers (Nigeria-aware)."""

import re
from urllib.parse import quote

_SEPARATORS = re.compile(r"[\s\-().]")
_VALID_PHONE = re.compile(r"^\+?\d{7,15}$")
_NIGERIA_CODE = "234"


def clean_phone(raw: str) -> str:
    """Strip spaces, dashes, dots and brackets, keeping a leading ``+``."""
    return _SEPARATORS.sub("", raw.strip())


def is_valid_phone(raw: str) -> bool:
    """True when the cleaned number is 7-15 digits with an optional leading ``+``."""
    return bool(_VALID_PHONE.match(clean_phone(raw)))


def to_international_digits(raw: str) -> str | None:
    """Convert a phone number to international digits only (no ``+``), or None if invalid.

    ``0803 123 4567`` -> ``2348031234567``; ``+234…``/``234…``/``00234…`` -> ``234…``.
    """
    cleaned = clean_phone(raw)
    if not _VALID_PHONE.match(cleaned):
        return None
    if cleaned.startswith("+"):
        return cleaned[1:]
    if cleaned.startswith("00"):
        return cleaned[2:]
    if cleaned.startswith("0") and len(cleaned) == 11:
        return _NIGERIA_CODE + cleaned[1:]
    return cleaned


def whatsapp_url(raw_phone: str, text: str | None = None) -> str | None:
    """Build a ``https://wa.me`` link for a phone number, optionally with prefilled text."""
    digits = to_international_digits(raw_phone)
    if not digits:
        return None
    url = f"https://wa.me/{digits}"
    return f"{url}?text={quote(text)}" if text else url
