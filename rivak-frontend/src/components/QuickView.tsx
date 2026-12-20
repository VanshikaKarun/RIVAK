import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { productMessage, waLink } from '../lib/whatsapp'
import type { Product } from '../types'
import { CloseIcon, WhatsAppIcon } from './Icons'
import PriceTag from './PriceTag'
import SizePicker from './SizePicker'
import WishlistButton from './WishlistButton'

export default function QuickView({ product: p, onClose }: { product: Product; onClose: () => void }) {
  const [size, setSize] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-plum-950/60 backdrop-blur-sm sm:items-center sm:p-6"
      style={{ animation: 'fade-in 0.25s ease both' }}
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${p.name}`}
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-3xl bg-ivory shadow-2xl sm:rounded-3xl md:grid-cols-2"
        style={{ animation: 'sheet-up 0.45s var(--ease-out-expo) both' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2.5 text-ink shadow hover:bg-white"
        >
          <CloseIcon width={20} height={20} />
        </button>

        <div className="relative aspect-[4/5] bg-lav-100 md:aspect-auto md:min-h-[32rem]">
          <img src={p.images[0]} alt={p.name} className="absolute inset-0 h-full w-full object-cover object-top" />
        </div>

        <div className="flex flex-col p-6 sm:p-8">
          <p className="eyebrow">{p.colour}</p>
          <h2 className="mt-2 text-3xl font-semibold leading-tight text-plum-900">{p.name}</h2>
          <p className="mt-1 text-xs text-ink/45">Code {p.code}</p>
          <div className="mt-4">
            <PriceTag product={p} size="lg" />
          </div>
          <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink/70">{p.description}</p>

          <p className="mb-2.5 mt-6 text-sm font-medium text-plum-900">
            Size {size && <span className="font-normal text-ink/50">· {size}</span>}
          </p>
          <SizePicker sizes={p.sizes} value={size} onChange={setSize} />

          <div className="mt-auto flex flex-col gap-3 pt-7">
            <div className="flex gap-3">
              <a
                href={waLink(productMessage(p, size || undefined))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-wa flex-1"
              >
                <WhatsAppIcon width={20} height={20} /> {p.inStock ? 'Order on WhatsApp' : 'Ask about availability'}
              </a>
              <WishlistButton product={p} size={52} className="!bg-white ring-1 ring-plum-900/15" />
            </div>
            <Link to={`/product/${p.code}`} onClick={onClose} className="text-center text-sm font-medium text-plum-800 underline-offset-4 hover:underline">
              View full details →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
