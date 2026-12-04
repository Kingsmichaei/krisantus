"""String enums shared by models and schemas."""

from enum import StrEnum


class AdminRole(StrEnum):
    OWNER = "owner"
    STAFF = "staff"


class EnquiryStatus(StrEnum):
    NEW = "new"
    CONTACTED = "contacted"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class NotificationStatus(StrEnum):
    PENDING = "pending"
    SENT = "sent"
    FAILED = "failed"
    SKIPPED = "skipped"
