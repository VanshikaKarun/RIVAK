import { useEffect, type ReactNode } from 'react'

export const inputCls =
  'w-full rounded-xl border border-plum-900/15 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-ink/30 focus:border-plum-900 focus:ring-4 focus:ring-plum-900/5 disabled:bg-lav-50 disabled:text-ink/50'

export function Field({
  label,
  hint,
  error,
  required,
  children,
  htmlFor,
}: {
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
  htmlFor?: string
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-plum-900">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      {children}
      {error ? <p className="mt-1.5 text-xs text-red-600">{error}</p> : hint ? <p className="mt-1.5 text-xs text-ink/50">{hint}</p> : null}
    </div>
  )
}

export function Card({ title, subtitle, children, className = '', action }: { title?: string; subtitle?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={`rounded-2xl border border-plum-900/10 bg-white p-5 shadow-sm sm:p-6 ${className}`}>
      {(title || action) && (
        <header className="mb-5 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-sans text-base font-semibold text-plum-900">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-sm text-ink/55">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="font-sans text-2xl font-semibold tracking-tight text-plum-900 sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink/55">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  )
}

export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-block h-6 w-11 shrink-0 rounded-full transition disabled:opacity-40 ${checked ? 'bg-emerald-500' : 'bg-plum-900/20'}`}
    >
      <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? 'translate-x-5' : ''}`} />
    </button>
  )
}

export function Badge({ children, tone = 'gray' }: { children: ReactNode; tone?: 'gray' | 'green' | 'red' | 'gold' | 'plum' }) {
  const tones = {
    gray: 'bg-gray-100 text-gray-600',
    green: 'bg-emerald-50 text-emerald-700',
    red: 'bg-red-50 text-red-700',
    gold: 'bg-gold-300/30 text-gold-600',
    plum: 'bg-plum-100 text-plum-800',
  }
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>{children}</span>
}

export function ConfirmDialog({
  title,
  body,
  confirmLabel = 'Confirm',
  danger,
  onConfirm,
  onCancel,
}: {
  title: string
  body: ReactNode
  confirmLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-plum-950/60 p-4 backdrop-blur-sm" role="alertdialog" aria-modal="true" aria-label={title} onClick={onCancel}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-sans text-lg font-semibold text-plum-900">{title}</h2>
        <div className="mt-2 text-sm leading-relaxed text-ink/65">{body}</div>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} className="btn-ghost !py-2.5">Cancel</button>
          <button
            onClick={onConfirm}
            autoFocus
            className={`btn !py-2.5 text-white ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-plum-900 hover:bg-plum-800'}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export function Stat({ label, value, sub, tone = 'plum' }: { label: string; value: ReactNode; sub?: string; tone?: 'plum' | 'green' | 'red' | 'gold' }) {
  const dot = { plum: 'bg-plum-700', green: 'bg-emerald-500', red: 'bg-red-500', gold: 'bg-gold-500' }[tone]
  return (
    <div className="rounded-2xl border border-plum-900/10 bg-white p-5 shadow-sm">
      <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink/50">
        <span className={`h-2 w-2 rounded-full ${dot}`} /> {label}
      </p>
      <p className="mt-3 text-4xl font-semibold tracking-tight text-plum-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-ink/45">{sub}</p>}
    </div>
  )
}
