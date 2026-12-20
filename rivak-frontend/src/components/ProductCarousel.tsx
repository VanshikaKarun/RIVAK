import { useRef } from 'react'
import type { Product } from '../types'
import { ChevronLeftIcon, ChevronRightIcon } from './Icons'
import ProductCard from './ProductCard'

export function CardSkeletons({ n = 4 }: { n?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[4/5] rounded-2xl" />
          <div className="skeleton mt-4 h-3 w-2/3 rounded" />
          <div className="skeleton mt-2 h-4 w-1/3 rounded" />
        </div>
      ))}
    </div>
  )
}

/** Swipeable, snap-scrolling row of product cards with arrow buttons on desktop. */
export default function ProductCarousel({ items }: { items: Product[] | undefined }) {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (dir: 1 | -1) => {
    const el = ref.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' })
  }

  if (!items) return <CardSkeletons />

  return (
    <div className="group/car relative">
      <div ref={ref} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 sm:-mx-8 sm:gap-6 sm:px-8 lg:mx-0 lg:px-0">
        {items.map((p) => (
          <div key={p.id} className="w-[64%] shrink-0 snap-start sm:w-[38%] md:w-[30%] lg:w-[calc(25%-1.125rem)]">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
      {items.length > 4 && (
        <div className="mt-6 hidden justify-end gap-2 lg:flex">
          <button onClick={() => scroll(-1)} aria-label="Previous" className="rounded-full border border-plum-900/20 p-3 text-plum-900 transition hover:bg-plum-900 hover:text-white">
            <ChevronLeftIcon width={20} height={20} />
          </button>
          <button onClick={() => scroll(1)} aria-label="Next" className="rounded-full border border-plum-900/20 p-3 text-plum-900 transition hover:bg-plum-900 hover:text-white">
            <ChevronRightIcon width={20} height={20} />
          </button>
        </div>
      )}
    </div>
  )
}
