import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { KeyIcon, PlusIcon, TrashIcon } from '../../components/Icons'
import { useApp } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import { createUser, deleteUser, generatePassword, listUsers, resetPassword, updateUser } from '../../lib/auth'
import type { AdminUser, Role } from '../../types'
import { Badge, Card, ConfirmDialog, Field, inputCls, PageHeader, Toggle } from '../ui'

export default function Users() {
  const { user: me } = useAuth()
  const { toast } = useApp()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ username: '', name: '', role: 'STAFF' as Role, password: generatePassword() })
  const [error, setError] = useState('')
  const [reveal, setReveal] = useState<{ username: string; password: string; reason: string } | null>(null)
  const [del, setDel] = useState<AdminUser | null>(null)

  const refresh = useCallback(
    () => listUsers().then(setUsers).catch((e) => toast(e instanceof Error ? e.message : 'Could not load users.')),
    [toast],
  )
  useEffect(() => {
    void refresh()
  }, [refresh])

  async function attempt(work: () => Promise<unknown>, ok?: string) {
    try {
      await work()
      await refresh()
      if (ok) toast(ok)
      return true
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Something went wrong')
      return false
    }
  }

  async function add(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      await createUser(form)
      setReveal({ username: form.username.trim(), password: form.password, reason: 'Account created' })
      setAdding(false)
      setForm({ username: '', name: '', role: 'STAFF', password: generatePassword() })
      refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create user.')
    }
  }

  async function reset(u: AdminUser) {
    const pw = generatePassword()
    if (await attempt(() => resetPassword(u.id, pw))) setReveal({ username: u.username, password: pw, reason: 'Password reset' })
  }

  return (
    <>
      <PageHeader
        title="Staff & users"
        subtitle="Create logins for your staff. Staff can manage products; only Admins can manage users."
        actions={<button onClick={() => setAdding(!adding)} className="btn-plum !py-2.5"><PlusIcon width={17} height={17} /> Add staff member</button>}
      />

      {adding && (
        <Card title="New staff member" className="mb-6">
          <form onSubmit={add} className="grid gap-5 sm:grid-cols-2" noValidate>
            <Field label="Full name" required htmlFor="nm"><input id="nm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} autoFocus /></Field>
            <Field label="Username" required htmlFor="un" hint="Used to sign in. Letters, numbers, dots, dashes, underscores."><input id="un" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className={inputCls} autoComplete="off" /></Field>
            <Field label="Role" htmlFor="rl" hint={form.role === 'ADMIN' ? 'Admins can also manage users.' : 'Staff can add and edit products.'}>
              <select id="rl" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })} className={inputCls}>
                <option value="STAFF">Staff</option>
                <option value="ADMIN">Admin</option>
              </select>
            </Field>
            <Field label="Temporary password" htmlFor="pw" hint="They’ll be asked to choose their own at first sign-in.">
              <div className="flex gap-2">
                <input id="pw" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputCls + ' font-mono'} autoComplete="off" />
                <button type="button" onClick={() => setForm({ ...form, password: generatePassword() })} className="btn-ghost shrink-0 !px-4 !py-2.5">New</button>
              </div>
            </Field>
            {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">{error}</p>}
            <div className="flex justify-end gap-3 sm:col-span-2">
              <button type="button" onClick={() => setAdding(false)} className="btn-ghost !py-2.5">Cancel</button>
              <button type="submit" className="btn-plum !py-2.5">Create account</button>
            </div>
          </form>
        </Card>
      )}

      {reveal && (
        <div className="mb-6 rounded-2xl border border-gold-500/50 bg-gold-300/15 p-5">
          <p className="text-sm font-semibold text-plum-900">{reveal.reason} — share these details with {reveal.username}</p>
          <p className="mt-2 font-mono text-sm">Username: <strong>{reveal.username}</strong> &nbsp; Temporary password: <strong>{reveal.password}</strong></p>
          <p className="mt-2 text-xs text-ink/55">This is the only time the password is shown. They must change it when they first sign in.</p>
          <div className="mt-3 flex gap-3">
            <button onClick={() => navigator.clipboard?.writeText(`Username: ${reveal.username}\nTemporary password: ${reveal.password}`).then(() => toast('Copied'))} className="btn-ghost !px-4 !py-2">Copy</button>
            <button onClick={() => setReveal(null)} className="text-sm text-ink/55 hover:text-plum-900">Dismiss</button>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-plum-900/10 bg-white shadow-sm">
        <ul className="divide-y divide-plum-900/8">
          {users.map((u) => {
            const isMe = u.username === me?.username
            return (
              <li key={u.username} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-plum-900 text-sm font-semibold text-gold-300">{u.name.charAt(0).toUpperCase()}</span>
                <div className="min-w-0 flex-1 basis-48">
                  <p className="flex flex-wrap items-center gap-2 font-medium text-ink">
                    {u.name} {isMe && <Badge tone="gold">You</Badge>}
                  </p>
                  <p className="text-sm text-ink/50">@{u.username}{u.lastLogin ? ` · last sign-in ${new Date(u.lastLogin).toLocaleDateString()}` : ' · never signed in'}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={u.role === 'ADMIN' ? 'plum' : 'gray'}>{u.role === 'ADMIN' ? 'Admin' : 'Staff'}</Badge>
                  {u.mustChange && <Badge tone="gold">Temp password</Badge>}
                  {!u.active && <Badge tone="red">Disabled</Badge>}
                </div>
                <label className="flex items-center gap-2 text-xs text-ink/55">
                  <Toggle label={`${u.name} active`} checked={u.active} disabled={isMe} onChange={(v) => attempt(() => updateUser(u.id, { active: v }), v ? 'Account enabled' : 'Account disabled')} />
                  Active
                </label>
                <select
                  aria-label={`Role for ${u.name}`}
                  value={u.role}
                  disabled={isMe}
                  onChange={(e) => attempt(() => updateUser(u.id, { role: e.target.value as Role }), 'Role updated')}
                  className="rounded-xl border border-plum-900/15 bg-white px-3 py-2 text-sm disabled:opacity-50"
                >
                  <option value="STAFF">Staff</option>
                  <option value="ADMIN">Admin</option>
                </select>
                <div className="flex gap-1">
                  <button onClick={() => reset(u)} disabled={isMe} aria-label={`Reset password for ${u.name}`} title="Reset password" className="rounded-full p-2.5 text-plum-800 hover:bg-plum-900/5 disabled:opacity-30"><KeyIcon width={18} height={18} /></button>
                  <button onClick={() => setDel(u)} disabled={isMe} aria-label={`Delete ${u.name}`} title="Delete" className="rounded-full p-2.5 text-red-600 hover:bg-red-50 disabled:opacity-30"><TrashIcon width={18} height={18} /></button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
      <p className="mt-4 text-xs text-ink/45">You can&apos;t disable, demote or delete your own account. Change your own password from the sidebar.</p>

      {del && (
        <ConfirmDialog
          title={`Delete ${del.name}?`}
          body="They will no longer be able to sign in. Products they edited stay as they are."
          confirmLabel="Delete user"
          danger
          onCancel={() => setDel(null)}
          onConfirm={() => {
            attempt(() => deleteUser(del.id), 'User deleted')
            setDel(null)
          }}
        />
      )}
    </>
  )
}
