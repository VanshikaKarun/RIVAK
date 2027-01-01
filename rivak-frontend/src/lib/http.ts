/** Small fetch wrapper for the Spring Boot API, plus the "is the server reachable?" flag. */

/** Empty while developing (Vite forwards /api to the backend). Set VITE_API_URL when deploying. */
export const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

const TOKEN_KEY = 'rivak.token'
const TIMEOUT_MS = 15000

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (t: string | null) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY))

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

let down = false
const downListeners = new Set<() => void>()
export const isServerDown = () => down
export function onServerDownChange(listener: () => void) {
  downListeners.add(listener)
  return () => {
    downListeners.delete(listener)
  }
}
function setDown(value: boolean) {
  if (down === value) return
  down = value
  downListeners.forEach((l) => l())
}

let onUnauthorized = () => {}
/** Called when the server rejects the saved login (expired, or the account was disabled). */
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn
}

const UNREACHABLE = 'Can’t reach the server right now. Please try again in a little while.'

export async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const { method = 'GET', body } = options
  const form = body instanceof FormData
  const headers: Record<string, string> = {}
  const token = getToken()
  // the public catalog never needs a login, and a stale token there would be rejected
  const needsAuth = path.startsWith('/api/admin') || path.startsWith('/api/auth/')
  if (token && needsAuth && path !== '/api/auth/login') headers.Authorization = `Bearer ${token}`
  if (body !== undefined && !form) headers['Content-Type'] = 'application/json'

  let res: Response
  try {
    res = await fetch(API_BASE + path, {
      method,
      headers,
      body: body === undefined ? undefined : form ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch (error) {
    console.warn(`[rivak] ${method} ${path}: no reply`, error)
    setDown(true)
    throw new ApiError(UNREACHABLE, 0)
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) console.warn(`[rivak] ${method} ${path}: ${res.status}`, data?.message ?? '')
  // a hosting "waking up" page is HTML, not our API
  const holdingPage = res.headers.get('content-type')?.includes('text/html') ?? false
  // gateways and the dev proxy answer 5xx without our JSON message when the backend is off
  if (holdingPage || [502, 503, 504].includes(res.status) || (res.status >= 500 && !data?.message)) {
    setDown(true)
    throw new ApiError(UNREACHABLE, res.status)
  }
  setDown(false)

  if (!res.ok) {
    if (res.status === 401 && headers.Authorization) onUnauthorized()
    throw new ApiError(data?.message ?? (res.status === 403 ? 'You don’t have permission to do that.' : 'Something went wrong. Please try again.'), res.status)
  }
  return data as T
}

/** Uploaded photos are served by the backend; sample photos ship with the website. */
export function mediaUrl(url: string) {
  const path = url.replace(/^https?:\/\/(localhost|127\.0\.0\.1):8080(?=\/uploads\/)/, '')
  return path.startsWith('/uploads/') ? API_BASE + path : path
}
