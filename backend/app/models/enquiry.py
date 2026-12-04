"""Customer enquiries."""

import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Index, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, IdMixin, TimestampMixin
from app.models.content import Service
from app.models.enums import EnquiryStatus, NotificationStatus


class Enquiry(IdMixin, TimestampMixin, Base):
    __tablename__ = "enquiries"
    __table_args__ = (
        Index("ix_enquiries_archived_status_created", "is_archived", "status", "created_at"),
        Index("ix_enquiries_created_at", "created_at"),
        Index("ix_enquiries_phone", "phone"),
    )

    reference: Mapped[str] = mapped_column(String(16), unique=True)
    name: Mapped[str] = mapped_column(String(120))
    phone: Mapped[str] = mapped_column(String(20))
    email: Mapped[str | None] = mapped_column(String(254))
    service_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("services.id", ondelete="SET NULL")
    )
    service_name: Mapped[str | None] = mapped_column(String(160))
    message: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), default=EnquiryStatus.NEW.value)
    is_archived: Mapped[bool] = mapped_column(Boolean, default=False)
    internal_notes: Mapped[str | None] = mapped_column(Text)
    notification_status: Mapped[str] = mapped_column(
        String(10), default=NotificationStatus.PENDING.value
    )
    notification_error: Mapped[str | None] = mapped_column(String(500))
    notified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    service: Mapped[Service | None] = relationship()
