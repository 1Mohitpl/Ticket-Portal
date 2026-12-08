import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { apiFetch } from '../../lib/api'
import type { Profile } from '../../types'
<<<<<<< HEAD
import { AlertTriangle, Clock, CheckCircle, Mail } from 'lucide-react'
import { LoadingRegion, Skeleton, SkeletonCard, TableSkeleton } from '../../components/ui/Skeleton'
import { PageHeader } from '../../components/ui/PageHeader'
=======
import { AlertTriangle, Clock, CheckCircle, Mail, Printer } from 'lucide-react'
import InsightsPage from '../insights/InsightsPage'
>>>>>>> 6bcbadaac4c417a995b82bd03b5de44a0eb8ce46

type Role = Profile['role']

interface Stats {
  total: number
  open: number
  today_open: number
  today_resolved: number
  resolved: number
  escalated: number
}

interface BreakdownRow {
  branch_name: string
  zone_name: string | null
  nbg_name: string | null
  device_serial: string | null
  open: number
  resolved: number
  escalated: number
}

const WIDGETS: Array<{ key: keyof Stats; label: string; icon: React.ElementType; filter: string }> = [
  { key: 'open', label: 'Open Tickets', icon: AlertTriangle, filter: 'open' },
  { key: 'today_open', label: "Today's Open Tickets", icon: Clock, filter: 'today_open' },
  { key: 'today_resolved', label: "Today's Resolved Tickets", icon: CheckCircle, filter: 'today_resolved' },
  { key: 'resolved', label: 'Resolved Tickets', icon: CheckCircle, filter: 'resolved' },
  { key: 'escalated', label: 'Escalated Tickets', icon: Mail, filter: 'escalated' },
]

export default function DashboardPage() {
  const { profile, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [printedAt, setPrintedAt] = useState('')
  const role = (profile?.role ?? 'head_office') as Role

  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: () => apiFetch<Stats>('/tickets/stats'),
    enabled: !authLoading,
  })

  const countFor = (key: keyof Stats) => stats?.[key] ?? 0

  const { data: breakdownRows, isLoading: tLoading, error: breakdownError } = useQuery({
    queryKey: ['dashboardBreakdown'],
    queryFn: async () => {
      const { data } = await apiFetch<{ data: BreakdownRow[] }>('/tickets/breakdown')
      return data
    },
    enabled: !authLoading,
  })

  const breakdown = computeBreakdown(role, breakdownRows ?? [])

  if (authLoading || isLoading) return <DashboardSkeleton />
  if (error) return <div role="alert" className="rounded-lg border-l-4 border-[var(--border)] border-l-[var(--danger)] bg-[var(--danger-bg)] p-4 text-sm text-[var(--danger)]">Error loading dashboard: {error.message}</div>

  return (
    <div className="space-y-6">
<<<<<<< HEAD
      <PageHeader title="Dashboard" subtitle={`Scope: ${scopeLabel(role, profile)}`} />
=======
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <div className="flex items-center gap-3">
          <p className="text-sm text-[var(--text-muted)]">Scope: {scopeLabel(role, profile)}</p>
          <button type="button" onClick={() => { setPrintedAt(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })); window.setTimeout(() => window.print(), 0) }} className="no-print inline-flex items-center gap-2 rounded border border-[var(--border)] px-3 py-2 text-sm hover:bg-[var(--row-hover)]">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print / Save PDF
          </button>
        </div>
      </div>
      <p className="print-meta">SDesk360 dashboard · Scope: {scopeLabel(role, profile)} · Generated {printedAt || 'at print time'} (Asia/Kolkata)</p>
>>>>>>> 6bcbadaac4c417a995b82bd03b5de44a0eb8ce46

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
        {WIDGETS.map((w) => (
          <button
            type="button"
            key={w.key}
            className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition hover:border-[var(--accent)] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            onClick={() => navigate(`/tickets?filter=${w.filter}`)}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium leading-4 text-[var(--text-muted)]">{w.label}</span>
              <span className="rounded-lg bg-[var(--accent-bg)] p-1.5 text-[var(--accent)]">
                <w.icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <span className="mt-3 block font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)] transition group-hover:text-[var(--accent)]">
              {countFor(w.key)}
            </span>
          </button>
        ))}
      </div>

      <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <h2 className="text-sm font-semibold">Breakdown by {breakdownTitle(role)}</h2>
          <span className="text-xs text-[var(--text-muted)]">{breakdown.length} {breakdown.length === 1 ? 'group' : 'groups'}</span>
        </div>
        <div className="p-5">
          {tLoading ? (
            <TableSkeleton rows={4} columns={breakdownCols(role).length} />
          ) : breakdownError ? (
            <p role="alert" className="text-sm text-[var(--danger)]">Could not load breakdown: {breakdownError.message}</p>
          ) : breakdown.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No tickets in scope.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    {breakdownCols(role).map((c) => (
                      <th key={c} className="pb-3 pr-4 font-medium">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {breakdown.map((row) => (
                    <tr key={row.label} className="border-b border-[var(--border)]/60 transition last:border-0 hover:bg-[var(--row-hover)]">
                      <td className="py-3 pr-4 font-medium">{row.label}</td>
                      {breakdownCols(role).slice(1).map((c) => (
                        <td key={c} className="py-3 pr-4 tabular-nums text-[var(--text-muted)]">{row[c as keyof typeof row]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <InsightsPage />
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <LoadingRegion label="Loading dashboard" className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-4 w-44" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
        {WIDGETS.map((widget) => <SkeletonCard key={widget.key} />)}
      </div>
      <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] px-5 py-4">
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="p-5">
          <TableSkeleton rows={5} columns={4} />
        </div>
      </section>
    </LoadingRegion>
  )
}

function scopeLabel(role: Role, profile: Profile | null): string {
  if (role === 'head_office') return 'All branches'
  if (role === 'nbg' && profile?.nbg_id) return `NBG: ${profile.nbg_id}`
  if (role === 'zonal' && profile?.zone_id) return `Zone: ${profile.zone_id}`
  if (role === 'branch' && profile?.branch_id) return `Branch: ${profile.branch_id}`
  if (role === 'si') return 'Assigned branches'
  return 'All branches'
}

function breakdownTitle(role: Role): string {
  const map: Record<Role, string> = {
    head_office: 'NBG',
    nbg: 'Zone',
    zonal: 'Branch',
    branch: 'Device',
    si: 'Assigned Branch',
  }
  return map[role]
}

function breakdownCols(role: Role): string[] {
  const map: Record<Role, string[]> = {
    head_office: ['NBG', 'Open', 'Resolved', 'Escalated'],
    nbg: ['Zone', 'Open', 'Resolved', 'Escalated'],
    zonal: ['Branch', 'Open', 'Resolved', 'Escalated'],
    branch: ['Device', 'Open', 'Resolved', 'Escalated'],
    si: ['Branch', 'Open', 'Resolved', 'Escalated'],
  }
  return map[role]
}

interface Row {
  label: string
  open: number
  resolved: number
  escalated: number
  [key: string]: string | number
}

function computeBreakdown(role: Role, rows: BreakdownRow[]): Row[] {
  const groups = new Map<string, Row>()

  for (const row of rows) {
    const label = role === 'head_office'
      ? row.nbg_name
      : role === 'nbg'
        ? row.zone_name
        : role === 'branch'
          ? (row.device_serial ?? 'Unknown device')
          : row.branch_name
    if (!label) continue

    const cur = groups.get(label) ?? { label, open: 0, resolved: 0, escalated: 0 }
    cur.open += row.open
    cur.resolved += row.resolved
    cur.escalated += row.escalated
    groups.set(label, cur)
  }

  return Array.from(groups.values()).sort((a, b) => b.open - a.open)
}
