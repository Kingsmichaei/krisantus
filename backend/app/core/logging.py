"""Logging configuration."""

import logging


def configure_logging(level: str = "INFO") -> None:
    """Configure root logging once with a compact, production-friendly format."""
    logging.basicConfig(
        level=level.upper(),
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )
