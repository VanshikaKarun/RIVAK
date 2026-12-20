import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAsync } from '../hooks/useAsync'
import { listProducts } from '../lib/api'
import { salePrice, inr } from '../lib/format'
import { CloseIcon, SearchIcon } from './Icons'

const QUICK = [
  { to: '/shop/ladies', l: 'Ladies' },
  { to: '/shop/kids/girls', l: 'Girls' },
  { to: '/shop/kids/boys', l: 'Boys' },
  { to: '/shop?sort=discount', l: 'Offers' },
  { to: '/shop?sort=new', l: 'New arrivals' },
]

export default function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const [debounced, setDebounced] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 150)
    return () => clearTimeout(t)
  }, [q])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const res = useAsync(() => (debounced ? listProducts({ q: debounced }) : Promise.resolve([])), [debounced])
  const items = res.data ?? []

  function submit(e: FormEvent) {
    e.preventDefault()
    if (q.trim()) navigate(`/shop?q=${encodeURIComponent(q.trim())}`)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Search">
      <div className="absolute inset-0 bg-plum-950/50 backdrop-blur-sm" onClick={onClose} style={{ animation: 'fade-in .2s ease both' }} />
      <div className="relative bg-ivory shadow-2xl" style={{ animation: 'fade-in .25s ease both' }}>
        <form onSubmit={submit} className="container-x flex items-center gap-4 py-5">
          <SearchIcon width={24} height={24} className="shrink-0 text-plum-900" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search for sharara, night suit, cargo…"
            className="w-full bg-transparent font-display text-2xl text-plum-900 outline-none placeholder:text-ink/30 sm:text-3xl"
          />
          <button type="button" onClick={onClose} aria-label="Close search" className="rounded-full p-2 text-ink/60 hover:bg-plum-900/5">
            <CloseIcon width={24} height={24} />
          </button>
        </form>

        <div className="border-t hairline">
          <div className="container-x max-h-[65vh] overflow-y-auto py-6">
            {!debounced ? (
              <div>
                <p className="eyebrow mb-3">Popular</p>
                <div className="flex flex-wrap gap-2">
                  {QUICK.map((c) => (
                    <Link key={c.to} to={c.to} onClick={onClose} className="rounded-full border border-plum-900/15 px-4 py-2 text-sm hover:border-plum-900 hover:bg-plum-900 hover:text-white">
                      {c.l}
                    </Link>
                  ))}
                </div>
              </div>
            ) : items.length === 0 ? (
              <p className="py-6 text-center text-ink/60">No results for “{debounced}”. Try another word.</p>
            ) : (
              <>
                <p className="eyebrow mb-3">{items.length} result{items.length > 1 ? 's' : ''}</p>
                <ul className="grid gap-3 md:grid-cols-2">
                  {items.slice(0, 6).map((p) => (
                    <li key={p.id}>
                      <Link to={`/product/${p.code}`} onClick={onClose} className="flex items-center gap-4 rounded-2xl p-2 transition hover:bg-lav-100">
                        <img src={p.images[0]} alt="" className="h-20 w-16 shrink-0 rounded-xl object-cover object-top" />
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{p.name}</span>
                          <span className="text-sm text-ink/55">{inr(salePrice(p))} · {p.colour}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {items.length > 6 && (
                  <button onClick={submit} className="mt-4 text-sm font-medium text-plum-800 underline underline-offset-4">
                    See all {items.length} results
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
