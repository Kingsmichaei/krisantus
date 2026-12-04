import { Link } from 'react-router-dom'
import type { Service } from '../api/types'
import { ROUTES } from '../lib/routes'
import Picture from './Picture'

export default function ServiceCard({ service, priority = false }: { service: Service; priority?: boolean }) {
  return (
    <article className="card group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <Link to={ROUTES.service(service.slug)} className="block" tabIndex={-1} aria-hidden="true">
        <Picture
          src={service.image_path}
          alt={service.image_alt}
          frame="aspect-[4/3]"
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 92vw"
          priority={priority}
          className="border-b border-line"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-bold">
          <Link to={ROUTES.service(service.slug)} className="hover:text-brand">
            {service.name}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-[0.95rem] text-ink-soft">{service.summary}</p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <Link to={ROUTES.service(service.slug)} className="text-sm font-bold text-brand underline-offset-4 hover:underline">
            View details<span className="sr-only"> for {service.name}</span> →
          </Link>
          <Link to={`${ROUTES.contact}?service=${service.slug}`} className="btn btn-outline btn-sm">
            Enquire
          </Link>
        </div>
      </div>
    </article>
  )
}
