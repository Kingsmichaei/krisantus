import type { ReactNode } from 'react'
import type { EnquiryStatus } from '../../api/types'
import { formatStatus } from '../../lib/format'

const STATUS_STYLE: Record<EnquiryStatus, string> = {
  new: 'bg-brand text-white',
  contacted: 'bg-[#fff1c2] text-[#6b4a00]',
  in_progress: 'bg-[#dbeafe] text-[#1e3a8a]',
  completed: 'bg-[#dcf3e4] text-[#14532d]',
  cancelled: 'bg-[#e7e5e4] text-[#44403c]',
}

export function StatusBadge({ status }: { status: EnquiryStatus }) {
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${STATUS_STYLE[status]}`}>{formatStatus(status)}</span>
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions}
    </div>
  )
}

export function Notice({ kind, children }: { kind: 'error' | 'success' | 'warn'; children: ReactNode }) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`banner banner-${kind}`}>
      {children}
    </div>
  )
}
