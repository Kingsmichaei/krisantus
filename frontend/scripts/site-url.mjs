/**
 * Resolves the public site URL used for canonical links, Open Graph and the sitemap.
 * Priority: VITE_SITE_URL → Vercel's production domain → empty (a warning is printed).
 */
export function resolveSiteUrl(env = process.env) {
  const explicit = env.VITE_SITE_URL?.trim()
  if (explicit) return explicit.replace(/\/+$/, '')
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`
  return ''
}
