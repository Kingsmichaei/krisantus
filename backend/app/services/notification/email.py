"""SMTP email channel (standard library only)."""

import smtplib
from email.message import EmailMessage
from email.utils import formataddr
from html import escape

from app.core.config import Settings
from app.services.notification.base import EnquiryNotification

SMTP_TIMEOUT_SECONDS = 15


def build_email(settings: Settings, n: EnquiryNotification) -> EmailMessage:
    """Compose the notification email (plain text with an HTML alternative)."""
    service = n.service_name or "Not specified"
    lines = [
        f"New enquiry {n.reference}",
        "",
        f"Name: {n.name}",
        f"Phone: {n.phone}",
        f"Email: {n.email or 'Not provided'}",
        f"Service: {service}",
        "",
        "Message:",
        n.message,
        "",
        f"Reply on WhatsApp: {n.whatsapp_url}",
        f"Open in dashboard: {n.admin_url}",
    ]
    html_rows = "".join(
        f"<tr><td style='padding:4px 12px 4px 0;color:#555'>{label}</td>"
        f"<td style='padding:4px 0'><strong>{escape(value)}</strong></td></tr>"
        for label, value in (
            ("Name", n.name),
            ("Phone", n.phone),
            ("Email", n.email or "Not provided"),
            ("Service", service),
        )
    )
    html = (
        f"<div style='font-family:Arial,sans-serif;max-width:560px'>"
        f"<h2 style='color:#C1121F;margin:0 0 12px'>New enquiry {escape(n.reference)}</h2>"
        f"<table>{html_rows}</table>"
        f"<p style='white-space:pre-wrap;border-left:3px solid #C1121F;padding-left:12px'>"
        f"{escape(n.message)}</p>"
        f"<p><a href='{escape(n.whatsapp_url)}'>Reply on WhatsApp</a> &middot; "
        f"<a href='{escape(n.admin_url)}'>Open in dashboard</a></p></div>"
    )
    message = EmailMessage()
    message["Subject"] = f"New enquiry from {n.name} ({n.reference})"
    sender = settings.smtp_from or settings.smtp_username
    message["From"] = formataddr((settings.site_name, sender))
    message["To"] = ", ".join(settings.enquiry_notification_email)
    if n.email:
        message["Reply-To"] = n.email
    message.set_content("\n".join(lines))
    message.add_alternative(html, subtype="html")
    return message


class EmailChannel:
    """Sends new-enquiry emails to the configured business address(es)."""

    name = "email"

    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    def is_configured(self) -> bool:
        return self._settings.smtp_configured

    def send(self, notification: EnquiryNotification) -> None:
        s = self._settings
        message = build_email(s, notification)
        smtp_class = smtplib.SMTP_SSL if s.smtp_use_ssl else smtplib.SMTP
        with smtp_class(s.smtp_host, s.smtp_port, timeout=SMTP_TIMEOUT_SECONDS) as client:
            if s.smtp_use_tls and not s.smtp_use_ssl:
                client.starttls()
            if s.smtp_username:
                client.login(s.smtp_username, s.smtp_password)
            client.send_message(message)
