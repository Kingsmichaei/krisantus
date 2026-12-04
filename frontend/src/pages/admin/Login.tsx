import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import Seo from '../../components/Seo'
import { Notice } from '../../components/admin/ui'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/admin" replace />

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(email.trim(), password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-12">
      <Seo title="Admin sign in | KRISANTUS" noindex />
      <form onSubmit={onSubmit} className="card w-full max-w-md space-y-5 p-7 sm:p-9">
        <div>
          <p className="font-display text-2xl font-extrabold text-brand">KRISANTUS</p>
          <h1 className="mt-4 font-display text-2xl font-bold">Admin sign in</h1>
          <p className="mt-1 text-sm text-muted">Authorised staff only.</p>
        </div>
        {error && <Notice kind="error">{error}</Notice>}
        <div>
          <label htmlFor="email" className="field-label">Email</label>
          <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
        </div>
        <div>
          <label htmlFor="password" className="field-label">Password</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
        </div>
        <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  )
}
