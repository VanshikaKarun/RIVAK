import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import type { Product } from '../types'
import PriceTag from './PriceTag'
import WishlistButton from './WishlistButton'

export default function ProductCard({ product: p }: { product: Product }) {
  const { openQuickView, addToCart } = useApp()
  const second = p.images[1]

  return (
    <article className="group relative">
      <Link to={`/product/${p.code}`} className="block" aria-label={p.name}>
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-lav-100">
          <img
            src={p.images[0]}
            alt={p.name}
            loading="lazy"
            className={`h-full w-full object-cover object-top transition duration-[900ms] ease-out group-hover:scale-[1.04] ${
              second ? 'group-hover:opacity-0' : ''
            } ${p.inStock ? '' : 'opacity-60 saturate-50'}`}
          />
          {second && (
            <img
              src={second}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-top opacity-0 transition duration-700 group-hover:opacity-100"
            />
          )}

          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {p.discountPercent ? (
              <span className="rounded-full bg-plum-900 px-2.5 py-1 text-[11px] font-medium tracking-wide text-gold-300">
                {p.discountPercent}% OFF
              </span>
            ) : null}
            {p.isNew && p.inStock ? (
              <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium uppercase tracking-widest text-plum-900 backdrop-blur">
                New
              </span>
            ) : null}
          </div>

          {!p.inStock && (
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/95 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-plum-900">
              Sold out
            </span>
          )}

          {/* quick view – desktop hover */}
          <div className="pointer-events-none absolute inset-x-3 bottom-3 hidden translate-y-3 opacity-0 transition duration-300 md:block md:group-hover:pointer-events-auto md:group-hover:translate-y-0 md:group-hover:opacity-100">
            <button
              onClick={(e) => {
                e.preventDefault()
                openQuickView(p)
              }}
              className="w-full rounded-full bg-white/95 py-3 text-sm font-medium text-plum-900 shadow-lg backdrop-blur transition hover:bg-plum-900 hover:text-white"
            >
              Quick view
            </button>
          </div>
        </div>
      </Link>

      <WishlistButton product={p} className="absolute right-3 top-3" />

      <div className="px-1 pt-2.5 sm:pt-3.5">
        <p className="mb-1 text-[11px] uppercase tracking-[0.18em] text-ink/45">
          {p.colour} · {p.sizes.length} {p.sizes.length === 1 ? 'size' : 'sizes'}
        </p>
        <Link to={`/product/${p.code}`} className="line-clamp-2 min-h-[2.7em] text-[13px] font-medium leading-snug sm:text-[15px] text-ink transition hover:text-plum-700">
          {p.name}
        </Link>
        <div className="mt-1">
          <PriceTag product={p} />
        </div>
        <button
          onClick={() => (p.sizes.length === 1 ? addToCart(p.code, p.sizes[0]) : openQuickView(p))}
          disabled={!p.inStock}
          className="mt-2 w-full rounded-full border border-plum-900/25 py-1.5 text-xs sm:mt-2.5 sm:py-2 sm:text-[13px] font-medium text-plum-900 transition hover:bg-plum-900 hover:text-white disabled:pointer-events-none disabled:opacity-40"
        >
          {p.inStock ? 'Add to cart' : 'Sold out'}
        </button>
      </div>
    </article>
  )
}
