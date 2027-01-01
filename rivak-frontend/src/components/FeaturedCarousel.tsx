import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '../types'
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from './Icons'
import ProductCard from './ProductCard'

/** Most featured styles shown in the carousel; beyond this it ends with a "view all" card. */
export const FEATURED_LIMIT = 10

const arrow =
  'absolute top-[34vw] z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-plum-900 shadow-lg shadow-plum-900/20 transition hover:bg-plum-900 hover:text-white disabled:pointer-events-none disabled:opacity-0 sm:top-[9.375rem]'

/** One-card-at-a-time carousel: swipe on touch screens, or use the arrows. */
export default function FeaturedCarousel({ items }: { items: Product[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })

  const update = () => {
    const el = ref.current
    if (el) setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
  }

  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [items.length])

  function move(dir: 1 | -1) {
    const el = ref.current
    const card = el?.firstElementChild as HTMLElement | null
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 16), behavior: 'smooth' })
  }

  const slide = 'w-[54vw] shrink-0 snap-center sm:w-60 sm:snap-start'

  return (
    <div className="relative -mx-5 sm:mx-0">
      <div
        ref={ref}
        onScroll={update}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[23vw] sm:px-0"
        aria-roledescription="carousel"
      >
        {items.slice(0, FEATURED_LIMIT).map((p) => (
          <div key={p.id} className={slide}>
            <ProductCard product={p} />
          </div>
        ))}
        {items.length > FEATURED_LIMIT && (
          <div className={slide}>
            <Link
              to="/shop?featured=1"
              className="flex aspect-[4/5] flex-col items-center justify-center gap-3 rounded-2xl border hairline bg-lav-100 px-4 text-center text-plum-900"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-plum-900 text-white">
                <ArrowRightIcon width={24} height={24} />
              </span>
              <span className="font-display text-lg font-medium sm:text-2xl">View all featured items</span>
            </Link>
          </div>
        )}
      </div>

      <button onClick={() => move(-1)} disabled={edge.start} aria-label="Previous featured item" className={`${arrow} left-2 sm:-left-4`}>
        <ChevronLeftIcon width={20} height={20} />
      </button>
      <button onClick={() => move(1)} disabled={edge.end} aria-label="Next featured item" className={`${arrow} right-2 sm:-right-4`}>
        <ChevronRightIcon width={20} height={20} />
      </button>
    </div>
  )
}
