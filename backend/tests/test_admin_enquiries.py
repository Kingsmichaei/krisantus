from sqlalchemy import select

from app.models import Enquiry
from tests.conftest import VALID_ENQUIRY

BASE = "/api/v1/admin/enquiries"


def _make(client, n, **overrides):
    for i in range(n):
        client.post(
            "/api/v1/public/enquiries",
            json={
                **VALID_ENQUIRY,
                "name": f"Customer {i}",
                "phone": f"080300000{i:02d}",
                "message": f"Message number {i} about jerseys",
                **overrides,
            },
        )


def test_staff_can_list_and_see_whatsapp_link(client, staff_headers):
    _make(client, 2)
    body = client.get(BASE, headers=staff_headers).json()
    assert body["total"] == 2 and body["pages"] == 1
    item = body["items"][0]
    assert item["whatsapp_url"].startswith("https://wa.me/234803")
    assert "Customer" in item["whatsapp_url"] or "Hello" in item["whatsapp_url"]


def test_pagination_and_sorting(client, staff_headers):
    _make(client, 5)
    page1 = client.get(BASE, headers=staff_headers, params={"page_size": 2}).json()
    page3 = client.get(BASE, headers=staff_headers, params={"page_size": 2, "page": 3}).json()
    assert (page1["total"], page1["pages"], len(page1["items"]), len(page3["items"])) == (
        5,
        3,
        2,
        1,
    )
    newest = client.get(BASE, headers=staff_headers).json()["items"][0]["name"]
    oldest = client.get(BASE, headers=staff_headers, params={"sort": "oldest"}).json()["items"][0][
        "name"
    ]
    assert newest == "Customer 4" and oldest == "Customer 0"
    assert client.get(BASE, headers=staff_headers, params={"page_size": 500}).status_code == 422


def test_search_matches_fields_case_insensitively_and_escapes_wildcards(client, staff_headers):
    _make(client, 3)
    assert client.get(BASE, headers=staff_headers, params={"q": "CUSTOMER 1"}).json()["total"] == 1
    assert client.get(BASE, headers=staff_headers, params={"q": "08030000002"}).json()["total"] == 1
    assert client.get(BASE, headers=staff_headers, params={"q": "%"}).json()["total"] == 0


def test_status_and_service_filters(client, staff_headers, seeded):
    _make(client, 2, service_slug="custom-caps")
    first = client.get(BASE, headers=staff_headers).json()["items"][0]
    client.patch(f"{BASE}/{first['id']}", headers=staff_headers, json={"status": "contacted"})
    assert (
        client.get(BASE, headers=staff_headers, params={"status": "contacted"}).json()["total"] == 1
    )
    assert client.get(BASE, headers=staff_headers, params={"status": "new"}).json()["total"] == 1
    assert (
        client.get(BASE, headers=staff_headers, params={"service_id": first["service_id"]}).json()[
            "total"
        ]
        == 2
    )


def test_update_status_notes_and_archive_flow(client, staff_headers):
    _make(client, 1)
    enquiry_id = client.get(BASE, headers=staff_headers).json()["items"][0]["id"]
    updated = client.patch(
        f"{BASE}/{enquiry_id}",
        headers=staff_headers,
        json={"status": "in_progress", "internal_notes": "Called, awaiting logo"},
    ).json()
    assert (
        updated["status"] == "in_progress" and updated["internal_notes"] == "Called, awaiting logo"
    )
    client.patch(f"{BASE}/{enquiry_id}", headers=staff_headers, json={"is_archived": True})
    assert client.get(BASE, headers=staff_headers).json()["total"] == 0
    assert client.get(BASE, headers=staff_headers, params={"archived": "true"}).json()["total"] == 1
    assert client.get(BASE, headers=staff_headers, params={"archived": "all"}).json()["total"] == 1
    # partial update must not wipe other fields
    assert (
        client.get(f"{BASE}/{enquiry_id}", headers=staff_headers).json()["internal_notes"]
        == "Called, awaiting logo"
    )


def test_invalid_status_and_unknown_id(client, staff_headers):
    _make(client, 1)
    enquiry_id = client.get(BASE, headers=staff_headers).json()["items"][0]["id"]
    assert (
        client.patch(
            f"{BASE}/{enquiry_id}", headers=staff_headers, json={"status": "bogus"}
        ).status_code
        == 422
    )
    missing = client.get(f"{BASE}/00000000-0000-0000-0000-000000000000", headers=staff_headers)
    assert missing.status_code == 404 and missing.json()["error"]["code"] == "not_found"


def test_stats(client, staff_headers):
    _make(client, 3)
    ids = [i["id"] for i in client.get(BASE, headers=staff_headers).json()["items"]]
    client.patch(f"{BASE}/{ids[0]}", headers=staff_headers, json={"status": "completed"})
    client.patch(f"{BASE}/{ids[1]}", headers=staff_headers, json={"is_archived": True})
    stats = client.get(f"{BASE}/stats", headers=staff_headers).json()
    assert (stats["new"], stats["active"], stats["archived"], stats["total"]) == (1, 2, 1, 3)
    assert stats["by_status"]["completed"] == 1 and stats["latest_new_at"] is not None


def test_stats_empty(client, staff_headers):
    stats = client.get(f"{BASE}/stats", headers=staff_headers).json()
    assert stats["new"] == 0 and stats["latest_new_at"] is None


def test_enquiries_are_never_hard_deleted_via_api(client, staff_headers, db):
    _make(client, 1)
    enquiry_id = client.get(BASE, headers=staff_headers).json()["items"][0]["id"]
    assert client.delete(f"{BASE}/{enquiry_id}", headers=staff_headers).status_code == 405
    assert db.scalars(select(Enquiry)).one()
