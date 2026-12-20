import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { EyeIcon, EyeOffIcon } from '../../components/Icons'
import { useAuth } from '../../context/AuthContext'
import { DEMO_ADMIN } from '../../lib/auth'
import { Field, inputCls } from '../ui'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')

  if (user) return <Navigate to={user.mustChange ? '/admin/change-password' : '/admin'} replace />

  function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      const u = login(username, password)
      navigate(u.mustChange ? '/admin/change-password' : (from ?? '/admin'), { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.')
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-plum-950 lg:block">
        <div className="absolute -left-20 top-1/4 h-96 w-96 rounded-full bg-plum-700/40 blur-3xl" />
        <div className="absolute -right-16 bottom-10 h-80 w-80 rounded-full bg-gold-500/20 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-14 text-white">
          <img src="/brand/logo.png" alt="Rivak Enterprises" className="h-20 w-auto self-start" />
          <div>
            <h2 className="font-display text-7xl font-medium leading-[0.95]">
              Manage your <em className="italic text-gold-gradient">collection</em>
            </h2>
            <p className="mt-6 max-w-sm text-white/60">Add products, update prices and stock, and keep the website fresh — all in one place.</p>
          </div>
          <p className="text-xs text-white/35">© {new Date().getFullYear()} Rivak Enterprises</p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-ivory px-6 py-12">
        <form onSubmit={submit} className="w-full max-w-sm" noValidate>
          <img src="/brand/logo-dark.png" alt="Rivak Enterprises" className="mb-10 h-14 w-auto lg:hidden" />
          <h1 className="font-sans text-3xl font-semibold tracking-tight text-plum-900">Sign in</h1>
          <p className="mt-2 text-sm text-ink/55">Staff and admin access only.</p>

          <div className="mt-8 space-y-5">
            <Field label="Username" htmlFor="u">
              <input id="u" autoFocus autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} className={inputCls} />
            </Field>
            <Field label="Password" htmlFor="p">
              <div className="relative">
                <input id="p" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls + ' pr-12'} />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-ink/50 hover:text-plum-900">
                  {show ? <EyeOffIcon width={19} height={19} /> : <EyeIcon width={19} height={19} />}
                </button>
              </div>
            </Field>
          </div>

          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          <button type="submit" className="btn-plum mt-7 w-full !py-3.5">Sign in</button>

          {import.meta.env.DEV && (
            <p className="mt-6 rounded-xl border border-dashed border-gold-500/60 bg-gold-300/10 px-4 py-3 text-xs leading-relaxed text-ink/60">
              <strong className="text-plum-900">Demo mode</strong> (only shown while developing): sign in with{' '}
              <code className="rounded bg-white px-1.5 py-0.5">{DEMO_ADMIN.username}</code> /{' '}
              <code className="rounded bg-white px-1.5 py-0.5">{DEMO_ADMIN.password}</code>. You&apos;ll be asked to choose a new password.
            </p>
          )}
          <Link to="/" className="mt-8 block text-center text-sm text-ink/50 hover:text-plum-900">← Back to website</Link>
        </form>
      </div>
    </div>
  )
}
