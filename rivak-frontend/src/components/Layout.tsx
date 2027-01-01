import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { isServerDown, onServerDownChange, request } from '../lib/http'
import Footer from './Footer'
import Header from './Header'
import Maintenance from './Maintenance'
import WhatsAppFab from './WhatsAppFab'

const RETRY_MS = 15000

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export default function Layout() {
  const down = useSyncExternalStore(onServerDownChange, isServerDown)
  const [checking, setChecking] = useState(false)
  const { pathname } = useLocation()

  // a tiny request that tells us whether the backend is up (the result sets the flag)
  const check = useCallback(async () => {
    setChecking(true)
    await request('/api/categories').catch(() => {})
    setChecking(false)
  }, [])

  useEffect(() => {
    void check()
  }, [check, pathname])

  // while down, keep checking so the site comes back by itself
  useEffect(() => {
    if (!down) return
    const t = setInterval(() => void check(), RETRY_MS)
    return () => clearInterval(t)
  }, [down, check])

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Header />
      <main className="flex-1">{down ? <Maintenance onRetry={() => void check()} checking={checking} /> : <Outlet />}</main>
      <Footer />
      {!down && <WhatsAppFab />}
    </div>
  )
}
