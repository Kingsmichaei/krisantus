import { useContext, useEffect } from 'react'
import { HeadCollectorContext } from '../context/HeadContext'
import { useSiteData } from '../context/SiteDataContext'
import { applyHead } from '../lib/head'
import type { HeadModel } from '../lib/head'

type Props = Omit<HeadModel, 'jsonLd'> & { jsonLd?: (object | null)[] }

/**
 * Declares the page's <head> content. During prerendering the model is captured for the static HTML;
 * in the browser it is applied to the document on mount and on route changes.
 */
export default function Seo({ jsonLd, ...rest }: Props) {
  const collector = useContext(HeadCollectorContext)
  const { data } = useSiteData()
  const siteName = data?.settings.legal_name ?? data?.settings.business_name ?? 'KRISANTUS Special Collections'
  const model: HeadModel = { ...rest, jsonLd: (jsonLd ?? []).filter((x): x is object => x !== null) }

  collector?.set(model)

  const key = JSON.stringify(model)
  useEffect(() => {
    applyHead(model, siteName)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, siteName])

  return null
}
