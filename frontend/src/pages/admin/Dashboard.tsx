import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listEnquiries } from '../../api/admin'
import type { Enquiry } from '../../api/types'
import { Notice, PageHeader, StatusBadge } from '../../components/admin/ui'
import { useAuth } from '../../context/AuthContext'
import { useEnquiryAlerts } from '../../hooks/useEnquiryAlerts'
import { timeAgo } from '../../lib/format'

export default function Dashboard() {
  const { user } = useAuth()
  const { stats } = useEnquiryAlerts()
  const [recent, setRecent] = useState<Enquiry[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    listEnquiries({ page_size: 8, archived: 'false' })
      .then((page) => setRecent(page.items))
      .catch(() => undefined)
      .finally(() => setLoaded(true))
  }, [stats?.total])

  const undelivered = recent.some((e) => e.notification_status === 'skipped' || e.notification_status === 'failed')
  const cards: [string, number | undefined, string][] = [
    ['New', stats?.new, '/admin/enquiries?status=new'],
    ['Open (not archived)', stats?.active, '/admin/enquiries'],
    ['In progress', stats?.by_status.in_progress, '/admin/enquiries?status=in_progress'],
    ['Completed', stats?.by_status.completed, '/admin/enquiries?status=completed'],
  ]

  return (
    <>
      <PageHeader title={`Welcome, ${user?.full_name.split(' ')[0] ?? 'team'}`} subtitle="Here is what is happening with your enquiries." />
      {undelivered && (
        <div className="mb-6">
          <Notice kind="warn">
            Some recent enquiries were saved but the email notification did not go out. Check the SMTP settings on the backend (see the enquiry details for the reason).
          </Notice>
        </div>
      )}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Enquiry counts">
        {cards.map(([label, value, to]) => (
          <Link key={label} to={to} className="card p-5 transition-shadow hover:shadow-md">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
            <p className="mt-2 font-display text-4xl font-extrabold">{value ?? '–'}</p>
          </Link>
        ))}
      </section>

      <section className="card mt-8" aria-labelledby="recent">
        <div className="flex items-center justify-between border-b border-line p-5">
          <h2 id="recent" className="text-lg font-bold">Latest enquiries</h2>
          <Link to="/admin/enquiries" className="text-sm font-bold text-brand hover:underline">View all →</Link>
        </div>
        {!loaded ? (
          <p className="p-5 text-sm text-muted">Loading…</p>
        ) : recent.length === 0 ? (
          <p className="p-5 text-sm text-muted">No enquiries yet. They will appear here as soon as customers submit the form.</p>
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((e) => (
              <li key={e.id}>
                <Link to={`/admin/enquiries?open=${e.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-paper">
                  <span className="min-w-0">
                    <span className="block font-semibold">{e.name}</span>
                    <span className="block truncate text-sm text-muted">{e.service_name ?? 'General enquiry'} · {timeAgo(e.created_at)}</span>
                  </span>
                  <StatusBadge status={e.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
