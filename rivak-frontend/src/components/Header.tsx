import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { SITE } from '../config/site'
import { useApp } from '../context/AppContext'
import { CartIcon, CloseIcon, HeartIcon, MenuIcon, PhoneIcon, SearchIcon, WhatsAppIcon } from './Icons'
import SearchOverlay from './SearchOverlay'
import { generalMessage, waLink } from '../lib/whatsapp'

const NAV = [
  { to: '/shop?sort=new', label: 'New In', match: false },
  { to: '/shop/ladies', label: 'Ladies', match: true },
  { to: '/shop/kids', label: 'Kids', match: true },
  { to: '/shop?sort=discount', label: 'Offers', match: false },
]

const underline =
  "relative py-1 text-[13px] font-medium uppercase tracking-[0.16em] text-ink/80 transition hover:text-plum-900 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold-500 after:transition after:duration-300 hover:after:scale-x-100"

export default function Header() {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { wishlist, cartCount } = useApp()
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
    setSearch(false)
  }, [pathname])

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <div className="bg-plum-950 text-[11.5px] tracking-wide text-white/85">
        <div className="container-x flex h-9 items-center justify-center gap-5">
          <span className="hidden sm:inline">New season styles are in</span>
          <span className="hidden text-gold-400 sm:inline">✦</span>
          <a href={`tel:${SITE.phoneTel}`} className="flex items-center gap-1.5 hover:text-gold-300">
            <PhoneIcon width={12} height={12} /> Order on WhatsApp · {SITE.phoneDisplay}
          </a>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 transition duration-300 ${
          scrolled ? 'border-b hairline bg-ivory/85 shadow-[0_8px_30px_-18px_rgba(59,10,69,0.35)] backdrop-blur-xl' : 'bg-ivory'
        }`}
      >
        <div className="container-x grid h-16 grid-cols-[1fr_auto_1fr] items-center sm:h-24">
          {/* left */}
          <div className="flex items-center">
            <button className="-ml-2 rounded-full p-2.5 hover:bg-plum-900/5 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <MenuIcon className="h-[22px] w-[22px]" />
            </button>
            <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
              {NAV.map((n) =>
                n.match ? (
                  <NavLink key={n.to} to={n.to} className={({ isActive }) => `${underline} ${isActive ? '!text-plum-900 after:!scale-x-100' : ''}`}>
                    {n.label}
                  </NavLink>
                ) : (
                  <Link key={n.to} to={n.to} className={underline}>{n.label}</Link>
                ),
              )}
            </nav>
          </div>

          {/* logo */}
          <Link to="/" aria-label="Rivak Enterprises — home" className="justify-self-center">
            <img src="/brand/logo-dark.png" alt="Rivak Enterprises" className="h-11 w-auto sm:h-[3.75rem]" />
          </Link>

          {/* right */}
          <div className="flex items-center justify-end sm:gap-2">
            <Link to="/contact" className={`${underline} mr-3 hidden xl:inline-block`}>Contact</Link>
            <button onClick={() => setSearch(true)} aria-label="Search" className="rounded-full p-1.5 sm:p-2.5 hover:bg-plum-900/5">
              <SearchIcon className="h-[19px] w-[19px] sm:h-[23px] sm:w-[23px]" />
            </button>
            <Link to="/wishlist" aria-label={`Wishlist (${wishlist.length})`} className="relative rounded-full p-1.5 hover:bg-plum-900/5 sm:p-2.5">
              <HeartIcon filled={wishlist.length > 0} className={`h-[19px] w-[19px] sm:h-[23px] sm:w-[23px] ${wishlist.length ? 'text-[#c0392b]' : ''}`} />
              {wishlist.length > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-plum-900 px-1 text-[9px] font-semibold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link to="/cart" aria-label={`Cart (${cartCount})`} className="relative rounded-full p-1.5 hover:bg-plum-900/5 sm:p-2.5">
              <CartIcon className="h-[19px] w-[19px] sm:h-[22px] sm:w-[22px]" />
              {cartCount > 0 && (
                <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-plum-900 px-1 text-[9px] font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
            <a href={waLink(generalMessage())} target="_blank" rel="noopener noreferrer" className="btn-wa ml-2 hidden !px-5 !py-2.5 md:inline-flex">
              <WhatsAppIcon width={17} height={17} /> Chat
            </a>
          </div>
        </div>
      </header>

      {search && <SearchOverlay onClose={() => setSearch(false)} />}

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button className="absolute inset-0 bg-plum-950/60 backdrop-blur-sm" aria-label="Close menu" onClick={() => setOpen(false)} style={{ animation: 'fade-in .25s ease both' }} />
          <div className="absolute inset-y-0 left-0 flex w-[70%] max-w-[17rem] flex-col bg-ivory shadow-2xl" style={{ animation: 'drawer .45s var(--ease-out-expo) both' }}>
            <div className="flex items-center justify-between py-3 pl-5 pr-3">
              <img src="/brand/logo-dark.png" alt="Rivak Enterprises" className="h-9 w-auto" />
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-full p-2.5 hover:bg-plum-900/5">
                <CloseIcon width={20} height={20} />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5" aria-label="Mobile">
              {[
                ...NAV.map((n) => [n.to, n.label] as const),
                ['/cart', `Cart${cartCount ? ` (${cartCount})` : ''}`] as const,
                ['/wishlist', `Wishlist${wishlist.length ? ` (${wishlist.length})` : ''}`] as const,
              ].map(([to, label]) => (
                <Link key={to} to={to} className="block border-b hairline py-3 text-[15px] text-plum-900 transition hover:text-gold-600">
                  {label}
                </Link>
              ))}
            </nav>
            <div className="space-y-2.5 p-4">
              <a href={waLink(generalMessage())} target="_blank" rel="noopener noreferrer" className="btn-wa w-full !py-2.5 !text-[13px]">
                <WhatsAppIcon width={16} height={16} /> Chat on WhatsApp
              </a>
              <a href={`tel:${SITE.phoneTel}`} className="block text-center text-xs text-ink/60">{SITE.phoneDisplay}</a>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
