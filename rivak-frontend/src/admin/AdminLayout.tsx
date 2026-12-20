import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BoxIcon, CloseIcon, DashboardIcon, ExternalIcon, KeyIcon, LogoutIcon, MenuIcon, PlusIcon, UploadIcon, UsersIcon } from '../components/Icons'
import { useAuth } from '../context/AuthContext'
import { Badge } from './ui'

function NavItem({ to, icon, children, end }: { to: string; icon: ReactNode; children: ReactNode; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
          isActive ? 'bg-white/10 text-gold-300' : 'text-white/70 hover:bg-white/5 hover:text-white'
        }`
      }
    >
      {icon}
      {children}
    </NavLink>
  )
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <div className="flex h-full flex-col" onClick={(e) => (e.target as HTMLElement).closest('a') && onNavigate?.()}>
      <div className="px-6 pb-6 pt-7">
        <img src="/brand/logo.png" alt="Rivak Enterprises" className="h-12 w-auto" />
        <p className="mt-3 text-[11px] uppercase tracking-[0.25em] text-gold-400/80">Admin panel</p>
      </div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
        <NavItem to="/admin" end icon={<DashboardIcon width={19} height={19} />}>Dashboard</NavItem>
        <NavItem to="/admin/products" end icon={<BoxIcon width={19} height={19} />}>Products</NavItem>
        <NavItem to="/admin/products/new" icon={<PlusIcon width={19} height={19} />}>Add product</NavItem>
        <NavItem to="/admin/import" icon={<UploadIcon width={19} height={19} />}>Excel import</NavItem>
        {user?.role === 'ADMIN' && <NavItem to="/admin/users" icon={<UsersIcon width={19} height={19} />}>Staff &amp; users</NavItem>}
      </nav>
      <div className="space-y-1 border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/5 hover:text-white">
          <ExternalIcon width={19} height={19} /> View website
        </a>
        <Link to="/admin/change-password" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/5 hover:text-white">
          <KeyIcon width={19} height={19} /> Change password
        </Link>
        <button
          onClick={() => {
            logout()
            navigate('/admin/login')
          }}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/5 hover:text-white"
        >
          <LogoutIcon width={19} height={19} /> Sign out
        </button>
        <div className="mt-2 flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-500 text-sm font-semibold text-plum-950">
            {(user?.name ?? '?').charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">{user?.name}</p>
            <p className="text-xs text-white/50">{user?.role === 'ADMIN' ? 'Admin' : 'Staff'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { user } = useAuth()

  useEffect(() => setOpen(false), [pathname])

  // keep the admin area out of search engines
  useEffect(() => {
    const m = document.createElement('meta')
    m.name = 'robots'
    m.content = 'noindex, nofollow'
    document.head.appendChild(m)
    document.title = 'Admin | Rivak Enterprises'
    return () => {
      m.remove()
    }
  }, [])

  return (
    <div className="min-h-screen bg-[#f5f2f8] lg:grid lg:grid-cols-[16.5rem_1fr]">
      <aside className="sticky top-0 hidden h-screen bg-plum-950 lg:block">
        <SidebarBody />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-plum-900/10 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-full p-2 hover:bg-plum-900/5">
            <MenuIcon width={24} height={24} />
          </button>
          <img src="/brand/logo-dark.png" alt="Rivak" className="h-9 w-auto" />
          <Badge tone="plum">{user?.role === 'ADMIN' ? 'Admin' : 'Staff'}</Badge>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-10">
          <Outlet />
        </main>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button className="absolute inset-0 bg-plum-950/60" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-plum-950 shadow-2xl" style={{ animation: 'drawer .35s var(--ease-out-expo) both' }}>
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-3 rounded-full p-2 text-white/70 hover:bg-white/10">
              <CloseIcon width={22} height={22} />
            </button>
            <SidebarBody onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </div>
  )
}
