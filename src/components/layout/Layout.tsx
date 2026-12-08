import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { BarChart3, LayoutDashboard, Monitor, Ticket, UserPlus, Users } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { AppShellSkeleton } from '../ui/Skeleton'
import { ToastHost } from '../ui/ToastHost'
import { Header } from './Header'
import { Sidebar, type NavSection } from './Sidebar'

const COLLAPSE_KEY = 's-watch-sidebar-collapsed'

const WORKSPACE: NavSection = {
  label: 'Workspace',
  items: [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/tickets', label: 'Tickets', icon: Ticket },
    { to: '/devices', label: 'Devices', icon: Monitor },
  ],
}

const ADMIN: NavSection = {
  label: 'Administration',
  items: [
    { to: '/assign-si', label: 'Assign SI', icon: UserPlus },
    { to: '/insights', label: 'Insights', icon: BarChart3 },
    { to: '/users', label: 'Users', icon: Users },
  ],
}

export default function Layout() {
  const { profile, loading } = useAuth()
  const [collapsed, setCollapsed] = useState(() => window.localStorage.getItem(COLLAPSE_KEY) === '1')
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    window.localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0')
  }, [collapsed])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (loading) return <AppShellSkeleton />

  const sections = profile?.role === 'head_office' ? [WORKSPACE, ADMIN] : [WORKSPACE]

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Sidebar
        sections={sections}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed((value) => !value)}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className={`flex min-h-screen flex-col transition-[padding] duration-200 print:pl-0 ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-64'}`}>
        <Header onOpenMobile={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
      <ToastHost />
    </div>
  )
}
