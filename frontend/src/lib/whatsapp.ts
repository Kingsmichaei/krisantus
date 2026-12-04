import type { SiteSettings } from '../api/types'

/** Build a wa.me link. Returns null until the business WhatsApp number is configured. */
export function whatsappLink(settings: Pick<SiteSettings, 'whatsapp_number' | 'whatsapp_default_message'>, message?: string): string | null {
  const number = settings.whatsapp_number?.replace(/\D/g, '')
  if (!number) return null
  const text = message ?? settings.whatsapp_default_message
  return text ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : `https://wa.me/${number}`
}

/** Pre-filled WhatsApp message for a specific service. */
export function serviceWhatsappMessage(serviceName: string, businessName: string): string {
  return `Hello ${businessName}, I would like to enquire about ${serviceName}.`
}
