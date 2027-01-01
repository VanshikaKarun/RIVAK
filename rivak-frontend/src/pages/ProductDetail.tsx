import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckIcon, CloseIcon, PlusIcon, ShareIcon, WhatsAppIcon } from '../components/Icons'
import PriceTag from '../components/PriceTag'
import ProductCard from '../components/ProductCard'
import SectionHeading from '../components/SectionHeading'
import SizePicker from '../components/SizePicker'
import WishlistButton from '../components/WishlistButton'
import { SITE } from '../config/site'
import { useApp } from '../context/AppContext'
import { CATEGORIES } from '../data/products'
import { useAsync } from '../hooks/useAsync'
import { usePageTitle } from '../hooks/usePageTitle'
import { getProduct, getProductsByCodes, getRelated } from '../lib/api'
import { inr, salePrice } from '../lib/format'
import { getRecent, pushRecent } from '../lib/recent'
import { productMessage, waLink } from '../lib/whatsapp'
import NotFound from './NotFound'

function Accordion({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b hairline">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between py-5 text-left">
        <span className="font-display text-lg font-medium text-plum-900 sm:text-2xl">{title}</span>
        <PlusIcon width={20} height={20} className={`text-plum-900 transition duration-300 ${open ? 'rotate-45' : ''}`} />
      </button>
      <div className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr] pb-6 opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="overflow-hidden text-[15px] leading-relaxed text-ink/70">{children}</div>
      </div>
    </div>
  )
}

export default function ProductDetail() {
  const { code = '' } = useParams()
  const { toast, addToCart } = useApp()
  const { data: p, loading } = useAsync(() => getProduct(code), [code])
  const related = useAsync(() => (p ? getRelated(p, 4) : Promise.resolve([])), [p?.id])
  const recent = useAsync(() => getProductsByCodes(getRecent().filter((c) => c !== code).slice(0, 4)), [code])

  const [active, setActive] = useState(0)
  const [size, setSize] = useState('')
  const [zoom, setZoom] = useState(false)
  const [hint, setHint] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const [hovering, setHovering] = useState(false)

  usePageTitle(p?.name)

  useEffect(() => {
    setActive(0)
    setSize('')
    setHint(false)
  }, [code])

  useEffect(() => {
    if (p) pushRecent(p.code)
  }, [p])

  useEffect(() => {
    if (!zoom) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoom(false)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [zoom])

  if (loading && !p) {
    return (
      <div className="container-x grid gap-12 py-12 md:grid-cols-2">
        <div className="skeleton aspect-[4/5] rounded-[2rem]" />
        <div className="space-y-4 pt-6">
          {[40, 80, 30, 60, 100].map((w) => <div key={w} className="skeleton h-8 rounded" style={{ width: `${w}%` }} />)}
        </div>
      </div>
    )
  }
  if (!p) return <NotFound what="product" />

  const cat = CATEGORIES.find((c) => c.slug === p.category)
  const parent = cat?.parent ? CATEGORIES.find((c) => c.slug === cat.parent) : undefined
  const waHref = waLink(productMessage(p, size || undefined))

  function order(e: MouseEvent<HTMLAnchorElement>) {
    if (!size && !hint) {
      e.preventDefault()
      setHint(true)
      toast('Pick a size first — or tap again to ask us for help')
    }
  }

  function add() {
    if (!size && p!.sizes.length > 1) {
      setHint(true)
      toast('Please pick a size first')
      return
    }
    addToCart(p!.code, size || p!.sizes[0])
  }

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: p!.name, url })
      else {
        await navigator.clipboard.writeText(url)
        toast('Link copied')
      }
    } catch {
      /* user cancelled */
    }
  }

  function onMove(e: MouseEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`)
  }

  return (
    <div className="container-x pb-28 pt-6 sm:pt-10 md:pb-10">
      <nav className="mb-6 text-xs uppercase tracking-[0.18em] text-ink/45" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-plum-900">Home</Link>
        {parent && <> / <Link to={`/shop/${parent.slug}`} className="hover:text-plum-900">{parent.name}</Link></>}
        {cat && <> / <Link to={parent ? `/shop/${parent.slug}/${cat.slug}` : `/shop/${cat.slug}`} className="hover:text-plum-900">{cat.name}</Link></>}
      </nav>

      <div className="grid gap-10 md:grid-cols-[1.05fr_1fr] lg:gap-20">
        {/* gallery */}
        <div className="md:sticky md:top-28 md:self-start">
          <button
            onClick={() => setZoom(true)}
            onMouseMove={onMove}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            aria-label="Open image full screen"
            className="relative block w-full cursor-zoom-in overflow-hidden rounded-[2rem] bg-lav-100"
          >
            <img
              src={p.images[active]}
              alt={p.name}
              className={`aspect-[4/5] w-full object-cover object-top transition-transform duration-200 ease-out ${p.inStock ? '' : 'opacity-60 saturate-50'}`}
              style={{ transformOrigin: origin, transform: hovering ? 'scale(1.7)' : 'scale(1)' }}
            />
            <div className="absolute left-4 top-4 flex flex-col items-start gap-2">
              {p.discountPercent ? <span className="rounded-full bg-plum-900 px-3.5 py-1.5 text-xs font-medium tracking-wide text-gold-300">{p.discountPercent}% OFF</span> : null}
              {p.isNew && p.inStock ? <span className="rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-medium uppercase tracking-widest text-plum-900 backdrop-blur">New</span> : null}
            </div>
          </button>
          {p.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {p.images.map((src, i) => (
                <button key={src} onClick={() => setActive(i)} aria-label={`Image ${i + 1}`} className={`w-20 overflow-hidden rounded-xl ring-2 transition ${i === active ? 'ring-plum-900' : 'ring-transparent opacity-60 hover:opacity-100'}`}>
                  <img src={src} alt="" className="aspect-[4/5] w-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* info */}
        <div>
          <p className="eyebrow">{parent ? `${parent.name} · ${cat?.name}` : cat?.name}</p>
          <h1 className="mt-2 text-[1.75rem] font-medium leading-tight text-plum-900 sm:text-5xl">{p.name}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 sm:mt-6 gap-y-2">
            <PriceTag product={p} size="lg" />
            {p.inStock ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700"><CheckIcon width={16} height={16} /> In stock</span>
            ) : (
              <span className="text-sm font-medium text-red-700">Currently sold out</span>
            )}
          </div>
          {p.discountPercent ? <p className="mt-2 text-sm text-gold-600">You save {inr(p.price - salePrice(p))} on this style</p> : null}

          <p className="mt-4 max-w-lg text-sm leading-relaxed sm:mt-6 sm:text-base text-ink/70">{p.description}</p>

          <div className="mt-8">
            <p className="mb-3 text-sm font-medium text-plum-900">
              Size {size ? <span className="font-normal text-ink/55">· {size}</span> : <span className="font-normal text-ink/45">· select one</span>}
            </p>
            <div className={hint && !size ? 'rounded-2xl ring-2 ring-red-300 ring-offset-8 ring-offset-ivory' : ''}>
              <SizePicker sizes={p.sizes} value={size} onChange={(s) => { setSize(s); setHint(false) }} />
            </div>
          </div>

          <div className="mt-7 flex gap-3">
            <button onClick={add} disabled={!p.inStock} className="btn-plum flex-1 !py-4 disabled:pointer-events-none disabled:opacity-40">
              {p.inStock ? 'Add to cart' : 'Sold out'}
            </button>
            <WishlistButton product={p} size={56} className="!bg-white ring-1 ring-plum-900/15" />
            <button onClick={share} aria-label="Share" className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-plum-900 ring-1 ring-plum-900/15 transition hover:scale-105">
              <ShareIcon width={21} height={21} />
            </button>
          </div>
          <a href={waHref} onClick={order} target="_blank" rel="noopener noreferrer" className="btn-wa mt-3 w-full !py-4 shadow-lg shadow-wa/25">
            <WhatsAppIcon width={20} height={20} /> {p.inStock ? 'Order on WhatsApp' : 'Ask about availability'}
          </a>
          <p className="mt-3 text-xs text-ink/45">Opens WhatsApp with this product&apos;s details filled in. No payment is taken on this site.</p>

          <div className="mt-10 border-t hairline">
            <Accordion title="Product details" defaultOpen>
              <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-3">
                {[
                  ['Code', p.code],
                  ['Colour', p.colour],
                  ['Fabric', p.fabric],
                  [cat?.slug === 'ladies' ? 'Fit' : 'Age range', p.fit],
                  ['Sizes', p.sizes.join(', ')],
                ].map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-ink/45">{k}</dt>
                    <dd className="font-medium text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </Accordion>
            <Accordion title="How to order">
              <ol className="list-decimal space-y-2 pl-5">
                <li>Choose your size, then add to cart or order straight away.</li>
                <li>Tap <strong>Order on WhatsApp</strong> — the product details are filled in for you.</li>
                <li>We confirm availability, delivery and payment with you on chat.</li>
              </ol>
            </Accordion>
            <Accordion title="Need help?">
              Message us on WhatsApp or call{' '}
              <a href={`tel:${SITE.phoneTel}`} className="font-medium text-plum-800 underline underline-offset-4">{SITE.phoneDisplay}</a>{' '}
              — we&apos;re happy to help with sizing and colour.
            </Accordion>
          </div>
        </div>
      </div>

      {related.data && related.data.length > 0 && (
        <section className="pt-12 sm:pt-24">
          <SectionHeading eyebrow="You may also like" title="Similar styles" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {related.data.map((r) => <ProductCard key={r.id} product={r} />)}
          </div>
        </section>
      )}

      {recent.data && recent.data.length > 0 && (
        <section className="pt-12 sm:pt-24">
          <SectionHeading eyebrow="Pick up where you left off" title="Recently viewed" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {recent.data.map((r) => <ProductCard key={r.id} product={r} />)}
          </div>
        </section>
      )}

      {/* sticky mobile order bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t hairline bg-ivory/95 px-4 py-3 shadow-[0_-10px_30px_-15px_rgba(59,10,69,0.3)] backdrop-blur-lg md:hidden">
        <div className="min-w-0">
          <p className="truncate text-xs text-ink/50">{size ? `Size ${size}` : 'Select a size'}</p>
          <p className="text-xl font-semibold text-plum-900">{inr(salePrice(p))}</p>
        </div>
        <button onClick={add} disabled={!p.inStock} className="btn-plum ml-auto !px-5 disabled:opacity-40">
          {p.inStock ? 'Add to cart' : 'Sold out'}
        </button>
        <a href={waHref} onClick={order} target="_blank" rel="noopener noreferrer" className="btn-wa !px-4" aria-label={p.inStock ? 'Order on WhatsApp' : 'Ask about availability'}>
          <WhatsAppIcon width={20} height={20} />
        </a>
      </div>

      {zoom && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-plum-950/95 p-4" role="dialog" aria-modal="true" onClick={() => setZoom(false)} style={{ animation: 'fade-in .25s ease both' }}>
          <button className="absolute right-4 top-4 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" aria-label="Close" onClick={() => setZoom(false)}>
            <CloseIcon width={24} height={24} />
          </button>
          <img src={p.images[active]} alt={p.name} className="max-h-full max-w-full rounded-2xl object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  )
}
