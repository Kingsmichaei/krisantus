import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { SiteDataProvider } from './context/SiteDataContext'
import { initAnalytics } from './lib/analytics'
import './index.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <SiteDataProvider initial={window.__SITE_DATA__ ?? null}>
        <App />
      </SiteDataProvider>
    </BrowserRouter>
  </StrictMode>
)

// Prerendered pages are hydrated; the admin shell and local dev start from an empty root.
if (root.hasChildNodes() && window.__SITE_DATA__) hydrateRoot(root, app)
else createRoot(root).render(app)

initAnalytics()
