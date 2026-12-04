import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { NAV_ITEMS, ROUTES } from '../lib/routes'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `relative py-2 text-[0.95rem] font-semibold transition-colors hover:text-brand ${isActive ? 'text-brand' : 'text-ink'}`

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
      <div className="shell flex h-[4.25rem] items-center justify-between gap-4">
        <Link to={ROUTES.home} className="flex items-center gap-2 leading-none" aria-label="KRISANTUS Special Collections — home">
          <img src="/favicon.svg" alt="" aria-hidden="true" className="h-10 w-10 shrink-0 object-contain" />
          <span>
            <span className="block font-display text-[1.45rem] font-extrabold tracking-tight text-brand">KRISANTUS</span>
            <span className="mt-0.5 block text-[0.62rem] font-bold uppercase tracking-[0.32em] text-ink">Special Collections</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === ROUTES.home} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link to={ROUTES.contact} className="btn btn-primary btn-sm hidden sm:inline-flex">
            Get a quote
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded border border-line lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            <span className="relative block h-3.5 w-5" aria-hidden="true">
              <span className={`absolute left-0 top-0 h-0.5 w-full bg-ink transition-transform ${open ? 'translate-y-[6px] rotate-45' : ''}`} />
              <span className={`absolute left-0 top-1/2 h-0.5 w-full -translate-y-1/2 bg-ink ${open ? 'opacity-0' : ''}`} />
              <span className={`absolute bottom-0 left-0 h-0.5 w-full bg-ink transition-transform ${open ? '-translate-y-[6px] -rotate-45' : ''}`} />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        hidden={!open}
        className="fixed inset-x-0 top-[4.25rem] max-h-[calc(100dvh-4.25rem)] overflow-y-auto border-b border-line bg-paper shadow-lg lg:hidden"
      >
        <nav className="shell flex flex-col py-4" aria-label="Mobile">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === ROUTES.home}
              className={({ isActive }) =>
                `flex min-h-[3.25rem] items-center border-b border-line text-base font-semibold ${isActive ? 'text-brand' : 'text-ink'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <Link to={ROUTES.contact} className="btn btn-primary mt-5 w-full">
            Get a quote
          </Link>
        </nav>
      </div>
    </header>
  )
}
