import { useLocation } from 'react-router-dom'
import { generalMessage, waLink } from '../lib/whatsapp'
import { WhatsAppIcon } from './Icons'

/** Floating WhatsApp button. On phones it's replaced by the sticky bar on product pages. */
export default function WhatsAppFab() {
  const { pathname } = useLocation()
  // these pages have their own WhatsApp button on phones
  const hideOnPhone = pathname.startsWith('/product/') || pathname === '/cart'
  return (
    <a
      href={waLink(generalMessage())}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className={`group fixed bottom-4 right-4 z-30 items-center gap-2 rounded-full bg-wa p-3 sm:p-3.5 text-white shadow-xl shadow-black/20 transition hover:bg-wa-dark hover:shadow-2xl ${
        hideOnPhone ? 'hidden md:flex' : 'flex'
      }`}
    >
      <WhatsAppIcon width={26} height={26} />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-medium transition-all duration-300 group-hover:max-w-40 group-hover:pr-2 sm:inline">
        Chat with us
      </span>
    </a>
  )
}
