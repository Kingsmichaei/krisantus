import type { Faq, Service, SiteData, SiteSettings } from '../api/types'
import { absoluteUrl } from './head'
import { ROUTES } from './routes'

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/**
 * Schema.org LocalBusiness. Every property is conditional on verified data being present in the
 * business settings, so nothing is ever invented.
 */
export function localBusinessJsonLd(settings: SiteSettings, services: Service[], images: string[]): object {
  const sameAs = Object.values(settings.social_links)
  const hours = settings.opening_hours
    .filter((h) => !h.closed && h.opens && h.closes && DAY_NAMES.includes(h.day))
    .map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.day, opens: h.opens, closes: h.closes }))

  const address = {
    '@type': 'PostalAddress',
    ...(settings.address_line && { streetAddress: settings.address_line }),
    addressLocality: settings.area,
    addressRegion: settings.state,
    ...(settings.postal_code && { postalCode: settings.postal_code }),
    addressCountry: settings.country,
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': absoluteUrl(`${ROUTES.home}#business`),
    name: settings.legal_name ?? settings.business_name,
    url: absoluteUrl(ROUTES.home),
    ...(settings.description && { description: settings.description }),
    ...(settings.phone && { telephone: settings.phone }),
    ...(settings.email && { email: settings.email }),
    ...(images.length > 0 && { image: images.map(absoluteUrl) }),
    address,
    ...(settings.latitude !== null && settings.longitude !== null && {
      geo: { '@type': 'GeoCoordinates', latitude: settings.latitude, longitude: settings.longitude },
    }),
    ...(settings.google_maps_url && { hasMap: settings.google_maps_url }),
    areaServed: [
      { '@type': 'City', name: settings.city },
      { '@type': 'AdministrativeArea', name: `${settings.area}, ${settings.city}` },
    ],
    ...(hours.length > 0 && { openingHoursSpecification: hours }),
    ...(sameAs.length > 0 && { sameAs }),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${settings.business_name} services`,
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.name, url: absoluteUrl(ROUTES.service(s.slug)) },
      })),
    },
  }
}

export function serviceJsonLd(service: Service, data: SiteData): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.summary,
    url: absoluteUrl(ROUTES.service(service.slug)),
    image: absoluteUrl(service.image_path),
    provider: { '@id': absoluteUrl(`${ROUTES.home}#business`), '@type': 'LocalBusiness', name: data.settings.business_name },
    areaServed: { '@type': 'City', name: data.settings.city },
  }
}

export function faqJsonLd(faqs: Faq[]): object | null {
  if (faqs.length === 0) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }
}

export function breadcrumbJsonLd(trail: { name: string; path: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}
