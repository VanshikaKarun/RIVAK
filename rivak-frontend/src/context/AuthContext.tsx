import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import * as auth from '../lib/auth'
import type { AdminUser } from '../types'

interface Ctx {
  user: AdminUser | null
  login: (username: string, password: string) => AdminUser
  logout: () => void
  /** re-read the signed-in user (after a password change etc.) */
  refresh: () => void
}

const AuthCtx = createContext<Ctx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(auth.getSessionUser)

  const refresh = useCallback(() => setUser(auth.getSessionUser()), [])
  const value = useMemo<Ctx>(
    () => ({
      user,
      refresh,
      login: (u, p) => {
        const found = auth.login(u, p)
        setUser(found)
        return found
      },
      logout: () => {
        auth.logout()
        setUser(null)
      },
    }),
    [user, refresh],
  )
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const c = useContext(AuthCtx)
  if (!c) throw new Error('useAuth must be used inside AuthProvider')
  return c
}
