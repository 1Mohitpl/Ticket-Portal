import type { ComponentType } from 'react'
import { NavLink } from 'react-router-dom'
import { PanelLeftClose, PanelLeftOpen, ShieldCheck, X } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>
}

export interface NavSection {
  label: string
  items: NavItem[]
}

export function Sidebar({ sections, collapsed, mobileOpen, onToggleCollapse, onCloseMobile }: {
  sections: NavSection[]
  collapsed: boolean
  mobileOpen: boolean
  onToggleCollapse: () => void
  onCloseMobile: () => void
}) {
  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] transition-opacity lg:hidden ${mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)] transition-[transform,width] duration-200 ease-out lg:z-30 lg:translate-x-0 lg:visible ${collapsed ? 'lg:w-[76px]' : 'lg:w-64'} ${mobileOpen ? 'visible translate-x-0 shadow-2xl' : 'invisible -translate-x-full'}`}
        aria-label="Main navigation"
      >
        <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-[var(--border)] px-4">
          <NavLink to="/" className="flex min-w-0 items-center gap-2.5" onClick={onCloseMobile}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className={`min-w-0 leading-tight ${collapsed ? 'lg:hidden' : ''}`}>
              <span className="block truncate text-sm font-semibold tracking-tight">S-Watch 360</span>
              <span className="block truncate text-[11px] text-[var(--text-muted)]">Service Desk</span>
            </span>
          </NavLink>
          <button
            type="button"
            onClick={onCloseMobile}
            className="ml-auto rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--row-hover)] hover:text-[var(--text-primary)] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-6">
            {sections.map((section) => (
              <li key={section.label}>
                <p className={`px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] ${collapsed ? 'lg:sr-only' : ''}`}>
                  {section.label}
                </p>
                <ul className="space-y-1">
                  {section.items.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/'}
                        onClick={onCloseMobile}
                        title={item.label}
                        className={({ isActive }) =>
                          `group relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition ${collapsed ? 'lg:justify-center lg:px-0' : ''} ${
                            isActive
                              ? 'bg-[var(--accent-bg)] font-medium text-[var(--accent)]'
                              : 'text-[var(--text-muted)] hover:bg-[var(--row-hover)] hover:text-[var(--text-primary)]'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />}
                            <item.icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[var(--accent)]' : ''}`} aria-hidden="true" />
                            <span className={`truncate ${collapsed ? 'lg:sr-only' : ''}`}>{item.label}</span>
                          </>
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </nav>

        <div className="shrink-0 border-t border-[var(--border)] p-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            className={`hidden w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--text-muted)] transition hover:bg-[var(--row-hover)] hover:text-[var(--text-primary)] lg:flex ${collapsed ? 'justify-center' : ''}`}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" aria-hidden="true" /> : <PanelLeftClose className="h-4 w-4" aria-hidden="true" />}
            {!collapsed && <span>Collapse</span>}
          </button>
          <p className={`mt-1 px-2.5 text-[10px] text-[var(--text-muted)] ${collapsed ? 'lg:hidden' : ''}`}>v1.0 · S-Watch 360</p>
        </div>
      </aside>
    </>
  )
}
