import { Link } from 'react-router-dom'
import Breadcrumbs from '../components/Breadcrumbs'
import CtaBand from '../components/CtaBand'
import DataGate from '../components/DataGate'
import Picture from '../components/Picture'
import Seo from '../components/Seo'
import { ROUTES } from '../lib/routes'
import { breadcrumbJsonLd } from '../lib/structured-data'

export default function Showcase() {
  return (
    <DataGate>
      {({ showcase, services }) => (
        <>
          <Seo
            title="Our Work: Custom Jerseys, Banners & Prints | KRISANTUS"
            description="Browse examples of custom jerseys, polo shirts, tracksuits, caps, roll-up banners, posters and wedding programmes from KRISANTUS Special Collections, Surulere, Lagos."
            canonicalPath={ROUTES.showcase}
            image="/og-default.jpg"
            jsonLd={[breadcrumbJsonLd([{ name: 'Home', path: ROUTES.home }, { name: 'Our work', path: ROUTES.showcase }])]}
          />
          <section className="shell py-10 sm:py-14">
            <Breadcrumbs trail={[{ name: 'Home', path: ROUTES.home }, { name: 'Our work' }]} />
            <h1 className="h1 mt-5 max-w-3xl">Our work</h1>
            <p className="lead mt-5">Examples of the printing and customised apparel we produce. Like something? Tell us and we will make yours.</p>

            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {showcase.map((item, index) => {
                const service = services.find((s) => s.id === item.service_id)
                return (
                  <li key={item.id} className="card flex flex-col overflow-hidden">
                    <Picture
                      src={item.image_path}
                      alt={item.image_alt}
                      frame="aspect-[4/3]"
                      sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 92vw"
                      priority={index < 2}
                      className="border-b border-line"
                    />
                    <div className="flex flex-1 flex-col p-5">
                      <h2 className="text-lg font-bold">{item.title}</h2>
                      {item.description && <p className="mt-1.5 flex-1 text-sm text-ink-soft">{item.description}</p>}
                      {service && (
                        <Link to={`${ROUTES.contact}?service=${service.slug}`} className="mt-4 text-sm font-bold text-brand underline-offset-4 hover:underline">
                          Enquire about {service.name.toLowerCase()} →
                        </Link>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
          <CtaBand />
        </>
      )}
    </DataGate>
  )
}
