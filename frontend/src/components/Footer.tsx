import { Link } from 'react-router-dom'
import { useSiteData } from '../context/SiteDataContext'
import { NAV_ITEMS, ROUTES } from '../lib/routes'
import { whatsappLink } from '../lib/whatsapp'

export default function Footer() {
  const { data } = useSiteData()
  const s = data?.settings
  const wa = s ? whatsappLink(s) : null
  const place = s ? `${s.area}, ${s.city}, Nigeria` : 'Surulere, Lagos, Nigeria'

  return (
    <footer className="bg-ink text-white/80">
      <div className="shell grid gap-10 py-12 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <img src="/favicon.svg" alt="" aria-hidden="true" className="h-10 w-10 shrink-0 object-contain" />
            <div>
              <p className="font-display text-2xl font-extrabold text-white">KRISANTUS</p>
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.32em] text-white/70">Special Collections</p>
            </div>
          </div>
          <p className="mt-4 max-w-xs text-sm">
            {s?.tagline ?? 'Printing, branding & customisation in Surulere, Lagos'}
          </p>
        </div>

        <nav aria-label="Footer" className="text-sm">
          <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-white">Explore</h2>
          <ul className="mt-3 space-y-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="hover:text-white hover:underline">{item.label}</Link>
              </li>
            ))}
            <li>
              <Link to={ROUTES.localPrinting} className="hover:text-white hover:underline">Printing in Surulere</Link>
            </li>
          </ul>
        </nav>

        <div className="text-sm">
          <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-white">Visit &amp; contact</h2>
          <address className="mt-3 space-y-2 not-italic">
            <p>{s?.address_line ? `${s.address_line}, ${place}` : place}</p>
            {s?.phone && <p><a href={`tel:${s.phone.replace(/\s/g, '')}`} className="hover:text-white hover:underline">{s.phone}</a></p>}
            {s?.email && <p><a href={`mailto:${s.email}`} className="hover:text-white hover:underline">{s.email}</a></p>}
            {wa && <p><a href={wa} target="_blank" rel="noopener noreferrer" className="font-semibold text-white hover:underline">Chat on WhatsApp</a></p>}
          </address>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="shell flex flex-col gap-1 py-5 text-xs text-white/60 sm:flex-row sm:justify-between">
          <p>&copy; {new Date().getFullYear()} KRISANTUS Special Collections. All rights reserved.</p>
          <p>Custom printing · Branding · Customisation</p>
        </div>
      </div>
    </footer>
  )
}
