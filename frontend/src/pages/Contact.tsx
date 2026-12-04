import type { ReactNode } from 'react'
import type { SiteSettings } from '../api/types'
import Breadcrumbs from '../components/Breadcrumbs'
import DataGate from '../components/DataGate'
import EnquiryForm from '../components/EnquiryForm'
import Seo from '../components/Seo'
import { ROUTES } from '../lib/routes'
import { breadcrumbJsonLd, localBusinessJsonLd } from '../lib/structured-data'
import { whatsappLink } from '../lib/whatsapp'

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{label}</dt>
      <dd className="mt-1 text-[0.97rem]">{children}</dd>
    </div>
  )
}

function mapLinks(s: SiteSettings): { embed: string | null; directions: string | null } {
  const hasCoords = s.latitude !== null && s.longitude !== null
  return {
    embed: hasCoords ? `https://www.google.com/maps?q=${s.latitude},${s.longitude}&z=16&output=embed` : null,
    directions:
      s.google_maps_url ?? (hasCoords ? `https://www.google.com/maps/search/?api=1&query=${s.latitude},${s.longitude}` : null),
  }
}

export default function Contact() {
  return (
    <DataGate>
      {({ settings: s, services, showcase }) => {
        const wa = whatsappLink(s)
        const { embed, directions } = mapLinks(s)
        const hours = s.opening_hours.filter((h) => h.closed || (h.opens && h.closes))
        return (
          <>
            <Seo
              title="Contact & Location | KRISANTUS Surulere, Lagos"
              description={`Contact KRISANTUS Special Collections in ${s.area}, ${s.city}. Send an enquiry for custom jerseys, banners, caps, posters and more, or message us on WhatsApp.`}
              canonicalPath={ROUTES.contact}
              image="/og-default.jpg"
              jsonLd={[
                localBusinessJsonLd(s, services, showcase.slice(0, 4).map((i) => i.image_path)),
                breadcrumbJsonLd([{ name: 'Home', path: ROUTES.home }, { name: 'Contact', path: ROUTES.contact }]),
              ]}
            />
            <section className="shell py-10 sm:py-14">
              <Breadcrumbs trail={[{ name: 'Home', path: ROUTES.home }, { name: 'Contact' }]} />
              <h1 className="h1 mt-5 max-w-3xl">Contact &amp; location</h1>
              <p className="lead mt-4">
                Tell us about your project and we will get back to you with details and a quote.
              </p>

              <div className="mt-10 grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
                <EnquiryForm />

                <aside className="space-y-6" aria-label="Business details">
                  <div className="card p-6">
                    <h2 className="text-xl font-bold">{s.legal_name ?? s.business_name}</h2>
                    <dl className="mt-5 space-y-4">
                      <DetailRow label="Location">
                        <address className="not-italic">
                          {s.address_line && <>{s.address_line}<br /></>}
                          {s.area}, {s.city}{s.postal_code ? ` ${s.postal_code}` : ''}, Nigeria
                        </address>
                      </DetailRow>
                      {s.phone && (
                        <DetailRow label="Phone">
                          <a href={`tel:${s.phone.replace(/\s/g, '')}`} className="font-semibold hover:text-brand hover:underline">{s.phone}</a>
                        </DetailRow>
                      )}
                      {wa && (
                        <DetailRow label="WhatsApp">
                          <a href={wa} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0e6f3a] hover:underline">Start a WhatsApp chat</a>
                        </DetailRow>
                      )}
                      {s.email && (
                        <DetailRow label="Email">
                          <a href={`mailto:${s.email}`} className="font-semibold hover:text-brand hover:underline">{s.email}</a>
                        </DetailRow>
                      )}
                      {hours.length > 0 && (
                        <DetailRow label="Opening hours">
                          <ul className="space-y-0.5 text-sm">
                            {hours.map((h) => (
                              <li key={h.day} className="flex justify-between gap-6">
                                <span>{h.day}</span>
                                <span>{h.closed ? 'Closed' : `${h.opens} – ${h.closes}`}</span>
                              </li>
                            ))}
                          </ul>
                        </DetailRow>
                      )}
                    </dl>
                    {directions && (
                      <a href={directions} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm mt-6">
                        Get directions
                      </a>
                    )}
                  </div>

                  {embed && (
                    <div className="card overflow-hidden">
                      <iframe
                        title={`Map showing ${s.business_name} in ${s.area}, ${s.city}`}
                        src={embed}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="aspect-[4/3] w-full border-0"
                      />
                    </div>
                  )}
                </aside>
              </div>
            </section>
          </>
        )
      }}
    </DataGate>
  )
}
