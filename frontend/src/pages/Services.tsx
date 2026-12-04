import DataGate from '../components/DataGate'
import CtaBand from '../components/CtaBand'
import Seo from '../components/Seo'
import ServiceCard from '../components/ServiceCard'
import Breadcrumbs from '../components/Breadcrumbs'
import { ROUTES } from '../lib/routes'
import { breadcrumbJsonLd } from '../lib/structured-data'

export default function Services() {
  return (
    <DataGate>
      {({ categories, services, settings }) => (
        <>
          <Seo
            title="Printing & Custom Apparel Services in Lagos | KRISANTUS"
            description={`Custom jerseys, polo shirts, tracksuits, caps, roll-up banners, posters and event programmes from KRISANTUS in ${settings.area}, ${settings.city}.`}
            canonicalPath={ROUTES.services}
            image="/og-default.jpg"
            jsonLd={[breadcrumbJsonLd([{ name: 'Home', path: ROUTES.home }, { name: 'Services', path: ROUTES.services }])]}
          />
          <section className="shell pt-10 sm:pt-14">
            <Breadcrumbs trail={[{ name: 'Home', path: ROUTES.home }, { name: 'Services' }]} />
            <h1 className="h1 mt-5 max-w-3xl">Printing, branding &amp; customisation services</h1>
            <p className="lead mt-5">
              Everything we make is customised to your brief. Pick a service to see what can be personalised,
              then send an enquiry for a quote.
            </p>
          </section>

          {categories.map((category) => {
            const items = services.filter((s) => s.category_id === category.id)
            if (items.length === 0) return null
            return (
              <section key={category.id} className="shell py-10 sm:py-12" aria-labelledby={`cat-${category.slug}`}>
                <h2 id={`cat-${category.slug}`} className="h2">{category.name}</h2>
                {category.description && <p className="mt-2 max-w-2xl text-ink-soft">{category.description}</p>}
                <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((service) => (
                    <ServiceCard key={service.id} service={service} />
                  ))}
                </div>
              </section>
            )
          })}
          <div className="mt-8">
            <CtaBand title="Not sure which service you need?" text="Describe your project and we will point you in the right direction." />
          </div>
        </>
      )}
    </DataGate>
  )
}
