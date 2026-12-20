import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { inr, salePrice } from '../lib/format'
import type { Product } from '../types'
import { ArrowRightIcon } from './Icons'

/** Arch-shaped crossfading showcase for the hero. */
export default function HeroSlider({ items }: { items: Product[] }) {
  const [i, setI] = useState(0)

  useEffect(() => {
    if (items.length < 2) return
    const t = setInterval(() => setI((n) => (n + 1) % items.length), 4800)
    return () => clearInterval(t)
  }, [items.length])

  if (!items.length) return <div className="skeleton mx-auto aspect-[4/5] w-full max-w-md rounded-t-full" />
  const cur = items[i]

  return (
    <div className="relative mx-auto w-full max-w-[26rem] lg:max-w-[30rem]">
      <div className="absolute -inset-3 rounded-t-full border border-gold-500/50 sm:-inset-4" />
      <div className="absolute -right-6 top-1/3 hidden h-28 w-28 rounded-full bg-gold-400/25 blur-2xl sm:block" />

      <div className="relative aspect-[4/5.2] overflow-hidden rounded-t-full bg-lav-200 shadow-[0_40px_80px_-30px_rgba(59,10,69,0.45)]">
        {items.map((p, idx) => (
          <img
            key={p.id}
            src={p.images[0]}
            alt={idx === i ? p.name : ''}
            className={`absolute inset-0 h-full w-full object-cover object-top transition-all duration-[1400ms] ease-out ${
              idx === i ? 'scale-100 opacity-100' : 'scale-110 opacity-0'
            }`}
          />
        ))}
      </div>

      {/* caption card */}
      <Link
        to={`/product/${cur.code}`}
        className="group absolute -bottom-5 left-1/2 flex w-[88%] -translate-x-1/2 items-center justify-between gap-3 rounded-2xl bg-white/90 p-4 shadow-xl shadow-plum-900/15 backdrop-blur-md transition hover:bg-white sm:-left-8 sm:w-72 sm:translate-x-0"
      >
        <span className="min-w-0">
          <span className="block truncate text-[11px] uppercase tracking-[0.18em] text-gold-600">Featured</span>
          <span className="block truncate font-medium text-plum-900">{cur.name}</span>
          <span className="text-sm text-ink/60">{inr(salePrice(cur))}</span>
        </span>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-plum-900 text-white transition group-hover:bg-gold-500 group-hover:text-plum-950">
          <ArrowRightIcon width={18} height={18} />
        </span>
      </Link>

      <div className="absolute -right-5 top-1/2 hidden -translate-y-1/2 flex-col gap-2 sm:flex">
        {items.map((p, idx) => (
          <button
            key={p.id}
            onClick={() => setI(idx)}
            aria-label={`Show slide ${idx + 1}`}
            className={`w-1.5 rounded-full transition-all duration-500 ${idx === i ? 'h-8 bg-plum-900' : 'h-1.5 bg-plum-900/25 hover:bg-plum-900/50'}`}
          />
        ))}
      </div>
    </div>
  )
}
