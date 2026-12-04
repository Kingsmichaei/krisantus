import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { resourceApi } from '../../api/admin'
import { ApiError } from '../../api/client'
import { Notice, PageHeader } from './ui'

export type FieldDef = {
  name: string
  label: string
  type: 'text' | 'textarea' | 'number' | 'checkbox' | 'select' | 'lines'
  required?: boolean
  hint?: string
  options?: { value: string; label: string }[]
}

type Item = { id: string } & Record<string, unknown>
type FormValues = Record<string, string | boolean>

type Props = {
  title: string
  subtitle?: string
  noun: string
  resource: string
  fields: FieldDef[]
  /** Defaults for a new record. */
  blank: Record<string, unknown>
  primary: (item: Item) => string
  secondary?: (item: Item) => string
}

const toForm = (fields: FieldDef[], source: Record<string, unknown>): FormValues =>
  Object.fromEntries(
    fields.map((f) => {
      const value = source[f.name]
      if (f.type === 'checkbox') return [f.name, Boolean(value)]
      if (f.type === 'lines') return [f.name, Array.isArray(value) ? value.join('\n') : '']
      return [f.name, value === null || value === undefined ? '' : String(value)]
    }),
  )

function toPayload(fields: FieldDef[], form: FormValues): Record<string, unknown> {
  return Object.fromEntries(
    fields.map((f) => {
      const raw = form[f.name]
      if (f.type === 'checkbox') return [f.name, Boolean(raw)]
      if (f.type === 'number') return [f.name, Number(raw) || 0]
      if (f.type === 'lines') return [f.name, String(raw).split('\n').map((l) => l.trim()).filter(Boolean)]
      const text = String(raw).trim()
      return [f.name, text === '' && !f.required ? null : text]
    }),
  )
}

/** Config-driven list + form for simple owner-managed content (services, FAQs, gallery, ...). */
export default function ResourceManager({ title, subtitle, noun, resource, fields, blank, primary, secondary }: Props) {
  const [api] = useState(() => resourceApi<Item>(resource))
  const [items, setItems] = useState<Item[] | null>(null)
  const [editing, setEditing] = useState<Item | 'new' | null>(null)
  const [form, setForm] = useState<FormValues>({})
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    api.list().then(setItems).catch((e: unknown) => setMessage({ kind: 'error', text: e instanceof Error ? e.message : 'Could not load.' }))
  }, [api])
  useEffect(load, [load])

  const open = (target: Item | 'new') => {
    setEditing(target)
    setForm(toForm(fields, target === 'new' ? blank : target))
    setFieldErrors({})
    setMessage(null)
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setFieldErrors({})
    try {
      const payload = toPayload(fields, form)
      if (editing === 'new') await api.create(payload)
      else if (editing) await api.update(editing.id, payload)
      setMessage({ kind: 'success', text: `${noun} saved.` })
      setEditing(null)
      load()
    } catch (err) {
      if (err instanceof ApiError) setFieldErrors(err.fields)
      setMessage({ kind: 'error', text: err instanceof Error ? err.message : 'Could not save.' })
    } finally {
      setSaving(false)
    }
  }

  async function remove(item: Item) {
    if (!window.confirm(`Delete “${primary(item)}”? This cannot be undone.`)) return
    try {
      await api.remove(item.id)
      setMessage({ kind: 'success', text: `${noun} deleted.` })
      load()
    } catch (err) {
      setMessage({ kind: 'error', text: err instanceof Error ? err.message : 'Could not delete.' })
    }
  }

  const input = (f: FieldDef) => {
    const common = {
      id: `f-${f.name}`,
      className: 'field',
      required: f.required,
      'aria-invalid': fieldErrors[f.name] ? (true as const) : undefined,
      value: String(form[f.name] ?? ''),
      onChange: (e: { target: { value: string } }) => setForm((c) => ({ ...c, [f.name]: e.target.value })),
    }
    if (f.type === 'textarea' || f.type === 'lines') return <textarea {...common} rows={f.type === 'lines' ? 5 : 6} />
    if (f.type === 'select')
      return (
        <select {...common}>
          {!f.required && <option value="">— None —</option>}
          {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )
    return <input {...common} type={f.type === 'number' ? 'number' : 'text'} />
  }

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} actions={!editing && <button type="button" className="btn btn-primary" onClick={() => open('new')}>Add {noun.toLowerCase()}</button>} />
      {message && <div className="mb-5"><Notice kind={message.kind}>{message.text}</Notice></div>}

      {editing ? (
        <form onSubmit={save} className="card max-w-3xl space-y-5 p-5 sm:p-7">
          <h2 className="text-xl font-bold">{editing === 'new' ? `New ${noun.toLowerCase()}` : `Edit ${noun.toLowerCase()}`}</h2>
          {fields.map((f) =>
            f.type === 'checkbox' ? (
              <label key={f.name} className="flex items-center gap-3 font-semibold">
                <input type="checkbox" className="h-5 w-5 accent-[var(--color-brand)]" checked={Boolean(form[f.name])} onChange={(e) => setForm((c) => ({ ...c, [f.name]: e.target.checked }))} />
                {f.label}
              </label>
            ) : (
              <div key={f.name}>
                <label htmlFor={`f-${f.name}`} className="field-label">{f.label}{f.required ? ' *' : ''}</label>
                {input(f)}
                {f.hint && <p className="field-hint">{f.hint}</p>}
                {fieldErrors[f.name] && <p className="field-error">{fieldErrors[f.name]}</p>}
              </div>
            ),
          )}
          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      ) : items === null ? (
        <div className="skeleton h-32" role="status" aria-label="Loading" />
      ) : items.length === 0 ? (
        <div className="card p-8 text-center text-sm text-muted">Nothing here yet.</div>
      ) : (
        <ul className="card divide-y divide-line">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="font-semibold">
                  {primary(item)}
                  {item.is_active === false && <span className="ml-2 rounded bg-paper-deep px-2 py-0.5 text-xs">Hidden</span>}
                </p>
                {secondary && <p className="truncate text-sm text-muted">{secondary(item)}</p>}
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => open(item)}>Edit</button>
                <button type="button" className="btn btn-sm border-brand text-brand-dark hover:bg-brand-tint" onClick={() => remove(item)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
