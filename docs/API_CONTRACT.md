# KRISANTUS API contract (v1)

Base path: `/api/v1`. JSON only. `snake_case` fields. IDs are UUID strings. Datetimes are ISO‑8601 UTC.
Seeded rows use **deterministic UUIDs** (`uuid5(NAMESPACE, slug)`) so a static snapshot and the live DB agree.

## Error shape (every non-2xx)
```json
{ "error": { "code": "validation_error", "message": "Human readable", "fields": { "phone": "Enter a valid phone number" } } }
```
`fields` only for validation errors (422). Codes: `validation_error`, `unauthorized` (401), `forbidden` (403), `not_found` (404),
`conflict` (409), `rate_limited` (429, with `Retry-After` header), `server_error` (500).

## Health
- `GET /health` → `{ "status": "ok" }`
- `GET /health/ready` → `{ "status": "ok", "database": "ok" }` or 503 `{ "status": "unavailable", "database": "error" }`

## Public (no auth)
### `GET /public/site`
Returns everything the public site needs in one request. `Cache-Control: public, max-age=60, stale-while-revalidate=300`.
```json
{
  "settings": SiteSettings,
  "categories": [Category],
  "services": [Service],        // is_active only, ordered by sort_order
  "faqs": [Faq],                // is_active only
  "testimonials": [Testimonial],// is_active only (may be empty — never seed fake reviews)
  "showcase": [ShowcaseItem]    // is_active only
}
```
### `POST /public/enquiries` (rate limited: 5 / hour / IP by default, configurable)
Request:
```json
{ "name": "str 2-120", "phone": "str", "email": "optional email|null", "service_slug": "optional slug|null",
  "message": "str 10-3000", "website": "" }
```
`website` is a honeypot: if non-empty return a normal 201 but store nothing.
Phone: strip spaces/dashes/brackets; must match `^\+?\d{7,15}$`. Message: reject > 2 URLs. Duplicate (same normalised phone + same message within 10 min) → return the original 201 body, do not create another row.
Response 201: `{ "reference": "KRS-7F3K9Q", "message": "Thank you — your enquiry has been received. We will contact you shortly." }`
Behaviour: validate → insert (commit) → schedule notification as a FastAPI BackgroundTask (own DB session). Notification failure never affects the response or the saved row.

## Auth
- `POST /auth/login` `{ "email", "password" }` → `{ "access_token", "token_type": "bearer", "expires_in": 3600, "user": AdminUser }`. 401 generic message. Rate limited (10 / 15 min / IP).
- `GET /auth/me` → `AdminUser`
- `POST /auth/change-password` `{ "current_password", "new_password" }` → 204. New password min 12 chars.
No public registration endpoint exists. Admins are created with `python -m app.scripts.create_admin`.

`AdminUser`: `{ id, email, full_name, role: "owner"|"staff", last_login_at }`

## Admin — Bearer JWT required
Role rules: **staff** and **owner** may use enquiry endpoints. Only **owner** may use content/settings endpoints (403 for staff).

### Enquiries
- `GET /admin/enquiries?status=&service_id=&archived=false&q=&page=1&page_size=20&sort=newest`
  - `status`: new|contacted|in_progress|completed|cancelled (optional)
  - `archived`: `false` (default) | `true` | `all`
  - `q`: case-insensitive substring over name, phone, email, message, reference
  - `sort`: newest (default) | oldest
  - page_size max 100
  - → `{ "items": [Enquiry], "total": 0, "page": 1, "page_size": 20, "pages": 0 }`
- `GET /admin/enquiries/stats` → `{ "new": 3, "active": 10, "archived": 4, "total": 14, "by_status": {"new":3,"contacted":2,"in_progress":1,"completed":4,"cancelled":0}, "latest_new_at": iso|null }` (`active` = not archived; `by_status` counts non-archived)
- `GET /admin/enquiries/{id}` → `Enquiry`
- `PATCH /admin/enquiries/{id}` `{ "status"?, "internal_notes"?, "is_archived"? }` → `Enquiry`

`Enquiry`: `{ id, reference, name, phone, email|null, service_id|null, service_name|null, message, status, is_archived, internal_notes|null, whatsapp_url|null, notification_status: "pending"|"sent"|"failed"|"skipped", notification_error|null, created_at, updated_at }`
`whatsapp_url` = `https://wa.me/<intl digits>?text=<urlencoded greeting using the customer's first name and service>`. Nigerian numbers starting `0` (11 digits) become `234…`; leading `+` stripped; `00` prefix stripped.

### Content (owner only) — full-replace `PUT`
`GET /admin/<res>` lists (includes inactive, no pagination needed except none), `POST` create → 201 returns the object, `PUT /{id}` replaces all editable fields, `DELETE /{id}` → 204.
Resources: `categories`, `services`, `faqs`, `testimonials`, `showcase`. Settings: `GET /admin/settings`, `PUT /admin/settings`.
Admin objects = the public object **plus** `is_active` (where applicable), `created_at`, `updated_at`. Slugs must be unique (409 `conflict`) and match `^[a-z0-9]+(?:-[a-z0-9]+)*$`.
Deleting a category that still has services → 409.

## Object shapes
```text
SiteSettings { business_name, legal_name|null, tagline|null, description|null, phone|null, whatsapp_number|null (digits only, intl e.g. "2348012345678"),
  email|null, address_line|null, area ("Surulere"), city ("Lagos"), state ("Lagos"), country ("NG"), postal_code|null, latitude|null, longitude|null,
  google_maps_url|null, opening_hours: [ { day: "Monday", opens: "09:00"|null, closes: "18:00"|null, closed: bool } ] ([] when unknown),
  social_links: { instagram?, facebook?, tiktok?, x?, youtube? } (urls), whatsapp_default_message|null, updated_at }
Category     { id, slug, name, description|null, sort_order }
Service      { id, category_id, slug, name, summary, description (plain text, paragraphs separated by a blank line), features: [str], price_info|null,
               image_path, image_alt, meta_title|null, meta_description|null, is_featured, sort_order }
Faq          { id, question, answer, service_id|null, sort_order }
Testimonial  { id, author_name, author_context|null, quote, sort_order }
ShowcaseItem { id, title, description|null, image_path, image_alt, service_id|null, sort_order }
```
`image_path` is either a site-relative path (`/images/services/custom-jerseys.webp`, served by the frontend) or an absolute https URL (future uploads).

## Not in scope
Customer accounts, live chat, Redis, object-storage uploads (documented as a future option).
