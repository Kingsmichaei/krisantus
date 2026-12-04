/// <reference types="vite/client" />

declare const __SITE_URL__: string

interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  readonly VITE_SITE_URL?: string
  readonly VITE_GA_MEASUREMENT_ID?: string
}

interface Window {
  __SITE_DATA__?: import('./api/types').SiteData
  dataLayer?: unknown[]
}
