import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EditIcon, PlusIcon, SearchIcon, TrashIcon, UploadIcon } from '../../components/Icons'
import { FEATURED_LIMIT } from '../../components/FeaturedCarousel'
import { useApp } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import { CATEGORIES } from '../../data/products'
import { inr, salePrice } from '../../lib/format'
import { bulkAction, patchProduct, useProducts } from '../../lib/store'
import { Badge, ConfirmDialog, PageHeader, Toggle } from '../ui'

const PAGE = 15
const LEAVES = CATEGORIES.filter((c) => !CATEGORIES.some((x) => x.parent === c.slug))
const sel = 'rounded-xl border border-plum-900/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-plum-900'

export default function Products() {
  const { products: all, loaded, error } = useProducts()
  const { user } = useAuth()
  const { toast } = useApp()
  const isAdmin = user?.role === 'ADMIN'

  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [stock, setStock] = useState('')
  const [vis, setVis] = useState('')
  const [feat, setFeat] = useState('')
  const [sort, setSort] = useState('updated')
  const [page, setPage] = useState(1)
  const [picked, setPicked] = useState<string[]>([])
  const [confirm, setConfirm] = useState<string[] | null>(null)

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase()
    const r = all.filter(
      (p) =>
        (!t || `${p.name} ${p.code} ${p.colour}`.toLowerCase().includes(t)) &&
        (!cat || p.category === cat) &&
        (!stock || (stock === 'in' ? p.inStock : !p.inStock)) &&
        (!vis || (vis === 'shown' ? p.active : !p.active)) &&
        (!feat || p.featured),
    )
    return r.sort((a, b) =>
      sort === 'name' ? a.name.localeCompare(b.name) : sort === 'price' ? salePrice(b) - salePrice(a) : b.updatedAt.localeCompare(a.updatedAt),
    )
  }, [all, q, cat, stock, vis, feat, sort])

  const pages = Math.max(1, Math.ceil(rows.length / PAGE))
  const cur = Math.min(page, pages)
  const shown = rows.slice((cur - 1) * PAGE, cur * PAGE)

  useEffect(() => setPage(1), [q, cat, stock, vis, feat, sort])
  // drop selections that no longer exist
  useEffect(() => setPicked((s) => s.filter((c) => all.some((p) => p.code === c))), [all])

  const allShownPicked = shown.length > 0 && shown.every((p) => picked.includes(p.code))
  const togglePick = (code: string) => setPicked((s) => (s.includes(code) ? s.filter((c) => c !== code) : [...s, code]))

  async function run(work: () => Promise<unknown>, message: string) {
    try {
      await work()
      toast(message)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Something went wrong')
    }
  }

  const featuredCount = all.filter((p) => p.featured && p.active).length

  const catName = (slug: string) => CATEGORIES.find((c) => c.slug === slug)?.name ?? slug

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={`${all.length} in your catalog`}
        actions={
          <>
            <Link to="/admin/import" className="btn-ghost !py-2.5"><UploadIcon width={17} height={17} /> Import</Link>
            <Link to="/admin/products/new" className="btn-plum !py-2.5"><PlusIcon width={17} height={17} /> Add product</Link>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-56 flex-1">
          <SearchIcon width={17} height={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, code or colour" aria-label="Search products" className={sel + ' w-full pl-10'} />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category" className={sel}>
          <option value="">All categories</option>
          {LEAVES.map((c) => <option key={c.slug} value={c.slug}>{c.parent ? `Kids · ${c.name}` : c.name}</option>)}
        </select>
        <select value={stock} onChange={(e) => setStock(e.target.value)} aria-label="Stock" className={sel}>
          <option value="">Any stock</option>
          <option value="in">In stock</option>
          <option value="out">Sold out</option>
        </select>
        <select value={vis} onChange={(e) => setVis(e.target.value)} aria-label="Visibility" className={sel}>
          <option value="">Shown &amp; hidden</option>
          <option value="shown">Shown on site</option>
          <option value="hidden">Hidden</option>
        </select>
        <select value={feat} onChange={(e) => setFeat(e.target.value)} aria-label="Featured" className={sel}>
          <option value="">Featured &amp; not</option>
          <option value="yes">Featured only</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className={sel}>
          <option value="updated">Recently updated</option>
          <option value="name">Name A–Z</option>
          <option value="price">Price high–low</option>
        </select>
      </div>

      <p className={`mb-4 rounded-xl px-4 py-3 text-sm ${featuredCount > FEATURED_LIMIT ? 'bg-amber-50 text-amber-800' : 'bg-lav-100 text-plum-900'}`}>
        <strong>{featuredCount} of {FEATURED_LIMIT}</strong> featured on the home page.
        {featuredCount > FEATURED_LIMIT && ` Only the first ${FEATURED_LIMIT} show in the carousel; the rest are under “View all featured items”.`}
        {featuredCount === 0 && ' The featured section is hidden until you pick some.'}
      </p>

      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {picked.length > 0 && (
        <div className="sticky top-16 z-20 mb-4 flex flex-wrap items-center gap-2 rounded-2xl bg-plum-900 px-4 py-3 text-sm text-white shadow-lg lg:top-4">
          <span className="mr-2 font-medium">{picked.length} selected</span>
          {[
            ['In stock', () => run(() => bulkAction(picked, 'IN_STOCK'), 'Marked in stock')],
            ['Sold out', () => run(() => bulkAction(picked, 'OUT_OF_STOCK'), 'Marked sold out')],
            ['Show on site', () => run(() => bulkAction(picked, 'SHOW'), 'Now visible')],
            ['Hide', () => run(() => bulkAction(picked, 'HIDE'), 'Hidden from site')],
            ['Feature', () => run(() => bulkAction(picked, 'FEATURE'), 'Added to featured')],
            ['Unfeature', () => run(() => bulkAction(picked, 'UNFEATURE'), 'Removed from featured')],
          ].map(([l, fn]) => (
            <button key={l as string} onClick={fn as () => void} className="rounded-full bg-white/10 px-3.5 py-1.5 hover:bg-white/20">{l as string}</button>
          ))}
          {isAdmin && <button onClick={() => setConfirm(picked)} className="rounded-full bg-red-500/90 px-3.5 py-1.5 hover:bg-red-500">Delete</button>}
          <button onClick={() => setPicked([])} className="ml-auto text-white/70 hover:text-white">Clear</button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-plum-900/10 bg-white shadow-sm">
        <div className="hidden grid-cols-[2.5rem_1fr_5rem_8rem_4.5rem_4.5rem_4.5rem_5.5rem] items-center gap-4 border-b border-plum-900/10 bg-lav-50 px-5 py-3 text-xs font-medium uppercase tracking-wider text-ink/50 md:grid">
          <input type="checkbox" aria-label="Select all on this page" checked={allShownPicked} onChange={() => setPicked(allShownPicked ? picked.filter((c) => !shown.some((p) => p.code === c)) : [...new Set([...picked, ...shown.map((p) => p.code)])])} className="h-4 w-4 accent-plum-900" />
          <span>Product</span><span>Category</span><span>Price</span><span>In stock</span><span>On site</span><span>Featured</span><span className="text-right">Actions</span>
        </div>

        {shown.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <p className="font-semibold text-plum-900">{loaded ? 'No products found' : 'Loading…'}</p>
            <p className="mt-1 text-sm text-ink/55">Try a different search or filter.</p>
          </div>
        ) : (
          <ul className="divide-y divide-plum-900/8">
            {shown.map((p) => (
              <li key={p.id} className={`grid items-center gap-x-4 gap-y-3 px-4 py-4 md:grid-cols-[2.5rem_1fr_5rem_8rem_4.5rem_4.5rem_4.5rem_5.5rem] md:px-5 ${picked.includes(p.code) ? 'bg-lav-100/70' : ''} grid-cols-[auto_1fr_auto]`}>
                <input type="checkbox" aria-label={`Select ${p.name}`} checked={picked.includes(p.code)} onChange={() => togglePick(p.code)} className="h-4 w-4 accent-plum-900" />

                <Link to={`/admin/products/${p.code}`} className="flex min-w-0 items-center gap-3 md:gap-4">
                  <img src={p.images[0]} alt="" className={`h-16 w-12 shrink-0 rounded-lg object-cover object-top ${p.active ? '' : 'opacity-40'}`} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-ink hover:text-plum-700">{p.name}</span>
                    <span className="text-xs text-ink/45">{p.code}</span>
                    <span className="mt-1 flex flex-wrap gap-1.5 md:hidden"><Badge tone="plum">{catName(p.category)}</Badge></span>
                  </span>
                </Link>

                <span className="hidden text-sm text-ink/70 md:block">{catName(p.category)}</span>

                <span className="col-start-2 text-sm md:col-start-auto">
                  <span className="font-semibold text-plum-900">{inr(salePrice(p))}</span>
                  {p.discountPercent ? <span className="ml-2 text-xs text-ink/40 line-through">{inr(p.price)}</span> : null}
                  {p.discountPercent ? <Badge tone="gold">{p.discountPercent}% off</Badge> : null}
                </span>

                <label className="col-start-2 flex items-center gap-2 text-xs text-ink/55 md:col-start-auto">
                  <Toggle label={`${p.name} in stock`} checked={p.inStock} onChange={(v) => run(() => patchProduct(p.code, { inStock: v }), v ? 'Marked in stock' : 'Marked sold out')} />
                  <span className="md:hidden">In stock</span>
                </label>
                <label className="col-start-2 flex items-center gap-2 text-xs text-ink/55 md:col-start-auto">
                  <Toggle label={`${p.name} visible on site`} checked={p.active} onChange={(v) => run(() => patchProduct(p.code, { active: v }), v ? 'Now visible on site' : 'Hidden from site')} />
                  <span className="md:hidden">Shown on site</span>
                </label>

                <label className="col-start-2 flex items-center gap-2 text-xs text-ink/55 md:col-start-auto">
                  <Toggle label={`${p.name} featured`} checked={p.featured} onChange={(v) => run(() => patchProduct(p.code, { featured: v }), v ? 'Added to featured' : 'Removed from featured')} />
                  <span className="md:hidden">Featured</span>
                </label>

                <div className="col-start-3 row-start-1 flex justify-end gap-1 md:col-start-auto md:row-start-auto">
                  <Link to={`/admin/products/${p.code}`} aria-label={`Edit ${p.name}`} className="rounded-full p-2.5 text-plum-800 hover:bg-plum-900/5"><EditIcon width={18} height={18} /></Link>
                  {isAdmin && <button onClick={() => setConfirm([p.code])} aria-label={`Delete ${p.name}`} className="rounded-full p-2.5 text-red-600 hover:bg-red-50"><TrashIcon width={18} height={18} /></button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {pages > 1 && (
        <div className="mt-5 flex items-center justify-between text-sm text-ink/60">
          <span>Showing {(cur - 1) * PAGE + 1}–{Math.min(cur * PAGE, rows.length)} of {rows.length}</span>
          <div className="flex gap-2">
            <button disabled={cur === 1} onClick={() => setPage(cur - 1)} className="btn-ghost !px-4 !py-2 disabled:opacity-40">Previous</button>
            <button disabled={cur === pages} onClick={() => setPage(cur + 1)} className="btn-ghost !px-4 !py-2 disabled:opacity-40">Next</button>
          </div>
        </div>
      )}

      {confirm && (
        <ConfirmDialog
          title={confirm.length === 1 ? 'Delete this product?' : `Delete ${confirm.length} products?`}
          body={<>This permanently removes {confirm.length === 1 ? 'the product' : 'the products'} from the website and the catalog. If you only want to take {confirm.length === 1 ? 'it' : 'them'} off the website for now, use <strong>On site</strong> to hide instead.</>}
          confirmLabel="Delete"
          danger
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            run(() => bulkAction(confirm, 'DELETE'), confirm.length === 1 ? 'Product deleted' : `${confirm.length} products deleted`)
            setPicked((s) => s.filter((c) => !confirm.includes(c)))
            setConfirm(null)
          }}
        />
      )}
    </>
  )
}
