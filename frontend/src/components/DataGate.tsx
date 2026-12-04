import type { ReactNode } from 'react'
import type { SiteData } from '../api/types'
import { useSiteData } from '../context/SiteDataContext'
import { ErrorBlock, LoadingBlock } from './StateViews'

/** Renders children once site content is available, with consistent loading and error states. */
export default function DataGate({ children }: { children: (data: SiteData) => ReactNode }) {
  const { data, loading, error, retry } = useSiteData()
  if (data) return <>{children(data)}</>
  if (loading) return <LoadingBlock label="Loading content…" />
  return <ErrorBlock message={error ?? 'Content is unavailable right now.'} onRetry={retry} />
}
