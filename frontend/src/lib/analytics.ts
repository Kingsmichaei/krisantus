import { GA_MEASUREMENT_ID } from '../config'

/** Loads Google Analytics 4 only when a measurement ID is configured, and never on admin pages. */
export function initAnalytics(): void {
  if (!GA_MEASUREMENT_ID || location.pathname.startsWith('/admin')) return
  window.dataLayer = window.dataLayer ?? []
  const gtag = (...args: unknown[]) => window.dataLayer!.push(args)
  gtag('js', new Date())
  gtag('config', GA_MEASUREMENT_ID)
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`
  document.head.appendChild(script)
}
