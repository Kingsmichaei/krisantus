import { Link } from 'react-router-dom'
import type { SiteData } from '../api/types'
import DataGate from '../components/DataGate'
import CtaBand from '../components/CtaBand'
import FaqList from '../components/FaqList'
import Picture from '../components/Picture'
import Seo from '../components/Seo'
import ServiceCard from '../components/ServiceCard'
import { ROUTES } from '../lib/routes'
import { faqJsonLd, localBusinessJsonLd } from '../lib/structured-data'
import { whatsappLink } from '../lib/whatsapp'

const STEPS = [
  ['Tell us what you need', 'Send an enquiry or message us on WhatsApp with the item, quantity, sizes and colours.'],
  ['Share your design', 'Send your logo and artwork, or describe your idea and we will talk it through with you.'],
  ['Confirm the details', 'We reply with the details and a quote so you know what to expect before we start.'],
  ['We make it', 'Your order is printed or customised to the agreed brief.'],
] as const

function HomeContent({ data }: { data: SiteData }) {
  const { settings, services, showcase, testimonials, faqs } = data
  const featured = services.filter((s) => s.is_featured).slice(0, 4)
  const heroCards = (featured.length ? featured : services).slice(0, 3)
  const wa = whatsappLink(settings)
  const homeFaqs = faqs.filter((f) => f.service_id === null).slice(0, 6)
  const images = showcase.slice(0, 4).map((i) => i.image_path)

  return (
    <>
      <Seo
        title="Printing & Custom Apparel in Surulere, Lagos | KRISANTUS"
        description="KRISANTUS Special Collections makes custom jerseys, polo shirts, caps, roll-up banners, posters and wedding programmes in Surulere, Lagos. Send an enquiry for a quote."
        canonicalPath="/"
        image="/og-default.jpg"
        imageAlt="KRISANTUS Special Collections — printing, branding and customisation in Surulere, Lagos"
        jsonLd={[localBusinessJsonLd(settings, services, images), faqJsonLd(homeFaqs)]}
      />

      <section className="border-b border-line">
        <div className="shell grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-20">
          <div>
            <p className="eyebrow">{settings.area}, {settings.city} · Printing &amp; customisation</p>
            <h1 className="h1 mt-4">Custom printing, branding &amp; team wear in {settings.area}, {settings.city}.</h1>
            <p className="lead mt-5">
              From custom jerseys, polo shirts and caps to roll-up banners, posters and wedding programmes —
              designed and printed to your brief.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to={ROUTES.contact} className="btn btn-primary">Get a quote</Link>
              {wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">Chat on WhatsApp</a>
              ) : (
                <Link to={ROUTES.services} className="btn btn-outline">See our services</Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4" aria-label="Examples of our work">
            {heroCards.map((service, index) => (
              <Link
                key={service.id}
                to={ROUTES.service(service.slug)}
                className={`card block overflow-hidden transition-shadow hover:shadow-lg ${index === 0 ? 'col-span-2' : ''}`}
              >
                <Picture
                  src={service.image_path}
                  alt={service.image_alt}
                  frame={index === 0 ? 'aspect-[16/9]' : 'aspect-square'}
                  sizes={index === 0 ? '(min-width: 1024px) 560px, 92vw' : '(min-width: 1024px) 270px, 45vw'}
                  priority={index === 0}
                />
                <p className="border-t border-line px-4 py-2.5 text-sm font-semibold">{service.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="shell py-14 md:py-20" aria-labelledby="home-services">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">What we make</p>
            <h2 id="home-services" className="h2 mt-2">Printing and customisation for every occasion</h2>
          </div>
          <Link to={ROUTES.services} className="font-bold text-brand underline-offset-4 hover:underline">All services →</Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      <section className="bg-paper-deep py-14 md:py-20" aria-labelledby="home-steps">
        <div className="shell">
          <p className="eyebrow">How ordering works</p>
          <h2 id="home-steps" className="h2 mt-2">From idea to finished product</h2>
          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([title, text], index) => (
              <li key={title} className="card p-5">
                <span className="font-display text-3xl font-extrabold text-brand">{index + 1}</span>
                <h3 className="mt-2 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm text-ink-soft">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="shell py-14 md:py-20" aria-labelledby="home-work">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Our work</p>
            <h2 id="home-work" className="h2 mt-2">A look at what we produce</h2>
          </div>
          <Link to={ROUTES.showcase} className="font-bold text-brand underline-offset-4 hover:underline">See the full gallery →</Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {showcase.slice(0, 4).map((item) => (
            <li key={item.id} className="card overflow-hidden">
              <Picture src={item.image_path} alt={item.image_alt} frame="aspect-square" sizes="(min-width: 768px) 280px, 46vw" />
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-line bg-white py-14 md:py-16">
        <div className="shell grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="h2">Your local printing and customisation shop in {settings.area}</h2>
            <p className="lead mt-3">
              KRISANTUS Special Collections is based in {settings.area}, {settings.city}. Read how we can help
              with printing, branding and customised apparel for your business, team or event.
            </p>
          </div>
          <Link to={ROUTES.localPrinting} className="btn btn-outline">Printing services in {settings.area}</Link>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="shell py-14 md:py-20" aria-labelledby="home-reviews">
          <h2 id="home-reviews" className="h2">What customers say</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.id} className="card p-6">
                <blockquote className="text-ink-soft">“{t.quote}”</blockquote>
                <figcaption className="mt-4 text-sm font-bold">
                  {t.author_name}
                  {t.author_context && <span className="block font-normal text-muted">{t.author_context}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {homeFaqs.length > 0 && (
        <section className="shell max-w-3xl py-14 md:py-20" aria-labelledby="home-faq">
          <p className="eyebrow">Questions</p>
          <h2 id="home-faq" className="h2 mb-6 mt-2">Frequently asked questions</h2>
          <FaqList faqs={homeFaqs} />
        </section>
      )}

      <CtaBand />
    </>
  )
}

export default function Home() {
  return <DataGate>{(data) => <HomeContent data={data} />}</DataGate>
}
