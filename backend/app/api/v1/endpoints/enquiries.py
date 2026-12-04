"""Admin enquiry management (owner and staff)."""

import uuid
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Query

from app.api.deps import CurrentAdmin, DbSession, get_current_admin
from app.core.errors import NotFoundError
from app.models import Enquiry
from app.models.enums import EnquiryStatus
from app.schemas.enquiry import EnquiryOut, EnquiryPage, EnquiryStats, EnquiryUpdate
from app.services import enquiry_service, site_service

router = APIRouter(
    prefix="/admin/enquiries", tags=["admin: enquiries"], dependencies=[Depends(get_current_admin)]
)


def _get_or_404(db: DbSession, enquiry_id: uuid.UUID) -> Enquiry:
    enquiry = db.get(Enquiry, enquiry_id)
    if enquiry is None:
        raise NotFoundError("Enquiry not found.")
    return enquiry


@router.get("", response_model=EnquiryPage)
def list_enquiries(
    db: DbSession,
    status: EnquiryStatus | None = None,
    service_id: uuid.UUID | None = None,
    archived: Literal["true", "false", "all"] = "false",
    q: Annotated[str | None, Query(max_length=100)] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
    sort: Literal["newest", "oldest"] = "newest",
) -> EnquiryPage:
    business_name = site_service.get_or_create_settings(db).business_name
    return enquiry_service.list_enquiries(
        db,
        business_name=business_name,
        status=status,
        service_id=service_id,
        archived=archived,
        q=q,
        page=page,
        page_size=page_size,
        sort=sort,
    )


@router.get("/stats", response_model=EnquiryStats)
def stats(db: DbSession) -> EnquiryStats:
    return enquiry_service.get_stats(db)


@router.get("/{enquiry_id}", response_model=EnquiryOut)
def get_enquiry(enquiry_id: uuid.UUID, db: DbSession) -> EnquiryOut:
    business_name = site_service.get_or_create_settings(db).business_name
    return enquiry_service.to_out(_get_or_404(db, enquiry_id), business_name)


@router.patch("/{enquiry_id}", response_model=EnquiryOut)
def update_enquiry(
    enquiry_id: uuid.UUID, payload: EnquiryUpdate, db: DbSession, _: CurrentAdmin
) -> EnquiryOut:
    enquiry = enquiry_service.update_enquiry(db, _get_or_404(db, enquiry_id), payload)
    return enquiry_service.to_out(enquiry, site_service.get_or_create_settings(db).business_name)
