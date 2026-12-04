def test_health(client):
    assert client.get("/api/v1/health").json() == {"status": "ok"}


def test_ready_checks_database(client):
    assert client.get("/api/v1/health/ready").json() == {"status": "ok", "database": "ok"}


def test_openapi_docs_available_outside_production(client):
    assert client.get("/api/v1/docs").status_code == 200
    schema = client.get("/api/v1/openapi.json").json()
    assert "/api/v1/public/enquiries" in schema["paths"]


def test_unknown_route_uses_error_shape(client):
    response = client.get("/api/v1/nope")
    assert response.status_code == 404 and response.json()["error"]["code"] == "not_found"


def test_security_headers_and_no_store_on_admin(client, owner_headers):
    response = client.get("/api/v1/admin/enquiries", headers=owner_headers)
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["cache-control"] == "no-store"


def test_cors_allows_configured_origin_only(client):
    ok = client.options(
        "/api/v1/public/site",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "GET"},
    )
    bad = client.options(
        "/api/v1/public/site",
        headers={"Origin": "https://evil.test", "Access-Control-Request-Method": "GET"},
    )
    assert ok.headers.get("access-control-allow-origin") == "http://localhost:5173"
    assert "access-control-allow-origin" not in bad.headers
