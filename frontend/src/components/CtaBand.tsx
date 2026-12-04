import { Link } from 'react-router-dom'
import { useSiteData } from '../context/SiteDataContext'
import { ROUTES } from '../lib/routes'
import { whatsappLink } from '../lib/whatsapp'

type Props = { title?: string; text?: string; whatsappMessage?: string; serviceSlug?: string }

/** Closing call-to-action: enquiry form and (when configured) WhatsApp. */
export default function CtaBand({
  title = 'Ready to start your order?',
  text = 'Tell us what you need and we will get back to you with details and a quote.',
  whatsappMessage,
  serviceSlug,
}: Props) {
  const { data } = useSiteData()
  const wa = data ? whatsappLink(data.settings, whatsappMessage) : null
  return (
    <section className="bg-brand text-white">
      <div className="shell flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between md:py-14">
        <div className="max-w-xl">
          <h2 className="h2">{title}</h2>
          <p className="mt-3 text-white/90">{text}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link to={serviceSlug ? `${ROUTES.contact}?service=${serviceSlug}` : ROUTES.contact} className="btn btn-light">
            Send an enquiry
          </Link>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn border-white text-white hover:bg-white hover:text-brand-dark">
              Chat on WhatsApp
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
