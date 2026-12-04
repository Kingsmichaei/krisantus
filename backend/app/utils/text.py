"""Text sanitising helpers for user-submitted content."""

import re

_CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_URL = re.compile(r"(?:https?://|www\.)\S+", re.IGNORECASE)
_SPACES = re.compile(r"[ \t]+")
_BLANK_LINES = re.compile(r"\n{3,}")


def has_control_chars(value: str) -> bool:
    """True if the text contains non-printable control characters (newline/tab allowed)."""
    return bool(_CONTROL_CHARS.search(value))


def collapse_whitespace(value: str) -> str:
    """Single-line text: collapse all whitespace runs to single spaces."""
    return " ".join(value.split())


def tidy_multiline(value: str) -> str:
    """Multi-line text: trim, collapse spaces within lines and limit consecutive blank lines."""
    lines = [_SPACES.sub(" ", line).strip() for line in value.strip().splitlines()]
    return _BLANK_LINES.sub("\n\n", "\n".join(lines))


def count_urls(value: str) -> int:
    """Number of URL-looking tokens in the text."""
    return len(_URL.findall(value))
