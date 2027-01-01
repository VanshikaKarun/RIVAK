import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import FilterPanel, { PRICE_BUCKETS } from '../components/FilterPanel'
import { CloseIcon, FilterIcon } from '../components/Icons'
import { CardSkeletons } from '../components/ProductCarousel'
import ProductCard from '../components/ProductCard'
import { CATEGORIES } from '../data/products'
import { useAsync } from '../hooks/useAsync'
import { usePageTitle } from '../hooks/usePageTitle'
import { getSizes, listProducts } from '../lib/api'
import type { ListParams } from '../types'

const PAGE = 12

const SORTS: { v: NonNullable<ListParams['sort']>; l: string }[] = [
  { v: 'new', l: 'Newest first' },
  { v: 'price-asc', l: 'Price: low to high' },
  { v: 'price-desc', l: 'Price: high to low' },
  { v: 'discount', l: 'Biggest discount' },
]

const PILLS = [
  { to: '/shop', slug: '', label: 'All' },
  { to: '/shop/ladies', slug: 'ladies', label: 'Ladies' },
  { to: '/shop/kids', slug: 'kids', label: 'Kids' },
]

const KID_PILLS = [
  { to: '/shop/kids', slug: 'kids', label: 'All kids' },
  { to: '/shop/kids/girls', slug: 'girls', label: 'Girls' },
  { to: '/shop/kids/boys', slug: 'boys', label: 'Boys' },
]

export default function Shop() {
  const { cat, sub } = useParams()
  const [sp, setSp] = useSearchParams()
  const [sheet, setSheet] = useState(false)
  const [visible, setVisible] = useState(PAGE)

  const slug = sub ?? cat ?? ''
  const category = CATEGORIES.find((c) => c.slug === slug)
  const parent = category?.parent ? CATEGORIES.find((c) => c.slug === category.parent) : undefined
  const invalid = (!!slug && !category) || (!!sub && category?.parent !== cat)

  const q = sp.get('q') ?? ''
  const sort = (sp.get('sort') as ListParams['sort']) ?? 'new'
  const size = sp.get('size') ?? ''
  const price = sp.get('price') ?? ''
  const inStockOnly = sp.get('stock') === '1'

  const featuredOnly = sp.get('featured') === '1'
  const inKids = slug === 'kids' || category?.parent === 'kids'

  usePageTitle(category ? category.name : q ? `Search: ${q}` : featuredOnly ? 'Featured styles' : 'All Products')

  const sizes = useAsync(() => getSizes(slug || undefined), [slug])
  const list = useAsync(
    () => listProducts({ category: slug || undefined, q, sort, size: size || undefined, price: price || undefined, inStockOnly, featuredOnly }),
    [slug, q, sort, size, price, inStockOnly, featuredOnly],
  )

  useEffect(() => setVisible(PAGE), [slug, q, sort, size, price, inStockOnly, featuredOnly])

  useEffect(() => {
    document.body.style.overflow = sheet ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [sheet])

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(sp)
    if (value && !(key === 'sort' && value === 'new')) next.set(key, value)
    else next.delete(key)
    setSp(next, { replace: true })
  }
  const clearAll = () => {
    const next = new URLSearchParams()
    if (sort !== 'new') next.set('sort', sort)
    setSp(next, { replace: true })
  }

  const chips: { label: string; clear: () => void }[] = []
  if (q) chips.push({ label: `“${q}”`, clear: () => setParam('q', '') })
  if (size) chips.push({ label: `Size ${size}`, clear: () => setParam('size', '') })
  if (price) chips.push({ label: PRICE_BUCKETS.find((b) => b.v === price)?.l ?? price, clear: () => setParam('price', '') })
  if (inStockOnly) chips.push({ label: 'In stock', clear: () => setParam('stock', '') })
  if (featuredOnly) chips.push({ label: 'Featured', clear: () => setParam('featured', '') })

  const items = list.data ?? []
  const shown = items.slice(0, visible)
  const firstLoad = list.loading && !list.data

  if (invalid) {
    return (
      <div className="container-x py-28 text-center">
        <h1 className="text-6xl text-plum-900">Category not found</h1>
        <Link to="/shop" className="btn-plum mt-8">Browse all products</Link>
      </div>
    )
  }

  const filterProps = { q, size, price, inStockOnly, sizes: sizes.data ?? [], onChange: (k: 'q' | 'size' | 'price' | 'stock', v: string) => setParam(k, v) }
  const title = category?.name ?? (q ? `Results for “${q}”` : featuredOnly ? 'Featured styles' : 'All products')

  return (
    <div className="container-x pb-8 pt-5 sm:pt-12">
      {/* heading */}
      <nav className="mb-3 text-[11px] uppercase sm:mb-5 sm:text-xs tracking-[0.18em] text-ink/45" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-plum-900">Home</Link> / <Link to="/shop" className="hover:text-plum-900">Shop</Link>
        {parent && <> / <Link to={`/shop/${parent.slug}`} className="hover:text-plum-900">{parent.name}</Link></>}
        {category && <> / <span className="text-plum-900">{category.name}</span></>}
      </nav>
      <div className="flex flex-col justify-between gap-4 sm:gap-6 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-3xl font-medium leading-tight text-plum-900 sm:text-6xl">
            {title}
          </h1>
          {category && <p className="mt-1.5 max-w-xl text-sm text-ink/60 sm:mt-4 sm:text-base">{category.blurb}</p>}
        </div>
        <div className="space-y-2">
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="tablist" aria-label="Categories">
          {PILLS.map((p) => {
            const on = p.slug === slug || (p.slug === 'kids' && inKids)
            return (
              <Link
                key={p.label}
                to={p.to}
                role="tab"
                aria-selected={on}
                className={`shrink-0 rounded-full border px-4 py-2 text-[13px] font-medium transition sm:px-5 sm:py-2.5 sm:text-sm ${
                  on ? 'border-plum-900 bg-plum-900 text-white' : 'border-plum-900/15 bg-white hover:border-plum-900'
                }`}
              >
                {p.label}
              </Link>
            )
          })}
        </div>
        {inKids && (
          <div className="flex gap-2" aria-label="Kids sections">
            {KID_PILLS.map((p) => (
              <Link
                key={p.slug}
                to={p.to}
                aria-current={p.slug === slug ? 'page' : undefined}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${p.slug === slug ? 'bg-lav-200 text-plum-900' : 'text-ink/55 hover:text-plum-900'}`}
              >
                {p.label}
              </Link>
            ))}
          </div>
        )}
        </div>
      </div>

      {/* toolbar */}
      <div className="sticky top-16 z-20 -mx-5 mt-4 sm:mt-8 flex items-center justify-between gap-3 border-y hairline bg-ivory/90 px-5 py-3 backdrop-blur-lg sm:top-24 sm:-mx-8 sm:px-8 lg:static lg:mx-0 lg:border-t-0 lg:bg-transparent lg:px-0 lg:backdrop-blur-none">
        <button
          onClick={() => setSheet(true)}
          className="inline-flex items-center gap-2 rounded-full border border-plum-900/20 bg-white px-5 py-2.5 text-sm font-medium lg:hidden"
        >
          <FilterIcon width={16} height={16} /> Filters
          {chips.length > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-plum-900 px-1 text-[11px] text-white">{chips.length}</span>}
        </button>
        <p className="hidden text-sm text-ink/55 lg:block" aria-live="polite">
          {firstLoad ? 'Loading…' : `${items.length} ${items.length === 1 ? 'style' : 'styles'}`}
        </p>
        <label className="flex items-center gap-2 text-sm">
          <span className="hidden text-ink/50 sm:inline">Sort</span>
          <select
            value={sort}
            onChange={(e) => setParam('sort', e.target.value)}
            className="rounded-full border border-plum-900/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-plum-900"
          >
            {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-5 grid gap-12 sm:mt-8 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-32">
            <FilterPanel {...filterProps} />
          </div>
        </aside>

        <div>
          {chips.length > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <button key={c.label} onClick={c.clear} className="inline-flex items-center gap-1.5 rounded-full bg-lav-200 px-3.5 py-1.5 text-sm text-plum-900 transition hover:bg-lav-300">
                  {c.label} <CloseIcon width={14} height={14} />
                </button>
              ))}
              <button onClick={clearAll} className="px-2 text-sm text-ink/55 underline underline-offset-4 hover:text-plum-900">Clear all</button>
            </div>
          )}

          {firstLoad ? (
            <CardSkeletons n={6} />
          ) : items.length === 0 ? (
            <div className="rounded-[2rem] border hairline bg-white px-6 py-24 text-center">
              <p className="font-display text-2xl text-plum-900 sm:text-5xl">Nothing here yet</p>
              <p className="mx-auto mt-3 max-w-sm text-ink/55">No styles match those filters. Try removing one, or ask us on WhatsApp — we may have it in the shop.</p>
              <button onClick={clearAll} className="btn-plum mt-8">Clear filters</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
                {shown.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
              <div className="mt-14 text-center">
                <p className="text-sm text-ink/50">Showing {shown.length} of {items.length}</p>
                <div className="mx-auto mt-3 h-1 w-48 overflow-hidden rounded-full bg-plum-900/10">
                  <div className="h-full rounded-full bg-gold-500 transition-all duration-500" style={{ width: `${(shown.length / items.length) * 100}%` }} />
                </div>
                {visible < items.length && (
                  <button onClick={() => setVisible((v) => v + PAGE)} className="btn-ghost mt-6 !px-10">Load more</button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* mobile filter sheet */}
      {sheet && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button className="absolute inset-0 bg-plum-950/60 backdrop-blur-sm" aria-label="Close filters" onClick={() => setSheet(false)} style={{ animation: 'fade-in .25s ease both' }} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-[2rem] bg-ivory shadow-2xl" style={{ animation: 'sheet-up .45s var(--ease-out-expo) both' }}>
            <div className="flex items-center justify-between px-6 pb-2 pt-5">
              <h2 className="text-2xl font-medium text-plum-900">Filters</h2>
              <button onClick={() => setSheet(false)} aria-label="Close" className="rounded-full p-2 hover:bg-plum-900/5"><CloseIcon width={22} height={22} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4"><FilterPanel {...filterProps} /></div>
            <div className="flex gap-3 border-t hairline p-4">
              <button onClick={clearAll} className="btn-ghost flex-1">Clear</button>
              <button onClick={() => setSheet(false)} className="btn-plum flex-[2]">Show {items.length} {items.length === 1 ? 'style' : 'styles'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
