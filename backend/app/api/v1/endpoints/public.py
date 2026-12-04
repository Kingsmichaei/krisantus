"""Unauthenticated endpoints used by the public website."""

import logging

from fastapi import APIRouter, BackgroundTasks, Depends, Response, status

from app.api.deps import DbSession
from app.core.config import get_settings
from app.core.rate_limit import rate_limit
from app.schemas.content import SiteBootstrap
from app.schemas.enquiry import EnquiryCreate, EnquiryReceipt
from app.services import enquiry_service, site_service
from app.services.notification import notify_enquiry

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/public", tags=["public"])

RECEIPT_MESSAGE = "Thank you — your enquiry has been received. We will contact you shortly."


def _enquiry_limit() -> tuple[int, int]:
    s = get_settings()
    return s.enquiry_rate_limit, s.enquiry_rate_window_seconds


@router.get("/site", response_model=SiteBootstrap)
def get_site(response: Response, db: DbSession) -> SiteBootstrap:
    """All public content in a single cacheable response."""
    response.headers["Cache-Control"] = "public, max-age=60, stale-while-revalidate=300"
    return site_service.build_bootstrap(db)


@router.post(
    "/enquiries",
    response_model=EnquiryReceipt,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(rate_limit("enquiry", _enquiry_limit))],
)
def submit_enquiry(
    payload: EnquiryCreate, background: BackgroundTasks, db: DbSession
) -> EnquiryReceipt:
    """Validate, store, then notify the business in the background."""
    if payload.website.strip():  # honeypot: pretend success, store nothing
        logger.info("Honeypot triggered; enquiry discarded")
        return EnquiryReceipt(reference="KRS-000000", message=RECEIPT_MESSAGE)
    enquiry, created = enquiry_service.create_enquiry(db, payload)
    if created:
        background.add_task(notify_enquiry, enquiry.id)
    return EnquiryReceipt(reference=enquiry.reference, message=RECEIPT_MESSAGE)
