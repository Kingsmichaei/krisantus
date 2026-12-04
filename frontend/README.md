# KRISANTUS frontend

React 19 + Vite + Tailwind 4 + React Router. Public pages are prerendered at build time (`scripts/prerender.mjs`); the admin area (`/admin`) is a lazy-loaded client app.

```bash
cp .env.example .env.local   # set VITE_API_URL
npm install && npm run dev   # development
npm run build                # type-check, build, prerender, sitemap, robots
npm run lint
```
Structure: `src/api` (typed client) · `src/context` (site data, auth) · `src/components` · `src/pages` (+ `pages/admin`) · `src/lib` (SEO/JSON-LD helpers) · `scripts/` (build tooling) · `public/images` (supplied photos).
See the root README and `docs/` for deployment and SEO.
