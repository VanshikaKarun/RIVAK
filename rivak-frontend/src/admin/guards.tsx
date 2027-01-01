import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/** Signed-in users only. Users with a temporary password are sent to change it first. */
export function RequireUser() {
  const { user, ready, offline } = useAuth()
  const { pathname } = useLocation()
  if (!ready) return <p className="p-10 text-center text-sm text-ink/40" role="status">Loading…</p>
  if (!user && offline) {
    return (
      <div className="mx-auto mt-24 max-w-md px-6 text-center">
        <p className="text-lg font-semibold text-plum-900">Can’t reach the server</p>
        <p className="mt-2 text-sm text-ink/55">Check that the backend is running, then reload this page.</p>
        <button onClick={() => window.location.reload()} className="btn-plum mt-6 !py-2.5">Reload</button>
      </div>
    )
  }
  if (!user) return <Navigate to="/admin/login" state={{ from: pathname }} replace />
  if (user.mustChange && pathname !== '/admin/change-password') return <Navigate to="/admin/change-password" replace />
  return <Outlet />
}

export function RequireAdmin() {
  const { user } = useAuth()
  if (user?.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-plum-900/10 bg-white p-10 text-center">
        <p className="text-lg font-semibold text-plum-900">Admins only</p>
        <p className="mt-2 text-sm text-ink/55">Your account doesn&apos;t have permission to open this page.</p>
      </div>
    )
  }
  return <Outlet />
}
