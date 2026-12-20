import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import { changePassword, MIN_PASSWORD } from '../../lib/auth'
import { Field, inputCls } from '../ui'

export default function ChangePassword() {
  const { user, refresh, logout } = useAuth()
  const { toast } = useApp()
  const navigate = useNavigate()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')

  if (!user) return null
  const forced = user.mustChange

  function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (next !== confirm) return setError('The new passwords don’t match.')
    try {
      changePassword(user!.username, current, next)
      refresh()
      toast('Password updated')
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not change password.')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-6 py-12">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-plum-900/10 bg-white p-8 shadow-xl shadow-plum-900/5 sm:p-10">
        <img src="/brand/logo-dark.png" alt="Rivak Enterprises" className="mb-6 h-12 w-auto" />
        <h1 className="font-sans text-2xl font-semibold text-plum-900">{forced ? 'Choose your own password' : 'Change password'}</h1>
        <p className="mt-2 text-sm text-ink/55">
          {forced ? `Welcome, ${user.name}. You’re using a temporary password, so please set a new one before continuing.` : 'Pick something only you know.'}
        </p>

        <div className="mt-7 space-y-5">
          <Field label={forced ? 'Temporary password' : 'Current password'} htmlFor="c">
            <input id="c" type="password" autoComplete="current-password" autoFocus value={current} onChange={(e) => setCurrent(e.target.value)} className={inputCls} />
          </Field>
          <Field label="New password" htmlFor="n" hint={`At least ${MIN_PASSWORD} characters, with letters and numbers.`}>
            <input id="n" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Confirm new password" htmlFor="cf">
            <input id="cf" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls} />
          </Field>
        </div>

        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <button type="submit" className="btn-plum mt-7 w-full !py-3.5">Update password</button>
        {forced ? (
          <button type="button" onClick={() => { logout(); navigate('/admin/login') }} className="mt-4 block w-full text-center text-sm text-ink/50 hover:text-plum-900">Sign out</button>
        ) : (
          <Link to="/admin" className="mt-4 block text-center text-sm text-ink/50 hover:text-plum-900">Cancel</Link>
        )}
      </form>
    </div>
  )
}
