import { useState } from 'react'
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import Seo from '../components/Seo'
import { LoadingBlock } from '../components/StateViews'
import { useAuth } from '../context/AuthContext'
import { EnquiryAlertsProvider, useEnquiryAlerts } from '../hooks/useEnquiryAlerts'

type NavItem = { to: string; label: string; end?: boolean; ownerOnly?: boolean; badge?: boolean }
const NAV: NavItem[] = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/enquiries', label: 'Enquiries', badge: true },
  { to: '/admin/services', label: 'Services', ownerOnly: true },
  { to: '/admin/categories', label: 'Categories', ownerOnly: true },
  { to: '/admin/showcase', label: 'Our work gallery', ownerOnly: true },
  { to: '/admin/faqs', label: 'FAQs', ownerOnly: true },
  { to: '/admin/testimonials', label: 'Testimonials', ownerOnly: true },
  { to: '/admin/settings', label: 'Business details', ownerOnly: true },
]

function Shell() {
  const { user, logout } = useAuth()
  const { stats, toast, dismissToast } = useEnquiryAlerts()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }

  const items = NAV.filter((item) => !item.ownerOnly || user?.role === 'owner')
  const nav = (
    <nav aria-label="Admin" className="flex flex-col gap-1 p-3">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `flex min-h-11 items-center justify-between rounded px-3 text-sm font-semibold ${isActive ? 'bg-brand text-white' : 'hover:bg-paper-deep'}`
          }
        >
          {item.label}
          {item.badge && stats && stats.new > 0 && (
            <span className="rounded-full bg-ink px-2 py-0.5 text-xs text-white" aria-label={`${stats.new} new`}>{stats.new}</span>
          )}
        </NavLink>
      ))}
      <button type="button" onClick={logout} className="mt-4 flex min-h-11 items-center rounded px-3 text-left text-sm font-semibold text-brand-dark hover:bg-brand-tint">
        Sign out
      </button>
    </nav>
  )

  return (
    <div className="min-h-screen bg-paper lg:pl-64">
      <Seo title="Admin | KRISANTUS" noindex />
      <aside className="fixed inset-y-0 left-0 hidden w-64 overflow-y-auto border-r border-line bg-white lg:block">
        <div className="border-b border-line p-5">
          <p className="font-display text-xl font-extrabold text-brand">KRISANTUS</p>
          <p className="text-xs text-muted">{user?.full_name} · {user?.role}</p>
        </div>
        {nav}
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white px-4 py-2.5 lg:hidden">
        <p className="font-display text-lg font-extrabold text-brand">KRISANTUS admin</p>
        <button type="button" className="btn btn-outline btn-sm" aria-expanded={open} aria-controls="admin-drawer" onClick={() => setOpen((v) => !v)}>
          Menu{stats && stats.new > 0 ? ` (${stats.new})` : ''}
        </button>
      </header>
      <div id="admin-drawer" hidden={!open} className="fixed inset-x-0 top-[3.4rem] z-30 border-b border-line bg-white shadow-lg lg:hidden">{nav}</div>

      <main className="p-4 sm:p-6 lg:p-8">
        {toast && (
          <div role="status" className="banner banner-success mb-5 flex items-center justify-between gap-3">
            <span><strong>{toast}.</strong> <NavLink to="/admin/enquiries" className="underline">View enquiries</NavLink></span>
            <button type="button" onClick={dismissToast} className="font-bold" aria-label="Dismiss">×</button>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  )
}

/** Auth gate + shell for every admin page except the login screen. */
export default function AdminLayout() {
  const { user, loading } = useAuth()
  if (loading) return <LoadingBlock label="Checking your session…" rows={2} />
  if (!user) return <Navigate to="/admin/login" replace />
  return (
    <EnquiryAlertsProvider>
      <Shell />
    </EnquiryAlertsProvider>
  )
}
