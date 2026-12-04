import logging
import smtplib

from sqlalchemy import select

from app.models import Enquiry
from app.models.enums import NotificationStatus
from app.services.notification import notify_enquiry
from app.services.notification.base import EnquiryNotification
from app.services.notification.email import EmailChannel, build_email
from tests.conftest import VALID_ENQUIRY

URL = "/api/v1/public/enquiries"


def test_submit_persists_and_returns_reference(client, db):
    response = client.post(URL, json=VALID_ENQUIRY)
    assert response.status_code == 201
    body = response.json()
    assert body["reference"].startswith("KRS-") and len(body["reference"]) == 10
    row = db.scalars(select(Enquiry)).one()
    assert row.reference == body["reference"]
    assert row.phone == "08031234567"
    assert row.status == "new" and row.is_archived is False


def test_service_slug_links_service_and_snapshots_name(client, db, seeded):
    response = client.post(URL, json={**VALID_ENQUIRY, "service_slug": "custom-jerseys"})
    assert response.status_code == 201
    row = db.scalars(select(Enquiry)).one()
    assert row.service_name == "Custom Jerseys & Sportswear" and row.service_id is not None


def test_optional_email_may_be_blank(client, db):
    assert client.post(URL, json={**VALID_ENQUIRY, "email": ""}).status_code == 201
    assert db.scalars(select(Enquiry)).one().email is None


def test_validation_errors_use_contract_shape(client, db):
    response = client.post(URL, json={"name": "A", "phone": "abc", "message": "short"})
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    assert {"name", "phone", "message"} <= set(error["fields"])
    assert db.scalars(select(Enquiry)).first() is None


def test_too_many_links_rejected(client):
    message = "see http://a.com http://b.com http://c.com for details"
    response = client.post(URL, json={**VALID_ENQUIRY, "message": message})
    assert response.status_code == 422 and "message" in response.json()["error"]["fields"]


def test_honeypot_fakes_success_but_stores_nothing(client, db):
    response = client.post(URL, json={**VALID_ENQUIRY, "website": "http://spam.test"})
    assert response.status_code == 201
    assert db.scalars(select(Enquiry)).first() is None


def test_duplicate_submission_returns_original_reference(client, db):
    first = client.post(URL, json=VALID_ENQUIRY).json()
    second = client.post(URL, json=VALID_ENQUIRY).json()
    assert first["reference"] == second["reference"]
    assert len(db.scalars(select(Enquiry)).all()) == 1


def test_rate_limit_returns_429_with_retry_after(client):
    for i in range(5):
        assert (
            client.post(
                URL, json={**VALID_ENQUIRY, "message": f"Order number {i} please"}
            ).status_code
            == 201
        )
    response = client.post(URL, json={**VALID_ENQUIRY, "message": "One more order please"})
    assert response.status_code == 429
    assert response.json()["error"]["code"] == "rate_limited"
    assert int(response.headers["Retry-After"]) > 0


# --- notifications ----------------------------------------------------------------------------
class _Channel:
    def __init__(self, name="fake", configured=True, error=None):
        self.name, self._configured, self._error, self.sent = name, configured, error, []

    def is_configured(self):
        return self._configured

    def send(self, notification):
        if self._error:
            raise self._error
        self.sent.append(notification)


def _saved_enquiry(client, db):
    client.post(URL, json=VALID_ENQUIRY)
    return db.scalars(select(Enquiry)).one()


def _status(db, enquiry_id):
    db.expire_all()
    return db.get(Enquiry, enquiry_id)


def test_notification_success_marks_sent(client, db, settings):
    enquiry = _saved_enquiry(client, db)
    channel = _Channel()
    result = notify_enquiry(enquiry.id, settings=settings, channels=[channel])
    row = _status(db, enquiry.id)
    assert result is NotificationStatus.SENT and row.notification_status == "sent"
    assert row.notified_at is not None
    assert channel.sent[0].reference == enquiry.reference
    assert channel.sent[0].whatsapp_url.startswith("https://wa.me/2348031234567")


def test_notification_failure_never_loses_the_enquiry(client, db, settings):
    enquiry = _saved_enquiry(client, db)
    result = notify_enquiry(
        enquiry.id, settings=settings, channels=[_Channel(error=RuntimeError("smtp down"))]
    )
    row = _status(db, enquiry.id)
    assert result is NotificationStatus.FAILED
    assert row.notification_status == "failed" and "smtp down" in row.notification_error
    assert row.message == VALID_ENQUIRY["message"]


def test_one_failing_channel_does_not_block_another(client, db, settings):
    enquiry = _saved_enquiry(client, db)
    good = _Channel("good")
    notify_enquiry(
        enquiry.id, settings=settings, channels=[_Channel("bad", error=RuntimeError("x")), good]
    )
    assert len(good.sent) == 1


def test_unconfigured_channels_skip_and_warn(client, db, settings, caplog):
    enquiry = _saved_enquiry(client, db)
    with caplog.at_level(logging.WARNING):
        result = notify_enquiry(
            enquiry.id, settings=settings, channels=[_Channel(configured=False)]
        )
    assert result is NotificationStatus.SKIPPED
    assert _status(db, enquiry.id).notification_status == "skipped"
    assert "No notification channel configured" in caplog.text


def test_submit_triggers_background_notification(client, db):
    # SMTP is not configured in tests, so the background task records 'skipped'.
    client.post(URL, json=VALID_ENQUIRY)
    assert db.scalars(select(Enquiry)).one().notification_status == "skipped"


def _notification():
    from datetime import UTC, datetime

    return EnquiryNotification(
        reference="KRS-ABC234",
        name="Ada <b>Obi</b>",
        phone="08031234567",
        email="ada@example.com",
        service_name="Custom Caps",
        message="Hello <script>alert(1)</script>",
        whatsapp_url="https://wa.me/2348031234567",
        admin_url="https://x.test/admin/enquiries",
        created_at=datetime.now(UTC),
    )


def test_email_content_is_escaped_and_addressed(settings):
    s = settings.model_copy(
        update={
            "smtp_host": "smtp.test",
            "smtp_from": "no-reply@x.test",
            "enquiry_notification_email": ["owner@x.test"],
        }
    )
    message = build_email(s, _notification())
    assert message["To"] == "owner@x.test" and message["Reply-To"] == "ada@example.com"
    html = message.get_body(("html",)).get_content()
    assert "<script>" not in html and "&lt;script&gt;" in html
    assert "KRS-ABC234" in message["Subject"]


def test_email_channel_sends_via_smtp(settings, monkeypatch):
    sent = {}

    class FakeSMTP:
        def __init__(self, host, port, timeout):
            sent["host"] = host

        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

        def starttls(self):
            sent["tls"] = True

        def login(self, u, p):
            sent["login"] = (u, p)

        def send_message(self, m):
            sent["subject"] = m["Subject"]

    monkeypatch.setattr(smtplib, "SMTP", FakeSMTP)
    s = settings.model_copy(
        update={
            "smtp_host": "smtp.test",
            "smtp_username": "u",
            "smtp_password": "p",
            "enquiry_notification_email": ["owner@x.test"],
        }
    )
    channel = EmailChannel(s)
    assert channel.is_configured()
    channel.send(_notification())
    assert sent["host"] == "smtp.test" and sent["tls"] and sent["login"] == ("u", "p")
