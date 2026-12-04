# Image assets

The nine supplied images are in `frontend/public/images/services/` (converted to WebP, never upscaled; the fire-safety poster also has a 640px variant for `srcset`).
They are served from the website itself, never from external storage. The mapping lives in the database seed (`backend/app/seed/content.py`) and can be edited in the admin.

| File | Used for |
| --- | --- |
| football-jersey, basketball-jersey | Custom Jerseys & gallery |
| polo-shirts | Branded Polo Shirts |
| tracksuit | Tracksuits & Team Wear |
| snapback-caps | Custom Caps |
| rollup-banner-red, rollup-banner-stand | Roll-up Banners |
| fire-safety-poster | Posters, Flyers & Awareness Prints |
| wedding-programme | Wedding & Event Programmes |

## ⚠ Please review before launch
Several images look like third-party product listings or designs rather than photos of KRISANTUS's own production:
- `rollup-banner-stand` shows the text **"Nocntcro"**; `rollup-banner-red` shows **"CM360 Prints online printing services"**.
- `basketball-jersey` is a Miami Heat/NBA jersey with Nike and Robinhood marks; `polo-shirts` carry "JMD" labels.
- `fire-safety-poster` carries the National Open University of Nigeria crest; `wedding-programme` names a real couple and church.
Presenting other companies' branding as your own work can mislead customers and may infringe trademarks. Replace these with photos of your own
finished jobs (or mock-ups you created) when available — swap the files in `public/images/services/` keeping the same names, or upload new ones and
edit the paths in Admin → Services / Our work gallery. Best results: 1200 px wide WebP/JPG, product on a plain background.
Original images are small (≈450–740 px), so they appear slightly soft if enlarged; the layout keeps them at or below native size.

## Future admin uploads (evaluation)
Not implemented yet. Recommended: **Cloudflare R2** (S3-compatible, generous free tier, no egress fees) or Backblaze B2, via `boto3` presigned uploads
and a small `StorageBackend` interface in the API; the admin forms already accept absolute `https://` image URLs, so adopting storage later needs no data migration.
Avoid database/BLOB storage for images.
