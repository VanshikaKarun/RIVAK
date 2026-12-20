import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/** Signed-in users only. Users with a temporary password are sent to change it first. */
export function RequireUser() {
  const { user } = useAuth()
  const { pathname } = useLocation()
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
