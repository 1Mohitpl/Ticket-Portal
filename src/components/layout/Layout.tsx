import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
<<<<<<< HEAD
import { LogOut, ShieldCheck } from 'lucide-react'
=======
import { LogOut, LayoutDashboard, FileText, HardDrive, ShieldAlert, Users } from 'lucide-react'
>>>>>>> 6bcbadaac4c417a995b82bd03b5de44a0eb8ce46
import ThemeToggle from '../theme/ThemeToggle'
import { AppShellSkeleton } from '../ui/Skeleton'

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard' },
  { path: '/tickets', label: 'Tickets' },
  { path: '/devices', label: 'Devices' },
]

const HO_ONLY_ITEMS = [
<<<<<<< HEAD
  { path: '/assign-si', label: 'Assign SI' },
  { path: '/insights', label: 'Insights' },
  { path: '/users', label: 'Users' },
=======
  { path: '/assign-si', label: 'Assign SI', icon: ShieldAlert },
  { path: '/users', label: 'Users', icon: Users },
>>>>>>> 6bcbadaac4c417a995b82bd03b5de44a0eb8ce46
]

export default function Layout() {
  const { profile, signOut, loading } = useAuth()

  if (loading) return <AppShellSkeleton />

  const items = profile?.role === 'head_office' ? [...NAV_ITEMS, ...HO_ONLY_ITEMS] : NAV_ITEMS
  const displayName = profile?.name || profile?.email || 'Account'
  const initials = displayName
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  return (
<<<<<<< HEAD
    <div className="min-h-screen bg-[var(--background)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center gap-x-4 px-4 sm:px-6">
          <NavLink to="/" className="flex h-16 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-bg)] text-[var(--accent)]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight">S-Watch 360</span>
              <span className="block text-[11px] text-[var(--text-muted)]">Service Desk</span>
            </span>
          </NavLink>

          <nav aria-label="Main navigation" className="order-3 flex w-full items-stretch gap-1 overflow-x-auto pb-1 md:order-none md:w-auto md:pb-0">
            {items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex h-11 shrink-0 items-center border-b-2 px-3 text-sm font-medium transition md:h-16 ${
                    isActive
                      ? 'border-[var(--accent)] text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden items-center gap-2.5 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-bg)] text-xs font-semibold text-[var(--accent)]" aria-hidden="true">
                {initials}
              </span>
              <div className="hidden leading-tight lg:block">
                <p className="max-w-[180px] truncate text-xs font-medium">{displayName}</p>
                <p className="text-[11px] capitalize text-[var(--text-muted)]">{profile?.role.replaceAll('_', ' ')}</p>
              </div>
            </div>
            <ThemeToggle compact />
            <button
              type="button"
              onClick={signOut}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border)] px-2.5 text-sm font-medium text-[var(--text-muted)] transition hover:border-[var(--danger)] hover:text-[var(--danger)]"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden lg:inline">Sign out</span>
            </button>
=======
    <div className="flex h-screen bg-[var(--background)]">
      <aside className="no-print w-64 border-r border-[var(--border)] bg-[var(--surface)] flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold tracking-tight">S-Watch 360</h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">{profile?.role.replace('_', ' ')}</p>
        </div>
        <nav className="p-4 space-y-1">
          {items.map((item) => (
            <a
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm ${
                isActive(item.path)
                  ? 'bg-[var(--accent)]/10 text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--border)]'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </a>
          ))}
        </nav>
        <div className="mt-auto p-4 border-t border-[var(--border)]">
          <button
            onClick={signOut}            className="flex w-full items-center gap-3 px-3 py-2 rounded-md text-sm text-[var(--danger)] hover:bg-[var(--border)]"
          >
            <LogOut className="w-5 h-5" /> Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto bg-[var(--background)] p-6">
        <header className="no-print mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">{currentPageTitle(location.pathname)}</h2>
            <p className="text-sm text-[var(--text-muted)]">{profile?.email}</p>
>>>>>>> 6bcbadaac4c417a995b82bd03b5de44a0eb8ce46
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:py-8">
        <Outlet />
      </main>
    </div>
  )
}
