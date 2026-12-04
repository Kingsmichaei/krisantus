"""Fan-out of enquiry notifications, with failures isolated from the enquiry itself."""

import logging
import uuid
from collections.abc import Callable

from sqlalchemy.orm import Session, sessionmaker

from app.core.config import Settings, get_settings
from app.db.base import utcnow
from app.db.session import get_session_factory
from app.models import Enquiry
from app.models.enums import NotificationStatus
from app.services import enquiry_service, site_service
from app.services.notification.base import EnquiryNotification, NotificationChannel
from app.services.notification.email import EmailChannel

logger = logging.getLogger(__name__)
MAX_ERROR_LENGTH = 500


def build_channels(settings: Settings) -> list[NotificationChannel]:
    """Channels to attempt for every enquiry. Add a WhatsApp Business channel here later."""
    return [EmailChannel(settings)]


def _snapshot(db: Session, enquiry: Enquiry, settings: Settings) -> EnquiryNotification:
    business_name = site_service.get_or_create_settings(db).business_name
    return EnquiryNotification(
        reference=enquiry.reference,
        name=enquiry.name,
        phone=enquiry.phone,
        email=enquiry.email,
        service_name=enquiry.service_name,
        message=enquiry.message,
        whatsapp_url=enquiry_service.to_out(enquiry, business_name).whatsapp_url or "",
        admin_url=f"{settings.frontend_url.rstrip('/')}/admin/enquiries?open={enquiry.id}",
        created_at=enquiry.created_at,
    )


def notify_enquiry(
    enquiry_id: uuid.UUID,
    *,
    session_factory: Callable[[], Session] | sessionmaker[Session] | None = None,
    settings: Settings | None = None,
    channels: list[NotificationChannel] | None = None,
) -> NotificationStatus:
    """Send notifications for a saved enquiry and record the outcome on the row.

    Runs as a background task with its own session. It never raises: a failure here must not
    affect the enquiry that was already saved.
    """
    settings = settings or get_settings()
    factory = session_factory or get_session_factory()
    status, error = NotificationStatus.SKIPPED, None
    try:
        with factory() as db:
            enquiry = db.get(Enquiry, enquiry_id)
            if enquiry is None:
                logger.error("Notification skipped: enquiry %s not found", enquiry_id)
                return NotificationStatus.FAILED
            active = [c for c in (channels or build_channels(settings)) if c.is_configured()]
            if not active:
                logger.warning(
                    "No notification channel configured; enquiry %s was saved but nobody was "
                    "notified. Set SMTP_* and ENQUIRY_NOTIFICATION_EMAIL.",
                    enquiry.reference,
                )
            else:
                notification = _snapshot(db, enquiry, settings)
                failures = []
                for channel in active:
                    try:
                        channel.send(notification)
                    except Exception as exc:  # noqa: BLE001 - isolate every channel failure
                        logger.exception("Notification via %s failed", channel.name)
                        failures.append(f"{channel.name}: {exc}")
                status = NotificationStatus.FAILED if failures else NotificationStatus.SENT
                error = "; ".join(failures)[:MAX_ERROR_LENGTH] or None
            enquiry.notification_status = status.value
            enquiry.notification_error = error
            enquiry.notified_at = utcnow() if status is NotificationStatus.SENT else None
            db.commit()
    except Exception:  # noqa: BLE001 - background task must never propagate
        logger.exception("Unexpected error while notifying for enquiry %s", enquiry_id)
        return NotificationStatus.FAILED
    return status
