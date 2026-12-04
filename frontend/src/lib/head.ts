import { SITE_URL } from '../config'

/** Declarative description of everything a page puts in <head>. */
export type HeadModel = {
  title: string
  description?: string
  canonicalPath?: string
  image?: string
  imageAlt?: string
  noindex?: boolean
  type?: 'website' | 'article'
  jsonLd?: object[]
}

export const SEO_ATTR = 'data-seo'

export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  return SITE_URL ? `${SITE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}` : pathOrUrl
}

type Tag = { tag: 'meta'; attrs: Record<string, string> } | { tag: 'link'; attrs: Record<string, string> } | { tag: 'script'; attrs: Record<string, string>; text: string }

/** Convert a HeadModel into the concrete tags to render. Pure, shared by server and client. */
export function headTags(model: HeadModel, siteName: string): Tag[] {
  const tags: Tag[] = []
  const meta = (key: 'name' | 'property', name: string, content?: string) => {
    if (content) tags.push({ tag: 'meta', attrs: { [key]: name, content } })
  }

  meta('name', 'description', model.description)
  meta('name', 'robots', model.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large')

  const canonical = model.canonicalPath !== undefined && SITE_URL ? absoluteUrl(model.canonicalPath) : undefined
  if (canonical && !model.noindex) tags.push({ tag: 'link', attrs: { rel: 'canonical', href: canonical } })

  if (!model.noindex) {
    const image = model.image ? absoluteUrl(model.image) : undefined
    meta('property', 'og:site_name', siteName)
    meta('property', 'og:type', model.type ?? 'website')
    meta('property', 'og:locale', 'en_NG')
    meta('property', 'og:title', model.title)
    meta('property', 'og:description', model.description)
    meta('property', 'og:url', canonical)
    meta('property', 'og:image', image)
    meta('property', 'og:image:alt', image ? (model.imageAlt ?? model.title) : undefined)
    meta('name', 'twitter:card', image ? 'summary_large_image' : 'summary')
    meta('name', 'twitter:title', model.title)
    meta('name', 'twitter:description', model.description)
    meta('name', 'twitter:image', image)
  }

  for (const data of model.jsonLd ?? []) {
    tags.push({ tag: 'script', attrs: { type: 'application/ld+json' }, text: JSON.stringify(data) })
  }
  return tags
}

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Serialise tags to HTML for the prerendered document head. */
export function headToHtml(model: HeadModel, siteName: string): string {
  const attrs = (a: Record<string, string>) => Object.entries(a).map(([k, v]) => ` ${k}="${escapeAttr(v)}"`).join('')
  const body = headTags(model, siteName).map((t) =>
    t.tag === 'script'
      ? `<script${attrs(t.attrs)} ${SEO_ATTR}>${t.text.replace(/</g, '\\u003c')}</script>`
      : `<${t.tag}${attrs(t.attrs)} ${SEO_ATTR}>`,
  )
  return [`<title ${SEO_ATTR}>${escapeAttr(model.title).replace(/&quot;/g, '"')}</title>`, ...body].join('\n    ')
}

/** Replace the managed tags in the live document (client-side navigation). */
export function applyHead(model: HeadModel, siteName: string): void {
  document.title = model.title
  document.head.querySelectorAll(`[${SEO_ATTR}]`).forEach((node) => node.remove())
  for (const t of headTags(model, siteName)) {
    const el = document.createElement(t.tag)
    Object.entries(t.attrs).forEach(([k, v]) => el.setAttribute(k, v))
    if (t.tag === 'script') el.textContent = t.text
    el.setAttribute(SEO_ATTR, '')
    document.head.appendChild(el)
  }
}
