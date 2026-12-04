# Deployment

Order: **database → backend → create admin + seed → frontend → connect CORS**.

## 1. PostgreSQL (Neon or any provider)
Create a database and copy the connection string (`postgresql://user:pass@host/db?sslmode=require`).
**Free-tier risk:** Neon's free compute suspends when idle (first request after idle takes a few seconds) and has usage limits;
this is the kind of pause that hit Supabase. For a business that must always answer enquiries use a paid plan (or disable
scale-to-zero) and enable backups.

## 2. Backend on Northflank
- New *combined service* from the repo: build context `backend/`, Dockerfile `backend/Dockerfile`, public HTTP port `8000`.
- Health check path: `/api/v1/health` (readiness incl. DB: `/api/v1/health/ready`).
- Environment (use a secret group): `ENVIRONMENT=production`, `DATABASE_URL`, `JWT_SECRET` (`python -c "import secrets;print(secrets.token_urlsafe(48))"`),
  `CORS_ORIGINS=https://your-domain` (exact origin, comma-separate extras), `FRONTEND_URL=https://your-domain`,
  `SMTP_HOST/PORT/USERNAME/PASSWORD/SMTP_FROM`, `ENQUIRY_NOTIFICATION_EMAIL`. Full list: `backend/.env.example`.
- Migrations run automatically on every start (`scripts/start.sh` → `alembic upgrade head`).
- Run once from a Northflank job/shell: `python -m app.scripts.seed` and `python -m app.scripts.create_admin --email … --name … --role owner`.
- Keep **one instance** (rate limiter is in memory). Free/sandbox plans may sleep; use an always-on plan for production.
- Free SMTP options: Brevo, Zoho, Gmail app password. Check provider daily limits.

## 3. Frontend on Vercel
- Import the repo, **Root Directory `frontend`**; framework preset "Other"/Vite (`vercel.json` supplies build + rewrites).
- Env vars: `VITE_API_URL=https://<your-northflank-api-url>`, `VITE_SITE_URL=https://your-domain`, optional `VITE_GA_MEASUREMENT_ID`.
- The build calls the API to prerender pages, so **deploy the backend (with seeded content) first**. If unreachable, the build falls back to the committed snapshot.
- After changing content in the admin, pages update in visitors' browsers within about a minute. Static HTML (what Google first sees) refreshes on the
  next deploy — trigger a redeploy (Vercel deploy hook) after big content/SEO edits.

## 4. Domain and HTTPS
Add the domain in Vercel (HTTPS is automatic); optionally add an API subdomain in Northflank. Then update `CORS_ORIGINS`/`FRONTEND_URL`.
Redirect `www` ↔ apex to a single canonical host in Vercel's domain settings.

## Remaining production risks (honest list)
- Free tiers of database/backend/email may pause or limit usage — use paid always-on plans for the API and database.
- Rate limiting is per-process memory (correct for one instance only).
- Admin session token lives in `sessionStorage` for 60 minutes, then login is required again (no refresh tokens).
- Admin cannot upload images yet (see `docs/ASSETS.md`).
- Email via SMTP only; WhatsApp Business notifications are an extension point, not implemented.
