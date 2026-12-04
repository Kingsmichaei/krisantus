import { Link } from 'react-router-dom'
import Breadcrumbs from '../components/Breadcrumbs'
import CtaBand from '../components/CtaBand'
import DataGate from '../components/DataGate'
import FaqList from '../components/FaqList'
import Seo from '../components/Seo'
import ServiceCard from '../components/ServiceCard'
import { ROUTES } from '../lib/routes'
import { breadcrumbJsonLd, faqJsonLd, localBusinessJsonLd } from '../lib/structured-data'

/** Local-intent landing page: genuinely useful overview for people searching for printing in Surulere. */
export default function PrintingSurulere() {
  return (
    <DataGate>
      {({ settings: s, services, faqs, showcase }) => {
        const generalFaqs = faqs.filter((f) => f.service_id === null).slice(0, 6)
        return (
          <>
            <Seo
              title={`Printing Services in ${s.area}, ${s.city} | KRISANTUS`}
              description={`Custom T-shirts, jerseys, caps, banners, posters and programmes — printing and customisation services from KRISANTUS Special Collections in ${s.area}, ${s.city}.`}
              canonicalPath={ROUTES.localPrinting}
              image="/og-default.jpg"
              jsonLd={[
                localBusinessJsonLd(s, services, showcase.slice(0, 4).map((i) => i.image_path)),
                breadcrumbJsonLd([
                  { name: 'Home', path: ROUTES.home },
                  { name: `Printing in ${s.area}`, path: ROUTES.localPrinting },
                ]),
                faqJsonLd(generalFaqs),
              ]}
            />
            <section className="shell py-10 sm:py-14">
              <Breadcrumbs trail={[{ name: 'Home', path: ROUTES.home }, { name: `Printing in ${s.area}` }]} />
              <h1 className="h1 mt-5 max-w-4xl">Printing &amp; customisation services in {s.area}, {s.city}</h1>
              <div className="prose-copy mt-6">
                <p className="lead">
                  KRISANTUS Special Collections is a printing, branding and customisation business based in
                  {' '}{s.area}, {s.city}. We make custom apparel, banners, posters and event stationery for
                  individuals, businesses, schools, churches, clubs and event organisers.
                </p>
                <p>
                  If you are looking for a printing shop in {s.area} that can handle both the design side and the
                  production side, tell us what you have in mind. You can send ready artwork or simply describe your
                  idea, and we will advise on what works best for the item and the quantity you need.
                </p>
              </div>
            </section>

            <section className="bg-paper-deep py-12 md:py-16" aria-labelledby="loc-services">
              <div className="shell">
                <h2 id="loc-services" className="h2">What we print and customise</h2>
                <p className="mt-3 max-w-2xl text-ink-soft">
                  Customised clothing and accessories, large-format display printing, and printed stationery for events.
                </p>
                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {services.map((service) => <ServiceCard key={service.id} service={service} />)}
                </div>
              </div>
            </section>

            <section className="shell py-12 md:py-16" aria-labelledby="loc-order">
              <h2 id="loc-order" className="h2">How to order</h2>
              <ol className="prose-copy mt-5 list-decimal space-y-3 pl-5 marker:font-bold marker:text-brand">
                <li>Choose the item you need from our <Link to={ROUTES.services} className="font-semibold text-brand hover:underline">services</Link>.</li>
                <li>Send an enquiry through the <Link to={ROUTES.contact} className="font-semibold text-brand hover:underline">contact form</Link>, or message us on WhatsApp, with the quantity, sizes, colours and the date you need it.</li>
                <li>Share your logo or artwork, or describe what you want and we will talk it through.</li>
                <li>We confirm the details and a quote with you before production.</li>
              </ol>
            </section>

            {generalFaqs.length > 0 && (
              <section className="shell max-w-3xl pb-14" aria-labelledby="loc-faq">
                <h2 id="loc-faq" className="h2 mb-5">Questions about printing in {s.area}</h2>
                <FaqList faqs={generalFaqs} />
              </section>
            )}
            <CtaBand title={`Need printing in ${s.area}?`} />
          </>
        )
      }}
    </DataGate>
  )
}
