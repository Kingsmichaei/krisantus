import { Link, useParams } from 'react-router-dom'
import type { Service, SiteData } from '../api/types'
import Breadcrumbs from '../components/Breadcrumbs'
import CtaBand from '../components/CtaBand'
import DataGate from '../components/DataGate'
import FaqList from '../components/FaqList'
import Picture from '../components/Picture'
import Seo from '../components/Seo'
import ServiceCard from '../components/ServiceCard'
import { paragraphs } from '../lib/format'
import { ROUTES } from '../lib/routes'
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from '../lib/structured-data'
import { serviceWhatsappMessage, whatsappLink } from '../lib/whatsapp'
import NotFound from './NotFound'

function ServiceContent({ service, data }: { service: Service; data: SiteData }) {
  const category = data.categories.find((c) => c.id === service.category_id)
  const faqs = data.faqs.filter((f) => f.service_id === service.id)
  const related = data.services.filter((s) => s.id !== service.id && s.category_id === service.category_id).slice(0, 3)
  const wa = whatsappLink(data.settings, serviceWhatsappMessage(service.name, data.settings.business_name))
  const path = ROUTES.service(service.slug)

  return (
    <>
      <Seo
        title={service.meta_title ?? `${service.name} in ${data.settings.area}, ${data.settings.city} | KRISANTUS`}
        description={service.meta_description ?? service.summary}
        canonicalPath={path}
        image={service.image_path}
        imageAlt={service.image_alt}
        jsonLd={[
          serviceJsonLd(service, data),
          breadcrumbJsonLd([
            { name: 'Home', path: ROUTES.home },
            { name: 'Services', path: ROUTES.services },
            { name: service.name, path },
          ]),
          faqJsonLd(faqs),
        ]}
      />
      <article className="shell py-10 sm:py-14">
        <Breadcrumbs trail={[{ name: 'Home', path: ROUTES.home }, { name: 'Services', path: ROUTES.services }, { name: service.name }]} />

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div className="card overflow-hidden lg:sticky lg:top-24 lg:self-start">
            <Picture src={service.image_path} alt={service.image_alt} frame="aspect-[4/3]" sizes="(min-width: 1024px) 560px, 92vw" priority />
          </div>

          <div>
            {category && <p className="eyebrow">{category.name}</p>}
            <h1 className="h1 mt-3 !text-[clamp(2rem,4.4vw,3.2rem)]">{service.name}</h1>
            <p className="lead mt-4">{service.summary}</p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to={`${ROUTES.contact}?service=${service.slug}`} className="btn btn-primary">Enquire about this</Link>
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">WhatsApp us</a>}
            </div>
            {service.price_info && <p className="mt-3 text-sm font-semibold text-muted">{service.price_info}</p>}

            <div className="prose-copy mt-9">
              {paragraphs(service.description).map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>

            {service.features.length > 0 && (
              <>
                <h2 className="mt-8 text-xl font-bold">What can be customised</h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex gap-2.5 text-[0.95rem]">
                      <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        {faqs.length > 0 && (
          <section className="mt-14 max-w-3xl" aria-labelledby="svc-faq">
            <h2 id="svc-faq" className="h2 mb-5">{service.name}: common questions</h2>
            <FaqList faqs={faqs} />
          </section>
        )}

        {related.length > 0 && (
          <section className="mt-14" aria-labelledby="svc-related">
            <h2 id="svc-related" className="h2">More {category?.name.toLowerCase() ?? 'services'}</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((s) => <ServiceCard key={s.id} service={s} />)}
            </div>
          </section>
        )}
      </article>
      <CtaBand serviceSlug={service.slug} whatsappMessage={serviceWhatsappMessage(service.name, data.settings.business_name)} />
    </>
  )
}

export default function ServiceDetail() {
  const { slug } = useParams()
  return (
    <DataGate>
      {(data) => {
        const service = data.services.find((s) => s.slug === slug)
        return service ? <ServiceContent service={service} data={data} /> : <NotFound />
      }}
    </DataGate>
  )
}
