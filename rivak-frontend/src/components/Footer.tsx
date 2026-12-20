import { Link } from 'react-router-dom'
import { SITE } from '../config/site'
import { generalMessage, waLink } from '../lib/whatsapp'
import { InstagramIcon, WhatsAppIcon } from './Icons'

const colHead = 'mb-5 text-[11px] font-medium uppercase tracking-[0.25em] text-gold-400'
const link = 'text-white/70 transition hover:text-gold-300'

export default function Footer() {
  return (
    <footer className="mt-28 overflow-hidden rounded-t-[2.5rem] bg-plum-950 text-white">
      <div className="container-x">
        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            <img src="/brand/logo.png" alt="Rivak Enterprises" className="h-16 w-auto" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">
              Graceful ethnic and everyday wear for ladies, girls and boys. Browse, choose, and order in a tap.
            </p>
            <div className="mt-6 flex gap-3">
              <a href={SITE.instagram.url} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="rounded-full border border-white/20 p-3 transition hover:border-gold-400 hover:bg-gold-400 hover:text-plum-950">
                <InstagramIcon width={18} height={18} />
              </a>
              <a href={waLink(generalMessage())} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="rounded-full border border-white/20 p-3 transition hover:border-gold-400 hover:bg-gold-400 hover:text-plum-950">
                <WhatsAppIcon width={18} height={18} />
              </a>
            </div>
          </div>

          <div>
            <h3 className={colHead}>Shop</h3>
            <ul className="space-y-3 text-sm">
              <li><Link className={link} to="/shop?sort=new">New In</Link></li>
              <li><Link className={link} to="/shop/ladies">Ladies</Link></li>
              <li><Link className={link} to="/shop/kids/girls">Girls</Link></li>
              <li><Link className={link} to="/shop/kids/boys">Boys</Link></li>
              <li><Link className={link} to="/shop?sort=discount">Offers</Link></li>
            </ul>
          </div>

          <div>
            <h3 className={colHead}>Company</h3>
            <ul className="space-y-3 text-sm">
              <li><Link className={link} to="/about">About us</Link></li>
              <li><Link className={link} to="/contact">Contact</Link></li>
              <li><Link className={link} to="/wishlist">My wishlist</Link></li>
            </ul>
          </div>

          <div>
            <h3 className={colHead}>Visit &amp; contact</h3>
            <ul className="space-y-3 text-sm text-white/70">
              <li>{SITE.address.join(', ')}</li>
              <li><a href={`tel:${SITE.phoneTel}`} className={link}>{SITE.phoneDisplay}</a></li>
              <li><a href={`mailto:${SITE.email}`} className={`${link} break-all`}>{SITE.email}</a></li>
              <li>{SITE.hours[0].days}<br />{SITE.hours[0].time}</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 py-6 text-xs text-white/40 sm:flex-row">
          <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          <p>Prices are indicative — please confirm availability &amp; final price on WhatsApp.</p>
        </div>
      </div>
    </footer>
  )
}
