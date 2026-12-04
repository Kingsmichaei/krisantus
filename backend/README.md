# KRISANTUS API (FastAPI + PostgreSQL)

Independent backend for the KRISANTUS Special Collections website: public content, enquiries,
email notifications and the admin dashboard API. Full request/response shapes: [`../docs/API_CONTRACT.md`](../docs/API_CONTRACT.md).

## Local setup (no Docker needed)

```bash
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
cp .env.example .env                                     # SQLite by default for local work
alembic upgrade head                                     # create tables
python -m app.scripts.seed                               # initial services, FAQs, gallery (idempotent)
python -m app.scripts.create_admin --email you@example.com --name "Your Name" --role owner
uvicorn app.main:app --reload                            # http://127.0.0.1:8000/api/v1/docs
```

Run the tests with `pytest` and lint with `ruff check .`.

## Layout

| Path | Purpose |
| --- | --- |
| `app/main.py` | App factory, CORS, security headers, error handlers, health checks |
| `app/core/` | Settings, security (Argon2 + JWT), rate limiter, error types |
| `app/api/` | Dependencies (auth, roles) and the `v1` routers |
| `app/models/`, `app/schemas/` | SQLAlchemy 2.0 models, Pydantic schemas |
| `app/services/` | Business logic: enquiries, site bootstrap, `notification/` channels |
| `app/seed/`, `app/scripts/` | Seed content; `create_admin`, `seed`, `export_public_snapshot` |
| `alembic/` | Migrations (`alembic upgrade head`) |

## Administrators

There is no public sign-up. Create accounts with `python -m app.scripts.create_admin`
(password is prompted, or read from `ADMIN_PASSWORD`). Roles: `owner` (everything) and `staff`
(enquiries only). Passwords need 12+ characters and are stored as Argon2id hashes.

## Enquiry notifications

A submission is validated and saved first; the email is sent afterwards as a background task and
its result is stored on the enquiry (`sent` / `failed` / `skipped`). A mail failure can never lose an
enquiry. New channels (e.g. WhatsApp Business API) implement `NotificationChannel` and are added in
`app/services/notification/service.py::build_channels`.

## Environment variables

See [`.env.example`](.env.example) — every variable is documented there. Required in production:
`DATABASE_URL`, `JWT_SECRET` (32+ random chars; the app refuses to start otherwise), `CORS_ORIGINS`,
`FRONTEND_URL`, and the `SMTP_*` + `ENQUIRY_NOTIFICATION_EMAIL` settings for notifications.

## Deploying on Northflank

1. Create a **combined service** from this repo, build context `backend/`, Dockerfile `backend/Dockerfile`.
2. Port `8000` (HTTP, public). Health check path: `/api/v1/health`.
3. Add the environment variables above (`ENVIRONMENT=production`). Use a Northflank secret group for secrets.
4. The container runs `alembic upgrade head` on every start, then the API.
5. Create the first admin once with a one-off job/command: `python -m app.scripts.create_admin ...`
   and load the initial content once with `python -m app.scripts.seed`.

The rate limiter keeps its counters in memory, which is correct for a single instance. If you ever
run several instances, move the counters to a shared store.
