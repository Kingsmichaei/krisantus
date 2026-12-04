/** Response and payload shapes. Mirrors docs/API_CONTRACT.md. */

export type OpeningHours = { day: string; opens: string | null; closes: string | null; closed: boolean }

export type SiteSettings = {
  business_name: string
  legal_name: string | null
  tagline: string | null
  description: string | null
  phone: string | null
  whatsapp_number: string | null
  email: string | null
  address_line: string | null
  area: string
  city: string
  state: string
  country: string
  postal_code: string | null
  latitude: number | null
  longitude: number | null
  google_maps_url: string | null
  opening_hours: OpeningHours[]
  social_links: Record<string, string>
  whatsapp_default_message: string | null
  updated_at: string
}

export type Category = { id: string; slug: string; name: string; description: string | null; sort_order: number }

export type Service = {
  id: string
  category_id: string
  slug: string
  name: string
  summary: string
  description: string
  features: string[]
  price_info: string | null
  image_path: string
  image_alt: string
  meta_title: string | null
  meta_description: string | null
  is_featured: boolean
  sort_order: number
}

export type Faq = { id: string; question: string; answer: string; service_id: string | null; sort_order: number }
export type Testimonial = { id: string; author_name: string; author_context: string | null; quote: string; sort_order: number }
export type ShowcaseItem = {
  id: string
  title: string
  description: string | null
  image_path: string
  image_alt: string
  service_id: string | null
  sort_order: number
}

export type SiteData = {
  settings: SiteSettings
  categories: Category[]
  services: Service[]
  faqs: Faq[]
  testimonials: Testimonial[]
  showcase: ShowcaseItem[]
}

export type EnquiryPayload = {
  name: string
  phone: string
  email: string | null
  service_slug: string | null
  message: string
  website: string
}
export type EnquiryReceipt = { reference: string; message: string }

export type EnquiryStatus = 'new' | 'contacted' | 'in_progress' | 'completed' | 'cancelled'
export type NotificationStatus = 'pending' | 'sent' | 'failed' | 'skipped'

export type Enquiry = {
  id: string
  reference: string
  name: string
  phone: string
  email: string | null
  service_id: string | null
  service_name: string | null
  message: string
  status: EnquiryStatus
  is_archived: boolean
  internal_notes: string | null
  whatsapp_url: string | null
  notification_status: NotificationStatus
  notification_error: string | null
  created_at: string
  updated_at: string
}

export type EnquiryPage = { items: Enquiry[]; total: number; page: number; page_size: number; pages: number }
export type EnquiryStats = {
  new: number
  active: number
  archived: number
  total: number
  by_status: Record<EnquiryStatus, number>
  latest_new_at: string | null
}

export type AdminUser = {
  id: string
  email: string
  full_name: string
  role: 'owner' | 'staff'
  last_login_at: string | null
}
export type LoginResponse = { access_token: string; token_type: 'bearer'; expires_in: number; user: AdminUser }
