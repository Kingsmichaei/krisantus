"""Owner-only content management routes, assembled from the generic CRUD builder."""

from fastapi import APIRouter, Depends
from sqlalchemy import func, select

from app.api.deps import DbSession, require_owner
from app.api.v1.endpoints.crud import build_crud_router, require_existing
from app.core.errors import ConflictError
from app.models import Category, Faq, Service, ShowcaseItem, SiteSettings, Testimonial
from app.schemas import content as s
from app.services import site_service


def _service_refs(db, data, _current) -> None:
    require_existing(db, Category, data.category_id, "category_id")


def _faq_refs(db, data, _current) -> None:
    require_existing(db, Service, data.service_id, "service_id")


def _showcase_refs(db, data, _current) -> None:
    require_existing(db, Service, data.service_id, "service_id")


def _category_in_use(db, category, _unused) -> None:
    count = db.scalar(
        select(func.count()).select_from(Service).where(Service.category_id == category.id)
    )
    if count:
        raise ConflictError("This category still has services. Move or delete them first.")


categories = build_crud_router(
    prefix="/admin/categories",
    tag="category",
    model=Category,
    schema_in=s.CategoryIn,
    schema_out=s.CategoryAdmin,
    order_by=(Category.sort_order, Category.name),
    unique_slug=True,
    guard_delete=_category_in_use,
)
services = build_crud_router(
    prefix="/admin/services",
    tag="service",
    model=Service,
    schema_in=s.ServiceIn,
    schema_out=s.ServiceAdmin,
    order_by=(Service.sort_order, Service.name),
    unique_slug=True,
    validate=_service_refs,
)
faqs = build_crud_router(
    prefix="/admin/faqs",
    tag="faq",
    model=Faq,
    schema_in=s.FaqIn,
    schema_out=s.FaqAdmin,
    order_by=(Faq.sort_order, Faq.created_at),
    validate=_faq_refs,
)
testimonials = build_crud_router(
    prefix="/admin/testimonials",
    tag="testimonial",
    model=Testimonial,
    schema_in=s.TestimonialIn,
    schema_out=s.TestimonialAdmin,
    order_by=(Testimonial.sort_order, Testimonial.created_at),
)
showcase = build_crud_router(
    prefix="/admin/showcase",
    tag="showcase item",
    model=ShowcaseItem,
    schema_in=s.ShowcaseIn,
    schema_out=s.ShowcaseAdmin,
    order_by=(ShowcaseItem.sort_order, ShowcaseItem.created_at),
    validate=_showcase_refs,
)

settings_router = APIRouter(
    prefix="/admin/settings", tags=["admin: settings"], dependencies=[Depends(require_owner)]
)


@settings_router.get("", response_model=s.SettingsPublic)
def get_settings_row(db: DbSession) -> SiteSettings:
    return site_service.get_or_create_settings(db)


@settings_router.put("", response_model=s.SettingsPublic)
def update_settings_row(payload: s.SettingsIn, db: DbSession) -> SiteSettings:
    row = site_service.get_or_create_settings(db)
    for field, value in payload.model_dump().items():
        setattr(row, field, value)
    db.commit()
    db.refresh(row)
    return row


routers = [categories, services, faqs, testimonials, showcase, settings_router]
