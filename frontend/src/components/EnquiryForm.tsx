import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { submitEnquiry } from '../api/public'
import type { EnquiryReceipt } from '../api/types'
import { useSiteData } from '../context/SiteDataContext'
import { whatsappLink } from '../lib/whatsapp'

type Fields = 'name' | 'phone' | 'email' | 'message'
type FormState = Record<Fields, string> & { service: string; website: string }
const EMPTY: FormState = { name: '', phone: '', email: '', message: '', service: '', website: '' }
const PHONE_PATTERN = /^\+?\d{7,15}$/
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

function validate(form: FormState): Partial<Record<Fields, string>> {
  const errors: Partial<Record<Fields, string>> = {}
  if (form.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!PHONE_PATTERN.test(form.phone.replace(/[\s\-().]/g, ''))) {
    errors.phone = 'Enter a valid phone number, e.g. 0803 123 4567.'
  }
  if (form.email.trim() && !EMAIL_PATTERN.test(form.email.trim())) errors.email = 'Enter a valid email address or leave it blank.'
  if (form.message.trim().length < 10) errors.message = 'Please tell us a little more (at least 10 characters).'
  return errors
}

export default function EnquiryForm() {
  const { data } = useSiteData()
  const [params] = useSearchParams()
  const uid = useId()
  const [form, setForm] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [receipt, setReceipt] = useState<EnquiryReceipt | null>(null)

  const services = data?.services ?? []
  const wantedService = params.get('service')
  // A ?service=slug link preselects that service until the visitor chooses another one.
  const selectedService = form.service || (services.some((s) => s.slug === wantedService) ? (wantedService ?? '') : '')

  const set = (field: keyof FormState) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }))

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      document.getElementById(`${uid}-${Object.keys(found)[0]}`)?.focus()
      return
    }
    setSubmitting(true)
    try {
      const result = await submitEnquiry({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        service_slug: selectedService || null,
        message: form.message.trim(),
        website: form.website,
      })
      setReceipt(result)
      setForm(EMPTY)
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fields).length > 0) {
        setErrors(error.fields as Partial<Record<Fields, string>>)
        setFormError('Please check the highlighted fields.')
      } else if (error instanceof ApiError && error.status === 429) {
        setFormError('You have sent several enquiries in a short time. Please wait a little before trying again, or message us on WhatsApp.')
      } else {
        setFormError(error instanceof Error ? error.message : 'We could not send your enquiry. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (receipt) {
    const wa = data ? whatsappLink(data.settings, `Hello, I just sent an enquiry on your website (ref ${receipt.reference}).`) : null
    return (
      <div role="status" className="card p-6 sm:p-8">
        <p className="eyebrow">Enquiry received</p>
        <h2 className="h2 mt-2">Thank you!</h2>
        <p className="mt-3 text-ink-soft">{receipt.message}</p>
        <p className="mt-4 rounded bg-paper-deep px-4 py-3 text-sm">
          Your reference: <strong className="font-mono text-base tracking-wide">{receipt.reference}</strong>
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
              Continue on WhatsApp
            </a>
          )}
          <button type="button" className="btn btn-outline" onClick={() => setReceipt(null)}>
            Send another enquiry
          </button>
        </div>
      </div>
    )
  }

  const fieldProps = (field: Fields) => ({
    id: `${uid}-${field}`,
    value: form[field],
    onChange: set(field),
    className: 'field',
    'aria-invalid': errors[field] ? (true as const) : undefined,
    'aria-describedby': errors[field] ? `${uid}-${field}-err` : undefined,
  })
  const error = (field: Fields) =>
    errors[field] ? (
      <p id={`${uid}-${field}-err`} className="field-error">
        {errors[field]}
      </p>
    ) : null

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-5 p-5 sm:p-8" aria-label="Enquiry form">
      {formError && (
        <div role="alert" className="banner banner-error">
          {formError}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className="field-label">Full name</label>
          <input {...fieldProps('name')} type="text" autoComplete="name" required />
          {error('name')}
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className="field-label">Phone / WhatsApp number</label>
          <input {...fieldProps('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="0803 123 4567" required />
          {error('phone')}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-email`} className="field-label">Email <span className="font-normal text-muted">(optional)</span></label>
          <input {...fieldProps('email')} type="email" inputMode="email" autoComplete="email" />
          {error('email')}
        </div>
        <div>
          <label htmlFor={`${uid}-service`} className="field-label">Service you are interested in</label>
          <select id={`${uid}-service`} value={selectedService} onChange={set('service')} className="field">
            <option value="">Not sure yet / general enquiry</option>
            {services.map((s) => (
              <option key={s.id} value={s.slug}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={`${uid}-message`} className="field-label">Your message</label>
        <textarea {...fieldProps('message')} required placeholder="What would you like us to make? Include quantity, sizes, colours and when you need it." />
        {error('message')}
      </div>

      {/* Honeypot: invisible to people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
        </label>
      </div>

      <button type="submit" disabled={submitting} className="btn btn-primary w-full sm:w-auto">
        {submitting ? 'Sending…' : 'Send enquiry'}
      </button>
      <p className="text-xs text-muted">We only use your details to reply to this enquiry.</p>
    </form>
  )
}
