import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Bell, ChevronDown, LogOut, Menu, Search } from 'lucide-react'
import ThemeToggle from '../theme/ThemeToggle'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'
import { fetchStats } from '../../lib/dashboard'
import type { Profile, UserRole } from '../../types'

const ROLE_LABEL: Record<UserRole, string> = {
  head_office: 'Head Office',
  nbg: 'NBG Admin',
  zonal: 'Zonal Admin',
  branch: 'Branch User',
  si: 'System Integrator',
}

// Profile rows carry scope ids, not names; resolve the one the user belongs to
// so the header can show a human branch/zone/NBG instead of a UUID.
function useScopeName(profile: Profile | null) {
  const table = profile?.branch_id ? 'branches' : profile?.zone_id ? 'zones' : profile?.nbg_id ? 'nbgs' : null
  const id = profile?.branch_id ?? profile?.zone_id ?? profile?.nbg_id ?? null

  return useQuery({
    queryKey: ['scopeName', table, id],
    enabled: Boolean(table && id),
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data } = await supabase.from(table as string).select('name').eq('id', id as string).maybeSingle()
      return (data as { name: string } | null)?.name ?? null
    },
  })
}

export function Header({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const scopeQuery = useScopeName(profile)
  const statsQuery = useQuery({ queryKey: ['dashboardStats'], queryFn: fetchStats, staleTime: 60_000 })
  const escalated = statsQuery.data?.escalated ?? 0

  const [menuOpen, setMenuOpen] = useState(false)
  const [term, setTerm] = useState('')
  const menuRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const role = profile?.role
  const designation = role ? ROLE_LABEL[role] : 'Signed in user'
  const scope = scopeQuery.data ?? (role === 'head_office' ? 'All branches' : role === 'si' ? 'Assigned branches' : null)
  const displayName = profile?.name || profile?.email || 'Account'
  const initials = displayName.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = term.trim()
    navigate(query ? `/tickets?search=${encodeURIComponent(query)}` : '/tickets')
    setTerm('')
  }

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-[var(--row-hover)] hover:text-[var(--text-primary)] lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <form role="search" onSubmit={submitSearch} className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" />
          <input
            ref={searchRef}
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search tickets…"
            aria-label="Search tickets by number"
            className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] pl-9 pr-16 text-sm transition focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-sans text-[10px] font-medium text-[var(--text-muted)] sm:block">
            Ctrl K
          </kbd>
        </form>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => navigate('/tickets?filter=escalated')}
            className="relative rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-[var(--row-hover)] hover:text-[var(--text-primary)]"
            aria-label={escalated > 0 ? `${escalated} escalated tickets` : 'No escalated tickets'}
            title={escalated > 0 ? `${escalated} escalated ticket${escalated === 1 ? '' : 's'}` : 'No escalated tickets'}
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            {escalated > 0 && (
              <span className="absolute right-1 top-1 inline-flex min-w-4 items-center justify-center rounded-full bg-[var(--danger)] px-1 text-[10px] font-semibold leading-4 text-white">
                {escalated > 99 ? '99+' : escalated}
              </span>
            )}
          </button>

          <ThemeToggle compact />

          <div className="mx-1 hidden h-6 w-px bg-[var(--border)] sm:block" aria-hidden="true" />

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-1.5 transition hover:bg-[var(--row-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-bg)] text-xs font-semibold text-[var(--accent)]" aria-hidden="true">
                {initials}
              </span>
              <span className="hidden min-w-0 text-left leading-tight sm:block">
                <span className="block max-w-[150px] truncate text-xs font-semibold">{displayName}</span>
                <span className="block max-w-[150px] truncate text-[11px] text-[var(--text-muted)]">{designation}</span>
              </span>
              <ChevronDown className={`hidden h-4 w-4 text-[var(--text-muted)] transition sm:block ${menuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>

            {menuOpen && (
              <div role="menu" className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-lg">
                <div className="border-b border-[var(--border)] px-4 py-3">
                  <p className="truncate text-sm font-semibold">{displayName}</p>
                  <p className="truncate text-xs text-[var(--text-muted)]">{profile?.email}</p>
                </div>
                <dl className="space-y-1.5 px-4 py-3 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[var(--text-muted)]">Role</dt>
                    <dd className="font-medium">{designation}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[var(--text-muted)]">Scope</dt>
                    <dd className="max-w-[140px] truncate font-medium" title={scope ?? undefined}>{scope ?? '—'}</dd>
                  </div>
                </dl>
                <div className="border-t border-[var(--border)] p-1.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void signOut()}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--danger)] transition hover:bg-[var(--danger-bg)]"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
