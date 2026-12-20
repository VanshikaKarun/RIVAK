import { SearchIcon } from './Icons'

export const PRICE_BUCKETS = [
  { v: '', l: 'Any price' },
  { v: '0-1000', l: 'Under ₹1,000' },
  { v: '1000-2000', l: '₹1,000 – ₹2,000' },
  { v: '2000-3000', l: '₹2,000 – ₹3,000' },
  { v: '3000-', l: '₹3,000 & above' },
]

interface Props {
  q: string
  size: string
  price: string
  inStockOnly: boolean
  sizes: string[]
  onChange: (key: 'q' | 'size' | 'price' | 'stock', value: string) => void
}

const heading = 'mb-3 text-[11px] font-medium uppercase tracking-[0.22em] text-gold-600'

export default function FilterPanel({ q, size, price, inStockOnly, sizes, onChange }: Props) {
  return (
    <div className="space-y-8">
      <div className="relative">
        <SearchIcon width={17} height={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
        <input
          type="search"
          value={q}
          onChange={(e) => onChange('q', e.target.value)}
          placeholder="Search this collection"
          className="w-full rounded-full border border-plum-900/15 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-plum-900 focus:ring-4 focus:ring-plum-900/5"
        />
      </div>

      <div>
        <h3 className={heading + ' !font-sans'}>Size</h3>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => (
            <button
              key={s}
              onClick={() => onChange('size', s === size ? '' : s)}
              aria-pressed={s === size}
              className={`rounded-lg border px-3 py-2 text-[13px] font-medium transition ${
                s === size ? 'border-plum-900 bg-plum-900 text-white' : 'border-plum-900/15 bg-white hover:border-plum-900'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className={heading + ' !font-sans'}>Price</h3>
        <div className="space-y-1">
          {PRICE_BUCKETS.map((b) => (
            <label key={b.v} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm transition hover:bg-lav-100">
              <input type="radio" name="price" checked={price === b.v} onChange={() => onChange('price', b.v)} className="h-4 w-4 accent-plum-900" />
              {b.l}
            </label>
          ))}
        </div>
      </div>

      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-plum-900/10 bg-white px-4 py-3.5 text-sm">
        In stock only
        <span className="relative inline-block h-6 w-11">
          <input type="checkbox" checked={inStockOnly} onChange={(e) => onChange('stock', e.target.checked ? '1' : '')} className="peer sr-only" />
          <span className="absolute inset-0 rounded-full bg-plum-900/15 transition peer-checked:bg-plum-900 peer-focus-visible:outline-2 peer-focus-visible:outline-gold-500" />
          <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
        </span>
      </label>
    </div>
  )
}
