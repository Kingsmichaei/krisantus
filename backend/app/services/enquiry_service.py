"""Enquiry creation, querying and presentation."""

import math
import secrets
from datetime import timedelta

from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.base import utcnow
from app.models import Enquiry, Service
from app.models.enums import EnquiryStatus
from app.schemas.enquiry import (
    EnquiryCreate,
    EnquiryOut,
    EnquiryPage,
    EnquiryStats,
    EnquiryUpdate,
)
from app.utils.phone import whatsapp_url

_REFERENCE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
DUPLICATE_WINDOW = timedelta(minutes=10)
_MAX_REFERENCE_ATTEMPTS = 5


def generate_reference() -> str:
    """Short, human-friendly, unambiguous code such as ``KRS-7F3K9Q``."""
    return "KRS-" + "".join(secrets.choice(_REFERENCE_ALPHABET) for _ in range(6))


def find_recent_duplicate(db: Session, phone: str, message: str) -> Enquiry | None:
    """Same phone + same message in the last few minutes means an accidental double submit."""
    return db.scalars(
        select(Enquiry)
        .where(
            Enquiry.phone == phone,
            Enquiry.message == message,
            Enquiry.created_at >= utcnow() - DUPLICATE_WINDOW,
        )
        .limit(1)
    ).first()


def create_enquiry(db: Session, payload: EnquiryCreate) -> tuple[Enquiry, bool]:
    """Persist an enquiry. Returns ``(enquiry, created)``; ``created`` is False for duplicates."""
    existing = find_recent_duplicate(db, payload.phone, payload.message)
    if existing:
        return existing, False

    service = (
        db.scalars(select(Service).where(Service.slug == payload.service_slug)).first()
        if payload.service_slug
        else None
    )
    for _ in range(_MAX_REFERENCE_ATTEMPTS):
        enquiry = Enquiry(
            reference=generate_reference(),
            name=payload.name,
            phone=payload.phone,
            email=payload.email,
            service_id=service.id if service else None,
            service_name=service.name if service else None,
            message=payload.message,
        )
        db.add(enquiry)
        try:
            db.commit()
        except IntegrityError:  # reference collision: extremely rare, retry with a new code
            db.rollback()
            continue
        db.refresh(enquiry)
        return enquiry, True
    raise RuntimeError("Could not allocate a unique enquiry reference.")


def greeting_for(enquiry: Enquiry, business_name: str) -> str:
    """Pre-filled WhatsApp opener for the business to send to the customer."""
    first_name = enquiry.name.split()[0]
    about = f" about {enquiry.service_name}" if enquiry.service_name else ""
    return (
        f"Hello {first_name}, this is {business_name}. "
        f"Thank you for your enquiry{about} (ref {enquiry.reference})."
    )


def to_out(enquiry: Enquiry, business_name: str) -> EnquiryOut:
    """Serialise an enquiry including its ready-to-open WhatsApp link."""
    out = EnquiryOut.model_validate(enquiry)
    out.whatsapp_url = whatsapp_url(enquiry.phone, greeting_for(enquiry, business_name))
    return out


def _escape_like(term: str) -> str:
    return term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def list_enquiries(
    db: Session,
    *,
    business_name: str,
    status: EnquiryStatus | None,
    service_id: object | None,
    archived: str,
    q: str | None,
    page: int,
    page_size: int,
    sort: str,
) -> EnquiryPage:
    """Filtered, searchable, paginated enquiry listing."""
    conditions = []
    if archived != "all":
        conditions.append(Enquiry.is_archived.is_(archived == "true"))
    if status:
        conditions.append(Enquiry.status == status.value)
    if service_id:
        conditions.append(Enquiry.service_id == service_id)
    if q and q.strip():
        pattern = f"%{_escape_like(q.strip())}%"
        conditions.append(
            or_(
                *(
                    column.ilike(pattern, escape="\\")
                    for column in (
                        Enquiry.name,
                        Enquiry.phone,
                        Enquiry.email,
                        Enquiry.message,
                        Enquiry.reference,
                    )
                )
            )
        )
    total = db.scalar(select(func.count()).select_from(Enquiry).where(*conditions)) or 0
    order = Enquiry.created_at.asc() if sort == "oldest" else Enquiry.created_at.desc()
    rows = db.scalars(
        select(Enquiry)
        .where(*conditions)
        .order_by(order)
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    return EnquiryPage(
        items=[to_out(row, business_name) for row in rows],
        total=total,
        page=page,
        page_size=page_size,
        pages=math.ceil(total / page_size) if total else 0,
    )


def get_stats(db: Session) -> EnquiryStats:
    """Counts used by the dashboard badge and overview."""
    grouped = dict(
        db.execute(
            select(Enquiry.status, func.count())
            .where(Enquiry.is_archived.is_(False))
            .group_by(Enquiry.status)
        ).all()
    )
    by_status = {status.value: int(grouped.get(status.value, 0)) for status in EnquiryStatus}
    active = sum(by_status.values())
    archived = (
        db.scalar(select(func.count()).select_from(Enquiry).where(Enquiry.is_archived.is_(True)))
        or 0
    )
    latest_new_at = db.scalar(
        select(func.max(Enquiry.created_at)).where(
            Enquiry.is_archived.is_(False), Enquiry.status == EnquiryStatus.NEW.value
        )
    )
    return EnquiryStats(
        new=by_status[EnquiryStatus.NEW.value],
        active=active,
        archived=int(archived),
        total=active + int(archived),
        by_status=by_status,
        latest_new_at=latest_new_at,
    )


def update_enquiry(db: Session, enquiry: Enquiry, changes: EnquiryUpdate) -> Enquiry:
    """Apply a partial update (only fields the client actually sent)."""
    for field, value in changes.model_dump(exclude_unset=True).items():
        setattr(enquiry, field, value.value if isinstance(value, EnquiryStatus) else value)
    db.commit()
    db.refresh(enquiry)
    return enquiry
