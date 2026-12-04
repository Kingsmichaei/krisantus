import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { fetchSiteData } from '../api/public'
import type { SiteData } from '../api/types'

type SiteDataState = {
  data: SiteData | null
  loading: boolean
  error: string | null
  retry: () => void
}

const SiteDataContext = createContext<SiteDataState | null>(null)

type Props = { initial?: SiteData | null; revalidate?: boolean; children: ReactNode }

/**
 * Provides public site content. Prerendered pages hand over their data as `initial`; the provider
 * then quietly revalidates from the API so edits made in the admin dashboard appear without a rebuild.
 */
export function SiteDataProvider({ initial = null, revalidate = true, children }: Props) {
  const [data, setData] = useState<SiteData | null>(initial)
  const [loading, setLoading] = useState(initial === null && revalidate)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!revalidate) return
    const controller = new AbortController()
    fetchSiteData(controller.signal)
      .then((fresh) => {
        setData(fresh)
        setError(null)
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        // Keep showing prerendered content if we have it; only surface the error when we have nothing.
        setError(err instanceof Error ? err.message : 'Unable to load content.')
      })
      .finally(() => setLoading(false))
    return () => controller.abort()
  }, [attempt, revalidate])

  const retry = useCallback(() => {
    setLoading(true)
    setError(null)
    setAttempt((n) => n + 1)
  }, [])

  const value = useMemo(() => ({ data, loading, error: data ? null : error, retry }), [data, loading, error, retry])
  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>
}

export function useSiteData(): SiteDataState {
  const context = useContext(SiteDataContext)
  if (!context) throw new Error('useSiteData must be used inside <SiteDataProvider>')
  return context
}
