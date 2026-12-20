import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import QuickView from '../components/QuickView'
import type { Product } from '../types'

interface Ctx {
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

export function AppProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<string[]>(load)
  const [message, setMessage] = useState<string | null>(null)
  const [quick, setQuick] = useState<Product | null>(null)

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
    [wishlist, toast],
  )

  return (
    <AppCtx.Provider value={value}>
      {children}
      {quick && <QuickView product={quick} onClose={() => setQuick(null)} />}
      {message && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-[80] -translate-x-1/2 rounded-full bg-plum-950 px-5 py-3 text-sm text-white shadow-2xl md:bottom-8"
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
