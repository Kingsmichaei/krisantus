import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getEnquiry, listEnquiries, updateEnquiry } from '../../api/admin'
import type { Enquiry, EnquiryPage, EnquiryStatus } from '../../api/types'
import { Notice, PageHeader, StatusBadge } from '../../components/admin/ui'
import { useSiteData } from '../../context/SiteDataContext'
import { useEnquiryAlerts } from '../../hooks/useEnquiryAlerts'
import { formatDateTime, formatStatus, timeAgo } from '../../lib/format'

const STATUSES: EnquiryStatus[] = ['new', 'contacted', 'in_progress', 'completed', 'cancelled']
const PAGE_SIZE = 15

function Detail({ enquiry, onChange, onClose }: { enquiry: Enquiry; onChange: (e: Enquiry) => void; onClose: () => void }) {
  const [notes, setNotes] = useState(enquiry.internal_notes ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function patch(changes: Parameters<typeof updateEnquiry>[1]) {
    setSaving(true)
    setError('')
    try {
      onChange(await updateEnquiry(enquiry.id, changes))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save changes.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-muted">{enquiry.reference} · {formatDateTime(enquiry.created_at)}</p>
          <h2 className="mt-1 font-display text-2xl font-bold">{enquiry.name}</h2>
        </div>
        <button type="button" onClick={onClose} className="btn btn-outline btn-sm xl:hidden">Back</button>
      </div>

      {error && <div className="mt-4"><Notice kind="error">{error}</Notice></div>}

      <div className="mt-5 flex flex-wrap gap-2">
        {enquiry.whatsapp_url && <a href={enquiry.whatsapp_url} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm">Open WhatsApp chat</a>}
        <a href={`tel:${enquiry.phone}`} className="btn btn-outline btn-sm">Call {enquiry.phone}</a>
        {enquiry.email && <a href={`mailto:${enquiry.email}`} className="btn btn-outline btn-sm">Email</a>}
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div><dt className="text-xs font-bold uppercase tracking-wider text-muted">Phone</dt><dd className="mt-1">{enquiry.phone}</dd></div>
        <div><dt className="text-xs font-bold uppercase tracking-wider text-muted">Email</dt><dd className="mt-1 break-all">{enquiry.email ?? 'Not provided'}</dd></div>
        <div><dt className="text-xs font-bold uppercase tracking-wider text-muted">Service</dt><dd className="mt-1">{enquiry.service_name ?? 'General enquiry'}</dd></div>
        <div>
          <dt className="text-xs font-bold uppercase tracking-wider text-muted">Email notification</dt>
          <dd className="mt-1 text-sm">{formatStatus(enquiry.notification_status)}{enquiry.notification_error ? ` — ${enquiry.notification_error}` : ''}</dd>
        </div>
      </dl>

      <h3 className="mt-6 text-xs font-bold uppercase tracking-wider text-muted">Message</h3>
      <p className="mt-2 whitespace-pre-line rounded bg-paper p-4 text-[0.95rem]">{enquiry.message}</p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="status" className="field-label">Status</label>
          <select id="status" className="field" value={enquiry.status} disabled={saving} onChange={(e) => patch({ status: e.target.value as EnquiryStatus })}>
            {STATUSES.map((s) => <option key={s} value={s}>{formatStatus(s)}</option>)}
          </select>
        </div>
        <div className="flex items-end">
          <button type="button" disabled={saving} className="btn btn-outline w-full" onClick={() => patch({ is_archived: !enquiry.is_archived })}>
            {enquiry.is_archived ? 'Restore from archive' : 'Archive enquiry'}
          </button>
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="notes" className="field-label">Internal notes</label>
        <textarea id="notes" className="field" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Only visible to your team." />
        <button type="button" disabled={saving || notes === (enquiry.internal_notes ?? '')} className="btn btn-primary btn-sm mt-3" onClick={() => patch({ internal_notes: notes })}>
          Save notes
        </button>
      </div>
    </div>
  )
}

export default function Enquiries() {
  const [params, setParams] = useSearchParams()
  const { data: site } = useSiteData()
  const { stats, refresh } = useEnquiryAlerts()
  const [result, setResult] = useState<EnquiryPage | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Enquiry | null>(null)
  const [search, setSearch] = useState(params.get('q') ?? '')

  const status = (params.get('status') ?? '') as EnquiryStatus | ''
  const serviceId = params.get('service') ?? ''
  const archived = (params.get('archived') ?? 'false') as 'true' | 'false'
  const q = params.get('q') ?? ''
  const page = Number(params.get('page') ?? '1')
  const openId = params.get('open')

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page' && key !== 'open') next.delete('page')
    setParams(next, { replace: true })
  }

  const load = useCallback(() => {
    return listEnquiries({ status, service_id: serviceId, archived, q, page, page_size: PAGE_SIZE })
      .then((r) => { setResult(r); setError('') })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Could not load enquiries.'))
      .finally(() => setLoading(false))
  }, [status, serviceId, archived, q, page])

  useEffect(() => { void load() }, [load, stats?.total])

  useEffect(() => {
    const timer = window.setTimeout(() => { if (search !== q) setParam('q', search.trim()) }, 350)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  useEffect(() => {
    if (openId) getEnquiry(openId).then(setSelected).catch(() => setSelected(null))
  }, [openId])

  const apply = (updated: Enquiry) => {
    setSelected(updated)
    setResult((r) => r && { ...r, items: r.items.map((i) => (i.id === updated.id ? updated : i)) })
    refresh()
    void load()
  }
  const select = (e: Enquiry) => { setSelected(e); setParam('open', e.id) }

  return (
    <>
      <PageHeader title="Enquiries" subtitle={result ? `${result.total} ${archived === 'true' ? 'archived' : 'active'} enquir${result.total === 1 ? 'y' : 'ies'}` : undefined} />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_auto]">
        <div>
          <label htmlFor="search" className="sr-only">Search enquiries</label>
          <input id="search" type="search" className="field" placeholder="Search name, phone, email, message or reference" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div>
          <label htmlFor="f-status" className="sr-only">Status</label>
          <select id="f-status" className="field" value={status} onChange={(e) => setParam('status', e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{formatStatus(s)}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="f-service" className="sr-only">Service</label>
          <select id="f-service" className="field" value={serviceId} onChange={(e) => setParam('service', e.target.value)}>
            <option value="">All services</option>
            {site?.services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <button type="button" className="btn btn-outline" onClick={() => setParam('archived', archived === 'true' ? '' : 'true')}>
          {archived === 'true' ? 'Show active' : 'Show archived'}
        </button>
      </div>

      {error && <div className="mb-4"><Notice kind="error">{error}</Notice></div>}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className={selected ? 'hidden xl:block' : ''}>
          {loading && !result ? (
            <div className="skeleton h-40" role="status" aria-label="Loading enquiries" />
          ) : result && result.items.length === 0 ? (
            <div className="card p-8 text-center text-sm text-muted">No enquiries match these filters.</div>
          ) : (
            <ul className="space-y-2">
              {result?.items.map((e) => (
                <li key={e.id}>
                  <button type="button" onClick={() => select(e)} aria-current={selected?.id === e.id} className={`card w-full p-4 text-left transition-colors hover:border-ink ${selected?.id === e.id ? 'border-ink ring-1 ring-ink' : ''}`}>
                    <span className="flex items-center justify-between gap-3">
                      <span className="truncate font-semibold">{e.name}</span>
                      <StatusBadge status={e.status} />
                    </span>
                    <span className="mt-1 block truncate text-sm text-muted">{e.service_name ?? 'General enquiry'} · {e.phone}</span>
                    <span className="mt-1 block text-xs text-muted">{timeAgo(e.created_at)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {result && result.pages > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm">
              <button type="button" className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setParam('page', String(page - 1))}>Previous</button>
              <span>Page {result.page} of {result.pages}</span>
              <button type="button" className="btn btn-outline btn-sm" disabled={page >= result.pages} onClick={() => setParam('page', String(page + 1))}>Next</button>
            </div>
          )}
        </div>

        <div className={selected ? '' : 'hidden xl:block'}>
          {selected ? (
            <Detail key={selected.id} enquiry={selected} onChange={apply} onClose={() => { setSelected(null); setParam('open', '') }} />
          ) : (
            <div className="card hidden p-10 text-center text-sm text-muted xl:block">Select an enquiry to see the full details.</div>
          )}
        </div>
      </div>
    </>
  )
}
