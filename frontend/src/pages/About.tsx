import { Link } from 'react-router-dom'
import Breadcrumbs from '../components/Breadcrumbs'
import CtaBand from '../components/CtaBand'
import DataGate from '../components/DataGate'
import Seo from '../components/Seo'
import { ROUTES } from '../lib/routes'
import { breadcrumbJsonLd, localBusinessJsonLd } from '../lib/structured-data'

export default function About() {
  return (
    <DataGate>
      {({ settings, categories, services, showcase }) => (
        <>
          <Seo
            title="About KRISANTUS Special Collections | Surulere, Lagos"
            description={`KRISANTUS Special Collections is a printing, branding and customisation business in ${settings.area}, ${settings.city}. Learn what we make and how to order.`}
            canonicalPath={ROUTES.about}
            image="/og-default.jpg"
            jsonLd={[
              localBusinessJsonLd(settings, services, showcase.slice(0, 4).map((i) => i.image_path)),
              breadcrumbJsonLd([{ name: 'Home', path: ROUTES.home }, { name: 'About', path: ROUTES.about }]),
            ]}
          />
          <section className="shell py-10 sm:py-14">
            <Breadcrumbs trail={[{ name: 'Home', path: ROUTES.home }, { name: 'About' }]} />
            <h1 className="h1 mt-5 max-w-3xl">About KRISANTUS Special Collections</h1>
            <div className="prose-copy mt-6">
              <p className="lead">
                {settings.description ??
                  `KRISANTUS Special Collections is a printing, branding and customisation business based in ${settings.area}, ${settings.city}.`}
              </p>
              <p>
                We help individuals, businesses, schools, churches, clubs and event organisers turn an idea into
                something they can hold: a team jersey with every name and number, a polo shirt with your logo,
                a roll-up banner for your shop, or a programme for the biggest day of your family’s year.
              </p>
              <p>
                Every order starts with a conversation. You tell us what you need, we advise on what works best,
                and we confirm the details and a quote with you before production.
              </p>
            </div>
          </section>

          <section className="bg-paper-deep py-12 md:py-16" aria-labelledby="about-what">
            <div className="shell">
              <h2 id="about-what" className="h2">What we do</h2>
              <div className="mt-7 grid gap-6 md:grid-cols-3">
                {categories.map((category) => (
                  <div key={category.id} className="card p-6">
                    <h3 className="text-xl font-bold">{category.name}</h3>
                    {category.description && <p className="mt-2 text-sm text-ink-soft">{category.description}</p>}
                    <ul className="mt-4 space-y-1.5 text-sm">
                      {services.filter((s) => s.category_id === category.id).map((s) => (
                        <li key={s.id}>
                          <Link to={ROUTES.service(s.slug)} className="font-semibold text-brand hover:underline">{s.name}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="shell py-12 md:py-16">
            <h2 className="h2">Find us in {settings.area}, {settings.city}</h2>
            <p className="lead mt-3">
              We are based in {settings.area}, {settings.city}, Nigeria.{' '}
              <Link to={ROUTES.contact} className="font-bold text-brand hover:underline">See our contact and location details</Link>{' '}
              or read more about{' '}
              <Link to={ROUTES.localPrinting} className="font-bold text-brand hover:underline">printing services in {settings.area}</Link>.
            </p>
          </section>
          <CtaBand />
        </>
      )}
    </DataGate>
  )
}
