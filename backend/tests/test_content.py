from sqlalchemy import func, select

from app.models import Category, Faq, Service, ShowcaseItem, SiteSettings
from app.models import Testimonial as TestimonialModel
from app.seed import seed_database

ADMIN = "/api/v1/admin"


def _service_payload(category_id, **kw):
    return {
        "category_id": category_id,
        "slug": "new-service",
        "name": "New Service",
        "summary": "A summary",
        "image_path": "/images/services/x.webp",
        **kw,
    }


def test_public_site_on_empty_database_returns_safe_defaults(client):
    body = client.get("/api/v1/public/site").json()
    assert body["settings"]["business_name"] == "KRISANTUS Special Collections"
    assert body["settings"]["area"] == "Surulere" and body["settings"]["city"] == "Lagos"
    assert body["settings"]["phone"] is None and body["settings"]["opening_hours"] == []
    assert body["services"] == [] and body["testimonials"] == []


def test_public_site_shape_and_cache_header(client, seeded):
    response = client.get("/api/v1/public/site")
    body = response.json()
    assert "max-age=60" in response.headers["cache-control"]
    assert set(body) == {"settings", "categories", "services", "faqs", "testimonials", "showcase"}
    assert len(body["services"]) == 7 and len(body["showcase"]) == 9 and body["testimonials"] == []
    service = body["services"][0]
    assert "is_active" not in service and service["image_path"].startswith("/images/")


def test_public_site_hides_inactive(client, db, seeded):
    db.query(Service).filter_by(slug="custom-caps").update({"is_active": False})
    db.commit()
    slugs = [s["slug"] for s in client.get("/api/v1/public/site").json()["services"]]
    assert "custom-caps" not in slugs and len(slugs) == 6


def test_staff_forbidden_on_content_but_owner_allowed(client, staff_headers, owner_headers, seeded):
    for path in ("services", "categories", "faqs", "testimonials", "showcase", "settings"):
        assert client.get(f"{ADMIN}/{path}", headers=staff_headers).status_code == 403, path
        assert client.get(f"{ADMIN}/{path}", headers=owner_headers).status_code == 200, path


def test_service_crud_and_slug_conflict(client, owner_headers, db, seeded):
    category_id = str(db.scalars(select(Category)).first().id)
    created = client.post(
        f"{ADMIN}/services", headers=owner_headers, json=_service_payload(category_id)
    )
    assert created.status_code == 201 and created.json()["is_active"] is True
    assert "created_at" in created.json()
    service_id = created.json()["id"]
    dup = client.post(
        f"{ADMIN}/services", headers=owner_headers, json=_service_payload(category_id)
    )
    assert dup.status_code == 409 and dup.json()["error"]["code"] == "conflict"
    updated = client.put(
        f"{ADMIN}/services/{service_id}",
        headers=owner_headers,
        json=_service_payload(category_id, name="Renamed", is_active=False),
    )
    assert updated.json()["name"] == "Renamed" and updated.json()["is_active"] is False
    assert (
        client.put(
            f"{ADMIN}/services/{service_id}",
            headers=owner_headers,
            json=_service_payload(category_id),
        ).status_code
        == 200
    )  # own slug is fine
    assert client.delete(f"{ADMIN}/services/{service_id}", headers=owner_headers).status_code == 204
    assert client.delete(f"{ADMIN}/services/{service_id}", headers=owner_headers).status_code == 404


def test_service_validation(client, owner_headers, db, seeded):
    category_id = str(db.scalars(select(Category)).first().id)
    for bad in (
        {"slug": "Bad Slug"},
        {"image_path": "javascript:alert(1)"},
        {"image_path": "//evil.test/x.png"},
        {"features": ["x"] * 13},
    ):
        response = client.post(
            f"{ADMIN}/services", headers=owner_headers, json=_service_payload(category_id, **bad)
        )
        assert response.status_code == 422, bad
    unknown = client.post(
        f"{ADMIN}/services",
        headers=owner_headers,
        json=_service_payload("00000000-0000-0000-0000-000000000000"),
    )
    assert unknown.status_code == 422 and "category_id" in unknown.json()["error"]["fields"]


def test_category_with_services_cannot_be_deleted(client, owner_headers, db, seeded):
    category = db.scalars(select(Category).where(Category.slug == "custom-apparel")).one()
    assert (
        client.delete(f"{ADMIN}/categories/{category.id}", headers=owner_headers).status_code == 409
    )
    empty = client.post(
        f"{ADMIN}/categories", headers=owner_headers, json={"slug": "empty", "name": "Empty"}
    ).json()
    assert (
        client.delete(f"{ADMIN}/categories/{empty['id']}", headers=owner_headers).status_code == 204
    )


def test_faq_testimonial_showcase_crud(client, owner_headers, seeded):
    faq = client.post(
        f"{ADMIN}/faqs", headers=owner_headers, json={"question": "Why?", "answer": "Because."}
    )
    assert faq.status_code == 201
    testimonial = client.post(
        f"{ADMIN}/testimonials",
        headers=owner_headers,
        json={"author_name": "Real Customer", "quote": "Great work on our jerseys."},
    )
    assert testimonial.status_code == 201
    assert len(client.get("/api/v1/public/site").json()["testimonials"]) == 1
    showcase = client.post(
        f"{ADMIN}/showcase",
        headers=owner_headers,
        json={"title": "New work", "image_path": "https://cdn.example.com/a.webp"},
    )
    assert showcase.status_code == 201
    assert (
        client.delete(f"{ADMIN}/faqs/{faq.json()['id']}", headers=owner_headers).status_code == 204
    )


def test_settings_update_normalises_and_validates(client, owner_headers):
    payload = {
        "business_name": "KRISANTUS Special Collections",
        "whatsapp_number": "+234 803 123 4567",
        "phone": "0803 123 4567",
        "email": "hello@example.com",
        "address_line": "1 Example Street",
        "latitude": 6.5,
        "longitude": 3.35,
        "opening_hours": [
            {"day": "Monday", "opens": "09:00", "closes": "18:00"},
            {"day": "Sunday", "closed": True},
        ],
        "social_links": {"instagram": "https://instagram.com/example"},
    }
    response = client.put(f"{ADMIN}/settings", headers=owner_headers, json=payload)
    assert response.status_code == 200 and response.json()["whatsapp_number"] == "2348031234567"
    assert (
        client.get("/api/v1/public/site").json()["settings"]["address_line"] == "1 Example Street"
    )
    for bad in (
        {"whatsapp_number": "12"},
        {"latitude": 123},
        {"opening_hours": [{"day": "Monday", "opens": "9am"}]},
        {"social_links": {"myspace": "https://x.test"}},
        {"social_links": {"x": "http://insecure.test"}},
    ):
        assert (
            client.put(
                f"{ADMIN}/settings", headers=owner_headers, json={**payload, **bad}
            ).status_code
            == 422
        ), bad


def test_seed_is_idempotent_and_preserves_owner_edits(db):
    seed_database(db)
    counts = {
        m: db.scalar(select(func.count()).select_from(m))
        for m in (Category, Service, Faq, ShowcaseItem, SiteSettings, TestimonialModel)
    }
    assert counts[Service] == 7 and counts[SiteSettings] == 1 and counts[TestimonialModel] == 0
    db.scalars(select(SiteSettings)).one().phone = "08000000000"
    db.scalars(select(Service).where(Service.slug == "custom-caps")).one().name = "Owner Edited"
    db.commit()
    report = seed_database(db)
    assert report.created == 0 and report.updated == 0
    assert {m: db.scalar(select(func.count()).select_from(m)) for m in counts} == counts
    assert db.scalars(select(SiteSettings)).one().phone == "08000000000"
    assert (
        db.scalars(select(Service).where(Service.slug == "custom-caps")).one().name
        == "Owner Edited"
    )
    seed_database(db, force=True)
    db.expire_all()
    assert (
        db.scalars(select(Service).where(Service.slug == "custom-caps")).one().name == "Custom Caps"
    )
    assert (
        db.scalars(select(SiteSettings)).one().phone == "08000000000"
    )  # settings never overwritten


def test_seed_does_not_invent_business_details(db):
    seed_database(db)
    row = db.scalars(select(SiteSettings)).one()
    for field in (
        "phone",
        "whatsapp_number",
        "email",
        "address_line",
        "postal_code",
        "latitude",
        "longitude",
        "google_maps_url",
    ):
        assert getattr(row, field) is None, field
    assert row.opening_hours == [] and row.social_links == {}
