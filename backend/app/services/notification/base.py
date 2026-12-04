"""Notification primitives shared by every channel."""

from dataclasses import dataclass
from datetime import datetime
from typing import Protocol


@dataclass(frozen=True)
class EnquiryNotification:
    """Channel-agnostic snapshot of a new enquiry."""

    reference: str
    name: str
    phone: str
    email: str | None
    service_name: str | None
    message: str
    whatsapp_url: str
    admin_url: str
    created_at: datetime


class NotificationChannel(Protocol):
    """A delivery mechanism for new-enquiry notifications.

    Future channels (e.g. the WhatsApp Business API) implement this protocol and are added to
    ``build_channels``; nothing else in the enquiry flow needs to change.
    """

    name: str

    def is_configured(self) -> bool: ...

    def send(self, notification: EnquiryNotification) -> None:
        """Deliver the notification. Raise on failure; the service records and logs it."""
