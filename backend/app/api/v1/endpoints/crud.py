"""Reusable owner-only CRUD router for simple content resources."""

import uuid
from collections.abc import Callable
from typing import Any

from fastapi import APIRouter, Depends, Response, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import DbSession, require_owner
from app.core.errors import ConflictError, NotFoundError, ValidationFailedError
from app.db.base import Base

Hook = Callable[[Session, Any, Any], None]


def build_crud_router(
    *,
    prefix: str,
    tag: str,
    model: type[Base],
    schema_in: type[BaseModel],
    schema_out: type[BaseModel],
    order_by: tuple[Any, ...],
    unique_slug: bool = False,
    validate: Hook | None = None,
    guard_delete: Hook | None = None,
) -> APIRouter:
    """Create list/create/update/delete routes for ``model``.

    ``validate(db, data, current)`` may raise to reject a payload (e.g. unknown foreign key);
    ``guard_delete(db, obj, None)`` may raise to block a deletion.
    """
    router = APIRouter(prefix=prefix, tags=[f"admin: {tag}"], dependencies=[Depends(require_owner)])

    def get_or_404(db: Session, item_id: uuid.UUID) -> Any:
        obj = db.get(model, item_id)
        if obj is None:
            raise NotFoundError(f"{tag.capitalize()} not found.")
        return obj

    def check(db: Session, data: Any, current: Any | None) -> None:
        if unique_slug:
            clash = db.scalars(select(model).where(model.slug == data.slug)).first()
            if clash is not None and (current is None or clash.id != current.id):
                raise ConflictError(
                    "That slug is already in use.", fields={"slug": "Already in use."}
                )
        if validate:
            validate(db, data, current)

    def commit(db: Session) -> None:
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            raise ConflictError("The change conflicts with existing data.") from None

    @router.get("", response_model=list[schema_out])
    def list_items(db: DbSession) -> list[Any]:
        return list(db.scalars(select(model).order_by(*order_by)))

    @router.post("", response_model=schema_out, status_code=status.HTTP_201_CREATED)
    def create_item(payload: schema_in, db: DbSession) -> Any:  # type: ignore[valid-type]
        check(db, payload, None)
        obj = model(**payload.model_dump())
        db.add(obj)
        commit(db)
        db.refresh(obj)
        return obj

    @router.put("/{item_id}", response_model=schema_out)
    def replace_item(item_id: uuid.UUID, payload: schema_in, db: DbSession) -> Any:  # type: ignore[valid-type]
        obj = get_or_404(db, item_id)
        check(db, payload, obj)
        for field, value in payload.model_dump().items():
            setattr(obj, field, value)
        commit(db)
        db.refresh(obj)
        return obj

    @router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
    def delete_item(item_id: uuid.UUID, db: DbSession) -> Response:
        obj = get_or_404(db, item_id)
        if guard_delete:
            guard_delete(db, obj, None)
        db.delete(obj)
        commit(db)
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    return router


def require_existing(db: Session, model: type[Base], item_id: uuid.UUID | None, field: str) -> None:
    """Validation helper: a referenced row must exist."""
    if item_id is not None and db.get(model, item_id) is None:
        raise ValidationFailedError(
            "Referenced record does not exist.", fields={field: "Unknown reference."}
        )
