import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { enquiryStats } from '../api/admin'
import type { EnquiryStats } from '../api/types'

const POLL_MS = 30_000
const BASE_TITLE = 'Admin | KRISANTUS'

type AlertState = { stats: EnquiryStats | null; toast: string | null; dismissToast: () => void; refresh: () => void }
const AlertContext = createContext<AlertState | null>(null)

/**
 * Polls the enquiry counters, announces newly arrived enquiries (toast + tab title badge)
 * and shares the latest counts with the admin UI. Plain polling: no websockets or extra infrastructure.
 */
export function EnquiryAlertsProvider({ children }: { children: ReactNode }) {
  const [stats, setStats] = useState<EnquiryStats | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  const previousNew = useRef<number | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = () =>
      enquiryStats()
        .then((next) => {
          if (cancelled) return
          const before = previousNew.current
          if (before !== null && next.new > before) {
            const added = next.new - before
            setToast(`${added} new enquir${added === 1 ? 'y' : 'ies'} received`)
          }
          previousNew.current = next.new
          setStats(next)
        })
        .catch(() => undefined) // transient failures are retried on the next poll
    load()
    const timer = window.setInterval(load, POLL_MS)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [tick])

  useEffect(() => {
    document.title = stats && stats.new > 0 ? `(${stats.new}) ${BASE_TITLE}` : BASE_TITLE
  }, [stats])

  const value: AlertState = { stats, toast, dismissToast: () => setToast(null), refresh: () => setTick((n) => n + 1) }
  return <AlertContext.Provider value={value}>{children}</AlertContext.Provider>
}

export function useEnquiryAlerts(): AlertState {
  const context = useContext(AlertContext)
  if (!context) throw new Error('useEnquiryAlerts must be used inside <EnquiryAlertsProvider>')
  return context
}
