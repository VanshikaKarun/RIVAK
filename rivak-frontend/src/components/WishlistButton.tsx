import { useState, type MouseEvent } from 'react'
import { useApp } from '../context/AppContext'
import type { Product } from '../types'

export default function WishlistButton({
  product,
  className = '',
  size = 38,
}: {
  product: Pick<Product, 'code' | 'name'>
  className?: string
  size?: number
}) {
  const { isSaved, toggleSaved } = useApp()
  const saved = isSaved(product.code)
  const [pop, setPop] = useState(0)

  function onClick(e: MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    toggleSaved(product)
    setPop((n) => n + 1)
  }

  return (
    <button
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      style={{ width: size, height: size }}
      className={`flex items-center justify-center rounded-full bg-white/90 text-plum-900 shadow-sm backdrop-blur transition hover:bg-white hover:scale-105 ${className}`}
    >
      <svg
        key={pop}
        width={size * 0.5}
        height={size * 0.5}
        viewBox="0 0 24 24"
        fill={saved ? '#c0392b' : 'none'}
        stroke={saved ? '#c0392b' : 'currentColor'}
        strokeWidth="1.7"
        strokeLinejoin="round"
        style={pop ? { animation: 'pop 0.4s ease' } : undefined}
        aria-hidden
      >
        <path d="M12 20.5s-7.5-4.6-9.3-9.3C1.5 8 3.4 4.8 6.6 4.8c2 0 3.5 1.1 4.2 2.4h2.4c.7-1.3 2.2-2.4 4.2-2.4 3.2 0 5.1 3.2 3.9 6.4-1.8 4.7-9.3 9.3-9.3 9.3Z" />
      </svg>
    </button>
  )
}
