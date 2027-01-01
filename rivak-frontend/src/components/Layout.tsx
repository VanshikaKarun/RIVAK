import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { isServerDown, onServerDownChange, request } from '../lib/http'
import Connecting from './Connecting'
import Footer from './Footer'
import Header from './Header'
import WhatsAppFab from './WhatsAppFab'

const RETRY_MS = 5000
/** A first request slower than this means the server is probably still waking up. */
const SLOW_MS = 3000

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
  const [slow, setSlow] = useState(false)
  // when the current wait began; the elapsed-time clock counts from here
  const [since, setSince] = useState(Date.now)
  const inFlight = useRef(false)
  const answered = useRef(false)
  const { pathname } = useLocation()

  // a tiny request that tells us whether the backend is up (the result sets the flag)
  const check = useCallback(async () => {
    if (inFlight.current) return
    inFlight.current = true
    setChecking(true)
    // only the first connection: a slow reply later on shouldn't hide the page
    const timer = answered.current ? undefined : setTimeout(() => setSlow(true), SLOW_MS)
    if (!answered.current && !isServerDown()) setSince(Date.now())
    await request('/api/categories').catch(() => {})
    clearTimeout(timer)
    if (!isServerDown()) {
      answered.current = true
      setSlow(false)
    }
    inFlight.current = false
    setChecking(false)
  }, [])

  useEffect(() => {
    void check()
  }, [check, pathname])

  // an outage after the site had loaded starts a fresh clock
  useEffect(() => {
    if (down && answered.current) setSince(Date.now())
  }, [down])

  // while down, keep checking so the site comes back by itself
  useEffect(() => {
    if (!down) return
    const t = setInterval(() => void check(), RETRY_MS)
    return () => clearInterval(t)
  }, [down, check])

  const waiting = down || slow

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Header />
      <main className="flex-1">{waiting ? <Connecting since={since} onRetry={() => void check()} checking={checking} /> : <Outlet />}</main>
      <Footer />
      {!waiting && <WhatsAppFab />}
    </div>
  )
}
