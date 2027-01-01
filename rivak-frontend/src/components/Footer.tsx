import { Link } from 'react-router-dom'
import { SITE } from '../config/site'
import { generalMessage, waLink } from '../lib/whatsapp'
import { InstagramIcon, WhatsAppIcon } from './Icons'

const link = 'text-white/70 transition hover:text-gold-300'
const social = 'rounded-full border border-white/20 p-2.5 transition hover:border-gold-400 hover:bg-gold-400 hover:text-plum-950'

const colHead = 'mb-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-400 sm:mb-4'

const COLUMNS = [
  {
    title: 'Shop',
    links: [
      ['/shop?sort=new', 'New In'],
      ['/shop/ladies', 'Ladies'],
      ['/shop/kids', 'Kids'],
      ['/shop?sort=discount', 'Offers'],
    ],
  },
]

export default function Footer() {
  return (
    <footer className="mt-10 overflow-hidden rounded-t-[1.25rem] sm:mt-28 sm:rounded-t-[2.5rem] bg-plum-950 text-white">
      <div className="container-x">
        <div className="grid gap-5 py-6 sm:grid-cols-2 sm:gap-10 sm:py-12 lg:grid-cols-[1.4fr_2fr_1.3fr]">
          <div className="flex items-center justify-between sm:block">
            <img src="/brand/logo.png" alt="Rivak Enterprises" className="h-9 w-auto sm:h-16" />
            <div className="flex gap-2.5 sm:mt-6">
              <a href={SITE.instagram.url} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={social}>
                <InstagramIcon width={16} height={16} />
              </a>
              <a href={waLink(generalMessage())} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className={social}>
                <WhatsAppIcon width={16} height={16} />
              </a>
            </div>
          </div>

          <div className="border-t border-white/10 pt-4 sm:border-0 sm:pt-0">
            {COLUMNS.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <h3 className={colHead}>{c.title}</h3>
                <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] sm:block sm:space-y-3 sm:text-sm">
                  {c.links.map(([to, label]) => (
                    <li key={to}><Link className={link} to={to}>{label}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className="border-t border-white/10 pt-4 sm:col-span-2 sm:border-0 sm:pt-0 lg:col-span-1">
            <h3 className={colHead}>Visit &amp; contact</h3>
            <ul className="space-y-1.5 text-xs leading-relaxed text-white/70 sm:text-sm">
              <li>{SITE.address.join(', ')}</li>
              <li><a href={`tel:${SITE.phoneTel}`} className={link}>{SITE.phoneDisplay}</a></li>
              <li><a href={`mailto:${SITE.email}`} className={`${link} break-all`}>{SITE.email}</a></li>
              <li>{SITE.hours[0].days}, {SITE.hours[0].time}</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-1 border-t border-white/10 py-3 text-center text-[11px] text-white/40 sm:flex-row sm:py-6 sm:text-xs">
          <p>© {new Date().getFullYear()} {SITE.name}</p>
          <p>Please confirm price &amp; availability on WhatsApp.</p>
        </div>
      </div>
    </footer>
  )
}
