import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { getSettings, saveSettings } from '../../api/admin'
import { ApiError } from '../../api/client'
import type { OpeningHours, SiteSettings } from '../../api/types'
import { Notice, PageHeader } from '../../components/admin/ui'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const NETWORKS = ['instagram', 'facebook', 'tiktok', 'x', 'youtube'] as const

type Form = {
  [K in keyof SiteSettings]: SiteSettings[K] extends string | null ? string : SiteSettings[K] extends number | null ? string : SiteSettings[K]
}

const toForm = (s: SiteSettings): Form => ({
  ...(Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v === null ? '' : typeof v === 'number' ? String(v) : v])) as unknown as Form),
  opening_hours: DAYS.map((day) => s.opening_hours.find((h) => h.day === day) ?? { day, opens: null, closes: null, closed: false }),
})

export default function Settings() {
  const [form, setForm] = useState<Form | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getSettings().then((s) => setForm(toForm(s))).catch((e: unknown) => setMsg({ kind: 'error', text: e instanceof Error ? e.message : 'Could not load settings.' }))
  }, [])

  if (!form) return msg ? <Notice kind="error">{msg.text}</Notice> : <div className="skeleton h-40" role="status" aria-label="Loading" />

  const text = (name: keyof Form) => (e: { target: { value: string } }) => setForm({ ...form, [name]: e.target.value })
  const hours = (i: number, patch: Partial<OpeningHours>) =>
    setForm({ ...form, opening_hours: form.opening_hours.map((h, n) => (n === i ? { ...h, ...patch } : h)) })
  const social = (key: string, value: string) => setForm({ ...form, social_links: { ...form.social_links, [key]: value } })
  const blank = (v: string) => (v.trim() === '' ? null : v.trim())

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!form) return
    setSaving(true)
    setErrors({})
    setMsg(null)
    const f = form
    const payload = {
      business_name: f.business_name.trim(), legal_name: blank(f.legal_name), tagline: blank(f.tagline), description: blank(f.description),
      phone: blank(f.phone), whatsapp_number: blank(f.whatsapp_number), email: blank(f.email), address_line: blank(f.address_line),
      area: f.area.trim(), city: f.city.trim(), state: f.state.trim(), country: f.country.trim().toUpperCase(), postal_code: blank(f.postal_code),
      latitude: blank(f.latitude) === null ? null : Number(f.latitude), longitude: blank(f.longitude) === null ? null : Number(f.longitude),
      google_maps_url: blank(f.google_maps_url), whatsapp_default_message: blank(f.whatsapp_default_message),
      opening_hours: f.opening_hours.filter((h) => h.closed || (h.opens && h.closes)).map((h) => (h.closed ? { day: h.day, opens: null, closes: null, closed: true } : h)),
      social_links: Object.fromEntries(Object.entries(f.social_links).filter(([, v]) => v.trim())),
    }
    try {
      setForm(toForm(await saveSettings(payload)))
      setMsg({ kind: 'success', text: 'Business details saved. The website shows them within a minute.' })
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fields)
      setMsg({ kind: 'error', text: err instanceof Error ? err.message : 'Could not save.' })
    } finally {
      setSaving(false)
    }
  }

  const field = (name: keyof Form & string, label: string, opts: { hint?: string; type?: string } = {}) => (
    <div>
      <label htmlFor={`s-${name}`} className="field-label">{label}</label>
      <input id={`s-${name}`} className="field" type={opts.type ?? 'text'} value={String(form[name] ?? '')} onChange={text(name)} aria-invalid={errors[name] ? true : undefined} />
      {opts.hint && <p className="field-hint">{opts.hint}</p>}
      {errors[name] && <p className="field-error">{errors[name]}</p>}
    </div>
  )

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-8">
      <PageHeader title="Business details" subtitle="Shown on the Contact page, footer and in Google’s business data. Only fill in what is true." />
      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}

      <section className="card space-y-5 p-5 sm:p-7">
        <h2 className="text-lg font-bold">Business</h2>
        {field('business_name', 'Business name')}
        {field('tagline', 'Tagline')}
        <div>
          <label htmlFor="s-description" className="field-label">Short description</label>
          <textarea id="s-description" className="field" value={form.description} onChange={text('description')} />
        </div>
      </section>

      <section className="card space-y-5 p-5 sm:p-7">
        <h2 className="text-lg font-bold">Contact</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {field('phone', 'Phone number', { type: 'tel' })}
          {field('whatsapp_number', 'WhatsApp number', { hint: 'International format, e.g. 2348031234567. Powers every WhatsApp button.' })}
          {field('email', 'Public email', { type: 'email' })}
        </div>
        {field('whatsapp_default_message', 'Default WhatsApp message')}
      </section>

      <section className="card space-y-5 p-5 sm:p-7">
        <h2 className="text-lg font-bold">Location</h2>
        {field('address_line', 'Street address')}
        <div className="grid gap-5 sm:grid-cols-2">
          {field('area', 'Area')}{field('city', 'City')}{field('state', 'State')}{field('postal_code', 'Postal code')}
          {field('latitude', 'Latitude', { hint: 'Optional. Enables the map and precise Google location data.' })}{field('longitude', 'Longitude')}
        </div>
        {field('google_maps_url', 'Google Maps link', { hint: 'Paste your Google Business Profile / Maps share link.' })}
      </section>

      <section className="card space-y-3 p-5 sm:p-7">
        <h2 className="text-lg font-bold">Opening hours</h2>
        <p className="text-sm text-muted">Leave a day empty to hide it. Use 24-hour times, e.g. 09:00 and 18:00.</p>
        {form.opening_hours.map((h, i) => (
          <div key={h.day} className="grid grid-cols-[6rem_1fr_1fr_auto] items-center gap-2">
            <span className="text-sm font-semibold">{h.day}</span>
            <input aria-label={`${h.day} opens`} className="field" type="time" disabled={h.closed} value={h.opens ?? ''} onChange={(e) => hours(i, { opens: e.target.value || null })} />
            <input aria-label={`${h.day} closes`} className="field" type="time" disabled={h.closed} value={h.closes ?? ''} onChange={(e) => hours(i, { closes: e.target.value || null })} />
            <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={h.closed} onChange={(e) => hours(i, { closed: e.target.checked })} />Closed</label>
          </div>
        ))}
      </section>

      <section className="card space-y-5 p-5 sm:p-7">
        <h2 className="text-lg font-bold">Social media</h2>
        {NETWORKS.map((n) => (
          <div key={n}>
            <label htmlFor={`s-${n}`} className="field-label capitalize">{n}</label>
            <input id={`s-${n}`} className="field" placeholder="https://" value={form.social_links[n] ?? ''} onChange={(e) => social(n, e.target.value)} />
          </div>
        ))}
        {errors.social_links && <p className="field-error">{errors.social_links}</p>}
      </section>

      <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save business details'}</button>
    </form>
  )
}
