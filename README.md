 # KRISANTUS Special Collections — website

Printing, branding and customisation business in **Surulere, Lagos**. Monorepo with two independently deployable apps:

| Folder | What | Stack | Deploy to |
| --- | --- | --- | --- |
| `frontend/` | Public website + admin dashboard | React 19, Vite 8, Tailwind 4, React Router 7 (prerendered for SEO) | Vercel |
| `backend/` | REST API, enquiries, notifications, admin auth | FastAPI, SQLAlchemy 2, Alembic, PostgreSQL | Northflank |
| `docs/` | API contract, deployment, Google setup, asset notes | | |

**Supabase has been removed completely** (dependency, client, auth, storage, env vars). The business data now lives in
your own PostgreSQL database; the supplied images are served from the website's own files.

## Run it locally (no Docker)
```bash
# 1. API  (SQLite locally; PostgreSQL in production)
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt && cp .env.example .env
alembic upgrade head && python -m app.scripts.seed
python -m app.scripts.create_admin --email you@example.com --name "Your Name" --role owner
uvicorn app.main:app --reload            # http://127.0.0.1:8000/api/v1/docs

# 2. Website
cd ../frontend && cp .env.example .env.local && npm install
npm run dev                              # http://localhost:5173  (admin at /admin)
```
Production build: `npm run build` (type-check → client build → server bundle → prerender of all public pages,
`sitemap.xml`, `robots.txt`, `404.html`). Tests: `cd backend && pytest`.

## How it fits together
- Public pages are **prerendered to static HTML at build time** from the live API (falling back to
  `frontend/src/content/snapshot.json` if the API is down), then hydrate in the browser and quietly refresh from the API,
  so edits made in the admin show up without a rebuild. Google receives real content, titles, canonical URLs and JSON-LD.
- Customers never create accounts. They submit the enquiry form or tap WhatsApp.
- An enquiry is validated, **saved to PostgreSQL first**, then emailed to the business in a background task. A mail failure never
  loses the enquiry; the result (`sent` / `failed` / `skipped`) is stored and shown in the admin.
- Admin (`/admin`): login, dashboard, enquiry inbox (search, status filter, service filter, archive, internal notes, one-tap WhatsApp
  chat), plus owner-only editing of services, categories, gallery, FAQs, testimonials and business details. New-enquiry alerts use
  30-second polling (toast + tab-title badge). No admin sign-up exists; accounts are created from the command line.

## Go-live checklist
1. **Fill in the business details** (Admin → Business details): phone, WhatsApp number (e.g. `2348031234567`), email, street address,
   opening hours, map coordinates/link, social links. Until set, those items are simply hidden — nothing is invented.
2. **Replace placeholder photos** — see `docs/ASSETS.md` (some supplied images show other companies' branding).
3. Deploy backend + database, then frontend: `docs/DEPLOYMENT.md`.
4. Set `VITE_SITE_URL` to the real domain (canonical URLs, Open Graph and the sitemap depend on it).
5. Configure SMTP + `ENQUIRY_NOTIFICATION_EMAIL` and submit a test enquiry.
6. Create the owner account; remove any bootstrap passwords from shell history.
7. Google Search Console, Business Profile, Analytics: `docs/GOOGLE_SEO_SETUP.md`.
8. Review the service-page copy (`backend/app/seed/content.py` or the admin) — it is written conservatively, with no prices,
   turnaround times or guarantees, because none were supplied.
