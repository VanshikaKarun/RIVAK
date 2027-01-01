import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import * as auth from '../lib/auth'
import { ApiError, getToken, setUnauthorizedHandler } from '../lib/http'
import type { AdminUser } from '../types'

interface Ctx {
  user: AdminUser | null
  /** false while a saved login is still being checked with the server */
  ready: boolean
  /** set when the saved login could not be checked because the server is unreachable */
  offline: boolean
  login: (username: string, password: string) => Promise<AdminUser>
  logout: () => void
  changePassword: (current: string, next: string) => Promise<void>
}

const AuthCtx = createContext<Ctx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [ready, setReady] = useState(() => !getToken())
  const [offline, setOffline] = useState(false)

  const logout = useCallback(() => {
    auth.logout()
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(logout)
    if (!getToken()) return
    auth
      .getMe()
      .then(setUser)
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) logout()
        else setOffline(true)
      })
      .finally(() => setReady(true))
  }, [logout])

  const value = useMemo<Ctx>(
    () => ({
      user,
      ready,
      offline,
      logout,
      login: async (u, p) => {
        const found = await auth.login(u, p)
        setOffline(false)
        setUser(found)
        return found
      },
      changePassword: async (current, next) => setUser(await auth.changePassword(current, next)),
    }),
    [user, ready, offline, logout],
  )
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const c = useContext(AuthCtx)
  if (!c) throw new Error('useAuth must be used inside AuthProvider')
  return c
}
