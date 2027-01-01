import { useEffect, useState } from 'react'
import { SITE } from '../config/site'
import { generalMessage, waLink } from '../lib/whatsapp'
import { PhoneIcon, WhatsAppIcon } from './Icons'

/** After this long, stop implying it is nearly ready and offer other ways to reach the shop. */
const LONG_WAIT_S = 90

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

/** Shown in place of the page while the backend is waking up or can't be reached. */
export default function Connecting({ since, onRetry, checking }: { since: number; onRetry: () => void; checking: boolean }) {
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const seconds = Math.max(0, Math.floor((now - since) / 1000))

  return (
    <div className="container-x flex flex-col items-center py-16 text-center sm:py-28">
      <div role="status" className="flex flex-col items-center">
        <div
          aria-hidden="true"
          className="h-12 w-12 animate-spin rounded-full border-2 border-plum-900/10 border-t-plum-900 motion-reduce:animate-none"
        />
        <h1 className="mt-6 text-3xl font-medium text-plum-900 sm:text-5xl">Getting your products ready…</h1>
        <p className="mt-3 max-w-sm text-sm text-ink/60 sm:text-base">
          We’re connecting to our store. This usually takes a little longer when the shop has been inactive.
        </p>
      </div>
      <p className="mt-7 text-3xl tabular-nums text-plum-900">{clock(seconds)}</p>
      <p className="mt-1 text-xs text-ink/50">Time elapsed</p>

      {seconds >= LONG_WAIT_S && (
        <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
          <p className="text-sm text-ink/60">Taking longer than usual. You can message us for orders and enquiries.</p>
          <a href={waLink(generalMessage())} target="_blank" rel="noopener noreferrer" className="btn-wa">
            <WhatsAppIcon width={18} height={18} /> Chat on WhatsApp
          </a>
          <button onClick={onRetry} disabled={checking} className="btn-ghost disabled:opacity-50">
            {checking ? 'Checking…' : 'Try again'}
          </button>
          <a href={`tel:${SITE.phoneTel}`} className="flex items-center justify-center gap-2 text-sm text-ink/60">
            <PhoneIcon width={14} height={14} /> {SITE.phoneDisplay}
          </a>
        </div>
      )}
    </div>
  )
}
