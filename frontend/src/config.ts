/** Build-time configuration (see .env.example). */

export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(/\/+$/, '')
export const API_BASE = `${API_URL}/api/v1`
export const SITE_URL: string = __SITE_URL__
export const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim() ?? ''

export const BRAND = {
  name: 'KRISANTUS',
  fullName: 'KRISANTUS Special Collections',
  color: '#C1121F',
} as const
