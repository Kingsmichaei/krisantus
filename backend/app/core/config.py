"""Application settings loaded from environment variables (and an optional .env file)."""

from functools import lru_cache
from typing import Annotated, Literal

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

_PLACEHOLDER_SECRETS = {"change-me", "changeme", "secret", "your-secret-here", "replace-me"}
MIN_JWT_SECRET_LENGTH = 32


def normalise_database_url(url: str) -> str:
    """Return a SQLAlchemy URL that uses the psycopg 3 driver for PostgreSQL."""
    for prefix in ("postgres://", "postgresql://"):
        if url.startswith(prefix):
            return "postgresql+psycopg://" + url[len(prefix) :]
    return url


class Settings(BaseSettings):
    """Typed configuration. Every value can be overridden by an environment variable."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore", case_sensitive=False)

    environment: Literal["development", "production", "test"] = "development"
    enable_api_docs: bool = False
    log_level: str = "INFO"

    database_url: str = "sqlite:///./krisantus.db"
    db_pool_size: int = 5
    db_max_overflow: int = 5
    db_connect_timeout: int = 15

    jwt_secret: str = ""
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    cors_origins: Annotated[list[str], NoDecode] = ["http://localhost:5173"]
    frontend_url: str = "http://localhost:5173"

    enquiry_rate_limit: int = 5
    enquiry_rate_window_seconds: int = 3600
    login_rate_limit: int = 10
    login_rate_window_seconds: int = 900

    site_name: str = "KRISANTUS Special Collections"
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_username: str = ""
    smtp_password: str = ""
    smtp_use_tls: bool = True
    smtp_use_ssl: bool = False
    smtp_from: str = ""
    enquiry_notification_email: Annotated[list[str], NoDecode] = []

    @field_validator("cors_origins", "enquiry_notification_email", mode="before")
    @classmethod
    def _split_csv(cls, value: object) -> object:
        if isinstance(value, str):
            return [item.strip() for item in value.split(",") if item.strip()]
        return value

    @field_validator("database_url")
    @classmethod
    def _normalise_url(cls, value: str) -> str:
        return normalise_database_url(value)

    @model_validator(mode="after")
    def _guard_production_secrets(self) -> "Settings":
        if self.environment == "production":
            secret = self.jwt_secret
            if len(secret) < MIN_JWT_SECRET_LENGTH or secret.lower() in _PLACEHOLDER_SECRETS:
                raise ValueError(
                    f"JWT_SECRET must be set to a random value of at least "
                    f"{MIN_JWT_SECRET_LENGTH} characters in production."
                )
        return self

    @property
    def is_production(self) -> bool:
        return self.environment == "production"

    @property
    def docs_enabled(self) -> bool:
        return not self.is_production or self.enable_api_docs

    @property
    def smtp_configured(self) -> bool:
        return bool(self.smtp_host and self.enquiry_notification_email)

    @property
    def effective_jwt_secret(self) -> str:
        """JWT secret, with a clearly-labelled non-production fallback so dev/test just work."""
        return self.jwt_secret or "dev-only-insecure-secret-do-not-use-in-production-0000"


@lru_cache
def get_settings() -> Settings:
    """Return the cached settings instance."""
    return Settings()
