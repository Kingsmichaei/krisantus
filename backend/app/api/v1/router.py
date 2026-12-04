"""Aggregates every v1 endpoint router."""

from fastapi import APIRouter

from app.api.v1.endpoints import auth, content, enquiries, public

api_router = APIRouter()
api_router.include_router(public.router)
api_router.include_router(auth.router)
api_router.include_router(enquiries.router)
for content_router in content.routers:
    api_router.include_router(content_router)
