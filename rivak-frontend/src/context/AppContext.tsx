import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import QuickView from '../components/QuickView'
import type { Product } from '../types'

export interface CartItem {
  code: string
  size: string
  qty: number
}

interface Ctx {
  cart: CartItem[]
  /** total pieces across all cart lines */
  cartCount: number
  addToCart: (code: string, size: string) => void
  setQty: (code: string, size: string, qty: number) => void
  removeFromCart: (code: string, size: string) => void
  clearCart: () => void
  wishlist: string[]
  isSaved: (code: string) => boolean
  toggleSaved: (p: Pick<Product, 'code' | 'name'>) => void
  clearSaved: () => void
  toast: (message: string) => void
  openQuickView: (p: Product) => void
}

const AppCtx = createContext<Ctx | null>(null)

const KEY = 'rivak.wishlist'

function load(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

const CART_KEY = 'rivak.cart'
const MAX_QTY = 20

function loadCart(): CartItem[] {
  try {
    const v = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]')
    return Array.isArray(v)
      ? v.filter((x) => typeof x?.code === 'string' && typeof x.size === 'string' && Number.isInteger(x.qty) && x.qty > 0)
      : []
  } catch {
    return []
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<string[]>(load)
  const [message, setMessage] = useState<string | null>(null)
  const [quick, setQuick] = useState<Product | null>(null)
  const [cart, setCart] = useState<CartItem[]>(loadCart)

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      /* storage unavailable — cart just won't persist */
    }
  }, [cart])

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(wishlist))
    } catch {
      /* storage unavailable (private mode) — wishlist just won't persist */
    }
  }, [wishlist])

  useEffect(() => {
    if (!message) return
    const t = setTimeout(() => setMessage(null), 2200)
    return () => clearTimeout(t)
  }, [message])

  const toast = useCallback((m: string) => setMessage(m), [])

  const value = useMemo<Ctx>(
    () => ({
      cart,
      cartCount: cart.reduce((n, c) => n + c.qty, 0),
      addToCart: (code, size) => {
        setCart((all) =>
          all.some((c) => c.code === code && c.size === size)
            ? all.map((c) => (c.code === code && c.size === size ? { ...c, qty: Math.min(c.qty + 1, MAX_QTY) } : c))
            : [...all, { code, size, qty: 1 }],
        )
        setMessage('Added to cart')
      },
      setQty: (code, size, qty) =>
        setCart((all) => all.map((c) => (c.code === code && c.size === size ? { ...c, qty: Math.max(1, Math.min(qty, MAX_QTY)) } : c))),
      removeFromCart: (code, size) => setCart((all) => all.filter((c) => !(c.code === code && c.size === size))),
      clearCart: () => setCart([]),
      wishlist,
      isSaved: (code) => wishlist.includes(code),
      toggleSaved: (p) => {
        setWishlist((w) => {
          const has = w.includes(p.code)
          setMessage(has ? 'Removed from wishlist' : 'Saved to wishlist ♥')
          return has ? w.filter((c) => c !== p.code) : [p.code, ...w]
        })
      },
      clearSaved: () => setWishlist([]),
      toast,
      openQuickView: setQuick,
    }),
    [cart, wishlist, toast],
  )

  return (
    <AppCtx.Provider value={value}>
      {children}
      {quick && <QuickView product={quick} onClose={() => setQuick(null)} />}
      {message && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-[80] -translate-x-1/2 whitespace-nowrap rounded-full bg-plum-950 px-5 py-3 text-sm text-white shadow-2xl md:bottom-8"
          style={{ animation: 'toast-in 0.35s var(--ease-out-expo) both' }}
        >
          {message}
        </div>
      )}
    </AppCtx.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const c = useContext(AppCtx)
  if (!c) throw new Error('useApp must be used inside AppProvider')
  return c
}
