import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App'
import type { SiteData } from './api/types'
import { HeadCollectorContext } from './context/HeadContext'
import { SiteDataProvider } from './context/SiteDataContext'
import { headToHtml } from './lib/head'
import type { HeadModel } from './lib/head'
import { publicPaths } from './lib/routes'

export type RenderResult = { html: string; head: string; model: HeadModel | null }

/** Render one public route to HTML (used by scripts/prerender.mjs at build time). */
export function render(url: string, data: SiteData): RenderResult {
  let captured: HeadModel | null = null
  const collector = { set: (model: HeadModel) => { captured = model } }
  const html = renderToString(
    <HeadCollectorContext.Provider value={collector}>
      <StaticRouter location={url}>
        <SiteDataProvider initial={data} revalidate={false}>
          <App />
        </SiteDataProvider>
      </StaticRouter>
    </HeadCollectorContext.Provider>,
  )
  const siteName = data.settings.legal_name ?? data.settings.business_name
  return { html, head: captured ? headToHtml(captured, siteName) : '', model: captured }
}

export { publicPaths }
