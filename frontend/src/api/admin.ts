import { request } from './client'
import type {
  AdminUser,
  Enquiry,
  EnquiryPage,
  EnquiryStats,
  EnquiryStatus,
  LoginResponse,
  SiteSettings,
} from './types'

export const login = (email: string, password: string) =>
  request<LoginResponse>('/auth/login', { method: 'POST', body: { email, password } })

export const fetchMe = () => request<AdminUser>('/auth/me', { auth: true })

export const changePassword = (current_password: string, new_password: string) =>
  request<void>('/auth/change-password', { method: 'POST', body: { current_password, new_password }, auth: true })

export type EnquiryQuery = {
  status?: EnquiryStatus | ''
  service_id?: string
  archived?: 'true' | 'false' | 'all'
  q?: string
  page?: number
  page_size?: number
  sort?: 'newest' | 'oldest'
}

export const listEnquiries = (query: EnquiryQuery, signal?: AbortSignal) =>
  request<EnquiryPage>('/admin/enquiries', { auth: true, query, signal })

export const enquiryStats = () => request<EnquiryStats>('/admin/enquiries/stats', { auth: true })

export const getEnquiry = (id: string) => request<Enquiry>(`/admin/enquiries/${id}`, { auth: true })

export const updateEnquiry = (
  id: string,
  changes: Partial<Pick<Enquiry, 'status' | 'internal_notes' | 'is_archived'>>,
) => request<Enquiry>(`/admin/enquiries/${id}`, { method: 'PATCH', body: changes, auth: true })

/** Generic owner-only CRUD for content resources (services, categories, faqs, ...). */
export function resourceApi<T extends { id: string }>(resource: string) {
  const base = `/admin/${resource}`
  return {
    list: () => request<T[]>(base, { auth: true }),
    create: (payload: unknown) => request<T>(base, { method: 'POST', body: payload, auth: true }),
    update: (id: string, payload: unknown) => request<T>(`${base}/${id}`, { method: 'PUT', body: payload, auth: true }),
    remove: (id: string) => request<void>(`${base}/${id}`, { method: 'DELETE', auth: true }),
  }
}

export const getSettings = () => request<SiteSettings>('/admin/settings', { auth: true })
export const saveSettings = (payload: unknown) =>
  request<SiteSettings>('/admin/settings', { method: 'PUT', body: payload, auth: true })
