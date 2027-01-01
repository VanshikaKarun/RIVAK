import { SITE } from '../config/site'
import { generalMessage, waLink } from '../lib/whatsapp'
import { PhoneIcon, WhatsAppIcon } from './Icons'

/** Shown in place of the page while the backend can't be reached. */
export default function Maintenance({ onRetry, checking }: { onRetry: () => void; checking: boolean }) {
  return (
    <div className="container-x flex flex-col items-center py-16 text-center sm:py-28" role="status">
      <p className="eyebrow">Be right back</p>
      <h1 className="mt-3 text-3xl font-medium text-plum-900 sm:text-5xl">We’re under maintenance</h1>
      <p className="mt-3 max-w-sm text-sm text-ink/60 sm:text-base">
        Our collection is taking a short break. Please check again soon, or message us on WhatsApp for orders and enquiries.
      </p>
      <div className="mt-7 flex w-full max-w-xs flex-col gap-3">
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
    </div>
  )
}
