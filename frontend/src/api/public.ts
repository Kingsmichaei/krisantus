import { request } from './client'
import type { EnquiryPayload, EnquiryReceipt, SiteData } from './types'

export const fetchSiteData = (signal?: AbortSignal) => request<SiteData>('/public/site', { signal })

export const submitEnquiry = (payload: EnquiryPayload) =>
  request<EnquiryReceipt>('/public/enquiries', { method: 'POST', body: payload })
