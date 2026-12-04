/**
 * Build-time prerender. Run after `vite build` (client) and `vite build --ssr` (server bundle).
 *
 * For every public route it writes a fully rendered HTML file (so Google and social crawlers see real
 * content and per-page metadata immediately), then generates sitemap.xml, robots.txt, 404.html and
 * the admin shell. Content comes from the live API; if the API is unreachable the committed snapshot
 * is used so a build never fails because of the backend.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { resolveSiteUrl } from './site-url.mjs'

const root = resolve(import.meta.dirname, '..')
const dist = join(root, 'dist')
const serverEntry = join(root, 'dist-server', 'entry-server.js')
const siteUrl = resolveSiteUrl()
const apiUrl = (process.env.VITE_API_URL ?? 'http://localhost:8000').replace(/\/+$/, '')

const escapeJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '')
const escapeXml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

async function loadData() {
  try {
    const response = await fetch(`${apiUrl}/api/v1/public/site`, { signal: AbortSignal.timeout(15_000) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    console.log(`[prerender] content loaded from API (${apiUrl})`)
    return await response.json()
  } catch (error) {
    console.warn(`[prerender] API unavailable (${error.message}); using src/content/snapshot.json`)
    return JSON.parse(await readFile(join(root, 'src/content/snapshot.json'), 'utf8'))
  }
}

function fill(template, { head = '', html = '', data = '' }) {
  return template.replace('<!--app-head-->', head).replace('<!--app-html-->', html).replace('<!--app-data-->', data)
}

async function write(relativePath, contents) {
  const target = join(dist, relativePath)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, contents)
}

const template = await readFile(join(dist, 'index.html'), 'utf8')
const { render, publicPaths } = await import(pathToFileURL(serverEntry).href)
const data = await loadData()
const dataScript = `<script>window.__SITE_DATA__=${escapeJson(data)}</script>`

// 1. Public pages
const paths = publicPaths(data)
for (const path of paths) {
  const { html, head } = render(path, data)
  const file = path === '/' ? 'index.html' : `${path.slice(1)}/index.html`
  await write(file, fill(template, { head, html, data: dataScript }))
}

// 2. 404 page (served by Vercel for unknown URLs, with a real 404 status)
const notFound = render('/this-page-does-not-exist', data)
await write('404.html', fill(template, { head: notFound.head, html: notFound.html, data: dataScript }))

// 3. Admin shell: client-rendered, never indexed
const adminHead = '<title>Admin | KRISANTUS</title>\n    <meta name="robots" content="noindex, nofollow" />'
await write('admin/index.html', fill(template, { head: adminHead }))

// 4. sitemap.xml and robots.txt
const lastmod = new Date().toISOString().slice(0, 10)
const priorities = { '/': '1.0', '/services': '0.9', '/printing-services-surulere': '0.9', '/contact': '0.8' }
if (siteUrl) {
  const urls = paths.map(
    (p) => `  <url><loc>${escapeXml(siteUrl + (p === '/' ? '/' : p))}</loc><lastmod>${lastmod}</lastmod><priority>${priorities[p] ?? '0.7'}</priority></url>`,
  )
  await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`)
} else {
  console.warn('[prerender] VITE_SITE_URL not set: sitemap.xml was NOT generated. Set it and rebuild before launch.')
}
const robots = ['User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /admin/', ...(siteUrl ? ['', `Sitemap: ${siteUrl}/sitemap.xml`] : [])]
await write('robots.txt', robots.join('\n') + '\n')

console.log(`[prerender] wrote ${paths.length} pages + 404.html, admin shell, robots.txt${siteUrl ? ', sitemap.xml' : ''}`)
