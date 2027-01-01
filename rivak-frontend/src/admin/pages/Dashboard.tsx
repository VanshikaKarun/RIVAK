import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRightIcon, PlusIcon, UploadIcon } from '../../components/Icons'
import { useAuth } from '../../context/AuthContext'
import { CATEGORIES } from '../../data/products'
import { inr, salePrice } from '../../lib/format'
import { createMany, useProducts } from '../../lib/store'
import { Badge, Card, PageHeader, Stat } from '../ui'

function ago(iso: string) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} hr ago`
  const d = Math.round(h / 24)
  return `${d} day${d > 1 ? 's' : ''} ago`
}

export default function Dashboard() {
  const { products, loaded, error } = useProducts()
  const { user } = useAuth()
  const [loadingSamples, setLoadingSamples] = useState(false)
  const [sampleError, setSampleError] = useState('')

  // development helper: fill an empty database with the sample catalog
  async function loadSamples() {
    setLoadingSamples(true)
    setSampleError('')
    try {
      const { PRODUCTS } = await import('../../data/products')
      await createMany(PRODUCTS)
    } catch (e) {
      setSampleError(e instanceof Error ? e.message : 'Could not load the samples.')
    }
    setLoadingSamples(false)
  }

  const inStock = products.filter((p) => p.inStock).length
  const hidden = products.filter((p) => !p.active).length
  const onOffer = products.filter((p) => p.discountPercent).length
  const leaves = CATEGORIES.filter((c) => !CATEGORIES.some((x) => x.parent === c.slug))
  const byCat = leaves.map((c) => ({ ...c, n: products.filter((p) => p.category === c.slug).length }))
  const max = Math.max(1, ...byCat.map((c) => c.n))
  const recent = [...products].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6)
  const soldOut = products.filter((p) => !p.inStock).slice(0, 5)

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.name}`}
        subtitle="Here’s a snapshot of your catalog."
        actions={
          <>
            <Link to="/admin/import" className="btn-ghost !py-2.5"><UploadIcon width={17} height={17} /> Import Excel</Link>
            <Link to="/admin/products/new" className="btn-plum !py-2.5"><PlusIcon width={17} height={17} /> Add product</Link>
          </>
        }
      />

      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {import.meta.env.DEV && loaded && !error && products.length === 0 && (
        <Card title="Your catalog is empty" subtitle="Add your own products, or load the 33 sample styles to try the website." className="mb-6">
          <button onClick={() => void loadSamples()} disabled={loadingSamples} className="btn-plum !py-2.5 disabled:opacity-60">
            {loadingSamples ? 'Loading…' : 'Load sample products'}
          </button>
          {sampleError && <p role="alert" className="mt-3 text-sm text-red-700">{sampleError}</p>}
        </Card>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total products" value={products.length} sub={`${hidden} hidden from the website`} />
        <Stat label="In stock" value={inStock} tone="green" sub={`${Math.round((inStock / Math.max(1, products.length)) * 100)}% of catalog`} />
        <Stat label="Sold out" value={products.length - inStock} tone="red" sub="Marked out of stock" />
        <Stat label="On offer" value={onOffer} tone="gold" sub="With a discount running" />
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-5">
        <Card title="Products by category" className="lg:col-span-2">
          <ul className="space-y-5">
            {byCat.map((c) => (
              <li key={c.slug}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium text-plum-900">{c.parent ? `${CATEGORIES.find((x) => x.slug === c.parent)?.name} · ` : ''}{c.name}</span>
                  <span className="text-ink/55">{c.n}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-plum-900/8">
                  <div className="h-full rounded-full bg-gradient-to-r from-plum-700 to-gold-500 transition-all duration-700" style={{ width: `${(c.n / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Recently updated" className="lg:col-span-3" action={<Link to="/admin/products" className="inline-flex items-center gap-1 text-sm font-medium text-plum-800 hover:text-gold-600">All products <ArrowRightIcon width={15} height={15} /></Link>}>
          <ul className="divide-y divide-plum-900/8">
            {recent.map((p) => (
              <li key={p.id}>
                <Link to={`/admin/products/${p.code}`} className="flex items-center gap-4 py-3 transition hover:bg-lav-50">
                  <img src={p.images[0]} alt="" className="h-14 w-11 shrink-0 rounded-lg object-cover object-top" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{p.name}</p>
                    <p className="text-xs text-ink/50">{p.code} · {inr(salePrice(p))}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs text-ink/50">{ago(p.updatedAt)}</p>
                    {p.updatedBy && <p className="text-xs text-ink/35">by {p.updatedBy}</p>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {soldOut.length > 0 && (
        <Card title="Needs attention" subtitle="Sold-out products — restock and switch them back on when ready." className="mt-6">
          <div className="flex flex-wrap gap-3">
            {soldOut.map((p) => (
              <Link key={p.id} to={`/admin/products/${p.code}`} className="flex items-center gap-3 rounded-xl border border-plum-900/10 py-2 pl-2 pr-4 transition hover:border-plum-900/30">
                <img src={p.images[0]} alt="" className="h-12 w-10 rounded-lg object-cover object-top" />
                <span className="text-sm"><span className="block max-w-44 truncate font-medium">{p.name}</span><Badge tone="red">Sold out</Badge></span>
              </Link>
            ))}
          </div>
        </Card>
      )}

    </>
  )
}
