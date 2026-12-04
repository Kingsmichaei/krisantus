# Google visibility: what is built, and what only the owner can do

SEO here means a solid foundation. It does **not** guarantee rankings or fast indexing.

## Built in
Unique title + description per page · canonical URLs · Open Graph/Twitter cards · `sitemap.xml` (all public pages, no admin/API) ·
`robots.txt` (blocks `/admin`) · prerendered HTML with proper `h1`→`h2` hierarchy · descriptive image `alt` text · lazy-loaded, optimised WebP ·
`LocalBusiness` JSON-LD (name, Surulere/Lagos address, area served, offer catalogue; phone, street address, hours, geo and social profiles are
added **automatically once you enter them** in Admin → Business details) · `Service`, `FAQPage`, `BreadcrumbList` JSON-LD · real 404 page ·
dedicated local page `/printing-services-surulere` · mobile-first layout.

## Owner steps (need your Google account)
1. **Search Console** → Add property (Domain via DNS TXT, or URL-prefix with the HTML tag) → verify.
2. Sitemaps → submit `https://YOUR-DOMAIN/sitemap.xml`. Then URL Inspection → *Request indexing* for the home page and key service pages.
3. **Google Business Profile** (the biggest lever for "near me" searches): create/claim the profile, category "Print shop", exact address in Surulere,
   phone, hours, photos, and put `https://YOUR-DOMAIN/` as the website. Keep name/address/phone **identical** to the website.
4. Enter the same address, phone, hours (and latitude/longitude + Google Maps link) in Admin → Business details.
5. **Analytics 4**: create a property, copy the `G-…` ID into Vercel as `VITE_GA_MEASUREMENT_ID`, redeploy. (Add a cookie notice if you target regions that require consent.)
6. Ask real customers for Google reviews. Never publish fake testimonials; the site shows that section only when you add genuine ones.
7. Check Rich Results Test on the home and a service page; review the Search Console *Pages* and *Core Web Vitals* reports after a few weeks.

## Keep improving (what moves results)
Real photos of your own work with descriptive names/alt text · a few genuinely useful pages (e.g. "How to order team jerseys") · consistent business
listings · local mentions/backlinks · fast, always-on hosting.
