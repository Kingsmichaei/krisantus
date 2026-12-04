import type { SiteData } from '../api/types'

export const ROUTES = {
  home: '/',
  services: '/services',
  service: (slug: string) => `/services/${slug}`,
  showcase: '/showcase',
  about: '/about',
  contact: '/contact',
  localPrinting: '/printing-services-surulere',
} as const

export const NAV_ITEMS = [
  { to: ROUTES.home, label: 'Home' },
  { to: ROUTES.services, label: 'Services' },
  { to: ROUTES.showcase, label: 'Our Work' },
  { to: ROUTES.about, label: 'About' },
  { to: ROUTES.contact, label: 'Contact' },
] as const

/** Every public, indexable path (used for prerendering and the sitemap). */
export function publicPaths(data: SiteData): string[] {
  return [
    ROUTES.home,
    ROUTES.services,
    ...data.services.map((s) => ROUTES.service(s.slug)),
    ROUTES.localPrinting,
    ROUTES.showcase,
    ROUTES.about,
    ROUTES.contact,
  ]
}
