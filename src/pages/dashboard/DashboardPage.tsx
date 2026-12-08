import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Mail, Printer, Ticket, TriangleAlert, Clock } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import type { Profile } from '../../types'
import { PageHeader } from '../../components/ui/PageHeader'
import { SectionCard } from '../../components/ui/SectionCard'
import { StatCard, type StatTrend } from '../../components/ui/StatCard'
import { Badge, EscalationBadge, StatusBadge } from '../../components/ui/Badge'
import { EmptyState, ErrorState } from '../../components/ui/Feedback'
import { Skeleton, TableSkeleton } from '../../components/ui/Skeleton'
import { BreakdownChart, EscalationChart, ResolutionTrendChart, SlaGauge, StatusDonut } from '../../components/charts/DashboardCharts'
import {
  ANALYTICS_WINDOW_DAYS,
  SLA_TARGET_HOURS,
  fetchAnalytics,
  fetchBreakdown,
  fetchEscalatedTickets,
  fetchRecentAssignments,
  fetchRecentTickets,
  fetchStats,
  summariseAnalytics,
  type AssignmentEvent,
  type BreakdownRow,
  type DashboardAnalytics,
  type DashboardTicket,
} from '../../lib/dashboard'
import { formatDateTime, ticketAge } from '../../lib/time'

type Role = Profile['role']

const GROUP_TITLE: Record<Role, string> = {
  head_office: 'NBG',
  nbg: 'Zone',
  zonal: 'Branch',
  branch: 'Device',
  si: 'Assigned branch',
}

const SCOPE_TEXT: Record<Role, string> = {
  head_office: 'All branches',
  nbg: 'Your NBG',
  zonal: 'Your zone',
  branch: 'Your branch',
  si: 'Assigned branches',
}

interface GroupRow {
  label: string
  open: number
  resolved: number
  escalated: number
}

export default function DashboardPage() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [printedAt, setPrintedAt] = useState('')
  const [now] = useState(() => new Date())
  const role = (profile?.role ?? 'head_office') as Role

  const statsQuery = useQuery({ queryKey: ['dashboardStats'], queryFn: fetchStats })
  const analyticsQuery = useQuery({ queryKey: ['dashboardAnalytics'], queryFn: fetchAnalytics })
  const breakdownQuery = useQuery({ queryKey: ['dashboardBreakdown'], queryFn: fetchBreakdown })
  const recentQuery = useQuery({ queryKey: ['dashboardRecentTickets'], queryFn: () => fetchRecentTickets(6) })
  const escalatedQuery = useQuery({ queryKey: ['dashboardEscalatedTickets'], queryFn: () => fetchEscalatedTickets(5) })
  const assignmentsQuery = useQuery({
    queryKey: ['dashboardRecentAssignments'],
    queryFn: () => fetchRecentAssignments(5),
    enabled: role === 'head_office',
  })

  const stats = statsQuery.data
  const analytics = analyticsQuery.data ? summariseAnalytics(analyticsQuery.data) : null
  const groups = breakdownQuery.data ? groupBreakdown(role, breakdownQuery.data) : []
  const groupTitle = GROUP_TITLE[role]

  const firstName = profile?.name?.trim().split(/\s+/)[0] || 'there'
  const today = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
  const kpiValue = (value: number | undefined) => (statsQuery.isPending ? <Skeleton className="h-7 w-14" /> : (value ?? '—'))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome back, ${firstName} · ${today} · ${SCOPE_TEXT[role]}`}
        actions={
          <button
            type="button"
            onClick={() => {
              setPrintedAt(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }))
              window.setTimeout(() => window.print(), 0)
            }}
            className="no-print inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium transition hover:bg-[var(--row-hover)]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" /> Print / Save PDF
          </button>
        }
      />
      <p className="print-meta">S-Watch 360 dashboard · {SCOPE_TEXT[role]} · Generated {printedAt || 'at print time'} (Asia/Kolkata)</p>

      {statsQuery.error && (
        <ErrorState message={`Could not load ticket summary: ${statsQuery.error.message}`} onRetry={() => void statsQuery.refetch()} />
      )}

      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5" aria-label="Ticket summary">
        <StatCard
          label="Open tickets"
          value={kpiValue(stats?.open)}
          icon={TriangleAlert}
          tone="accent"
          hint="Awaiting resolution"
          onClick={() => navigate('/tickets?filter=open')}
        />
        <StatCard
          label="Escalated tickets"
          value={kpiValue(stats?.escalated)}
          icon={Mail}
          tone="danger"
          hint="Need attention now"
          onClick={() => navigate('/tickets?filter=escalated')}
        />
        <StatCard
          label="Opened today"
          value={kpiValue(stats?.today_open)}
          icon={Clock}
          tone="warning"
          trend={analytics ? compare(analytics.todayOpened, analytics.yesterdayOpened, false) : undefined}
          onClick={() => navigate('/tickets?filter=today_open')}
        />
        <StatCard
          label="Resolved today"
          value={kpiValue(stats?.today_resolved)}
          icon={CheckCircle2}
          tone="success"
          trend={analytics ? compare(analytics.todayResolved, analytics.yesterdayResolved, true) : undefined}
          onClick={() => navigate('/tickets?filter=today_resolved')}
        />
        <StatCard
          label="Total resolved"
          value={kpiValue(stats?.resolved)}
          icon={Ticket}
          tone="success"
          hint={stats ? `${stats.total} tickets all time` : 'All time'}
          onClick={() => navigate('/tickets?filter=resolved')}
          className="col-span-2 lg:col-span-1"
        />
      </section>

      <section aria-labelledby="analytics-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="analytics-heading" className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">Analytics</h2>
          {role === 'head_office' && (
            <button type="button" onClick={() => navigate('/insights')} className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline">
              Full analytics <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <SectionCard
            className="xl:col-span-2"
            title={`Ticket breakdown by ${groupTitle}`}
            description={groups.length > 8 ? `Top 8 of ${groups.length} ${groupTitle} groups by open volume` : `Open, escalated and resolved volume per ${groupTitle}`}
            actions={<PanelAction label="All tickets" onClick={() => navigate('/tickets')} />}
          >
            <PanelState
              loading={breakdownQuery.isPending}
              error={breakdownQuery.error}
              retry={() => void breakdownQuery.refetch()}
              loadingFallback={<Skeleton className="h-56 w-full" />}
              emptyText="No tickets in your scope yet"
              isEmpty={groups.length === 0}
            >
              <BreakdownChart rows={groups} />
            </PanelState>
          </SectionCard>

          <SectionCard title="Status distribution" description="Every ticket in your scope">
            <PanelState
              loading={analyticsQuery.isPending}
              error={analyticsQuery.error}
              retry={() => void analyticsQuery.refetch()}
              loadingFallback={<Skeleton className="h-64 w-full" />}
              emptyText="No tickets in your scope yet"
              isEmpty={analytics !== null && analytics.open + analytics.resolved === 0}
            >
              {analytics && <StatusDonut resolved={analytics.resolved} open={analytics.open} escalated={analytics.escalated} />}
            </PanelState>
          </SectionCard>

          <SectionCard title="SLA performance" description={`${SLA_TARGET_HOURS}-hour resolution target, from ticket timestamps`}>
            <PanelState
              loading={analyticsQuery.isPending}
              error={analyticsQuery.error}
              retry={() => void analyticsQuery.refetch()}
              loadingFallback={<Skeleton className="h-56 w-full" />}
              emptyText="Resolve a ticket to start measuring SLA"
              isEmpty={analytics !== null && analytics.sla.measured === 0 && analytics.open === 0}
            >
              {analytics && <SlaGauge percent={analytics.sla.percent} measured={analytics.sla.measured} breachedOpen={analytics.sla.breachedOpen} />}
            </PanelState>
          </SectionCard>

          <SectionCard
            className="xl:col-span-2"
            title="Ticket resolution trends"
            description={`Tickets created vs resolved · last ${ANALYTICS_WINDOW_DAYS} days (Asia/Kolkata)`}
          >
            <PanelState
              loading={analyticsQuery.isPending}
              error={analyticsQuery.error}
              retry={() => void analyticsQuery.refetch()}
              loadingFallback={<Skeleton className="h-56 w-full" />}
              emptyText="No recent ticket activity"
              isEmpty={analytics !== null && analytics.trend.every((point) => point.created === 0 && point.resolved === 0)}
            >
              {analytics && <ResolutionTrendChart trend={analytics.trend} />}
            </PanelState>
          </SectionCard>
        </div>
      </section>

      <section aria-labelledby="operations-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="operations-heading" className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">Operations</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <SectionCard
            className="xl:col-span-2"
            title="Recent tickets"
            description="Latest activity in your scope"
            actions={<PanelAction label="View all" onClick={() => navigate('/tickets')} />}
          >
            <PanelState
              loading={recentQuery.isPending}
              error={recentQuery.error}
              retry={() => void recentQuery.refetch()}
              loadingFallback={<TableSkeleton rows={5} columns={4} />}
              emptyText="No tickets raised yet"
              isEmpty={recentQuery.data?.length === 0}
            >
              {recentQuery.data && <RecentTicketsTable tickets={recentQuery.data} navigate={navigate} />}
            </PanelState>
          </SectionCard>

          <SectionCard
            title="Escalated tickets"
            description="Open tickets that need escalation"
            actions={<PanelAction label="Review" onClick={() => navigate('/tickets?filter=escalated')} />}
          >
            <PanelState
              loading={escalatedQuery.isPending}
              error={escalatedQuery.error}
              retry={() => void escalatedQuery.refetch()}
              loadingFallback={<TableSkeleton rows={4} columns={3} />}
              emptyText="No escalated tickets right now"
              isEmpty={escalatedQuery.data?.length === 0}
            >
              {escalatedQuery.data && <EscalatedTicketsTable tickets={escalatedQuery.data} navigate={navigate} />}
            </PanelState>
          </SectionCard>

          {role === 'head_office' && (
            <SectionCard
              className="xl:col-span-2"
              title="Recent assignments"
              description="Latest device-to-SI changes"
              actions={<PanelAction label="Assign SI" onClick={() => navigate('/assign-si')} />}
            >
              <PanelState
                loading={assignmentsQuery.isPending}
                error={assignmentsQuery.error}
                retry={() => void assignmentsQuery.refetch()}
                loadingFallback={<TableSkeleton rows={4} columns={4} />}
                emptyText="No SI assignments recorded yet"
                isEmpty={assignmentsQuery.data?.length === 0}
              >
                {assignmentsQuery.data && <AssignmentsTable events={assignmentsQuery.data} />}
              </PanelState>
            </SectionCard>
          )}

          <SectionCard
            title="Escalation distribution"
            description="Open tickets by escalation level"
            className={role === 'head_office' ? '' : 'xl:col-span-3'}
          >
            <PanelState
              loading={analyticsQuery.isPending}
              error={analyticsQuery.error}
              retry={() => void analyticsQuery.refetch()}
              loadingFallback={<Skeleton className="h-44 w-full" />}
              emptyText="No open tickets to escalate"
              isEmpty={analytics !== null && analytics.open === 0}
            >
              {analytics && <EscalationDistribution analytics={analytics} />}
            </PanelState>
          </SectionCard>
        </div>
      </section>
    </div>
  )
}

function PanelState({ loading, error, retry, loadingFallback, emptyText, isEmpty, children }: {
  loading: boolean
  error: Error | null
  retry: () => void
  loadingFallback: ReactNode
  emptyText: string
  isEmpty: boolean
  children: ReactNode
}) {
  if (loading) return <>{loadingFallback}</>
  if (error) return <ErrorState message={error.message} onRetry={retry} />
  if (isEmpty) return <EmptyState title={emptyText} />
  return <>{children}</>
}

function PanelAction({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--accent)] transition hover:bg-[var(--accent-bg)]">
      {label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  )
}

function RecentTicketsTable({ tickets, navigate }: { tickets: DashboardTicket[]; navigate: (path: string) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
            <th className="py-2 pr-4 font-medium">Ticket</th>
            <th className="py-2 pr-4 font-medium">Branch</th>
            <th className="py-2 pr-4 font-medium">Status</th>
            <th className="py-2 text-right font-medium">Age</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id} {...rowProps(navigate, ticket.id)}>
              <td className="py-2.5 pr-4 font-semibold">{ticket.ticket_number}</td>
              <td className="max-w-[220px] truncate py-2.5 pr-4">
                <span className="font-medium">{ticket.branches?.name ?? '—'}</span>
                <span className="ml-1.5 text-xs text-[var(--text-muted)]">{ticket.devices?.serial_number ?? ''}</span>
              </td>
              <td className="py-2.5 pr-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={ticket.status} />
                  {ticket.escalation_level > 0 && <EscalationBadge level={ticket.escalation_level} />}
                </div>
              </td>
              <td className="whitespace-nowrap py-2.5 text-right text-[var(--text-muted)]">{ticketAge(ticket.created_at, ticket.resolved_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EscalatedTicketsTable({ tickets, navigate }: { tickets: DashboardTicket[]; navigate: (path: string) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[340px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
            <th className="py-2 pr-4 font-medium">Ticket</th>
            <th className="py-2 pr-4 font-medium">Branch</th>
            <th className="py-2 pr-4 font-medium">Level</th>
            <th className="py-2 text-right font-medium">Age</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id} {...rowProps(navigate, ticket.id)}>
              <td className="whitespace-nowrap py-2.5 pr-4 font-semibold">{ticket.ticket_number}</td>
              <td className="max-w-[140px] truncate py-2.5 pr-4">{ticket.branches?.name ?? '—'}</td>
              <td className="py-2.5 pr-4"><EscalationBadge level={ticket.escalation_level} /></td>
              <td className="whitespace-nowrap py-2.5 text-right text-[var(--text-muted)]">{ticketAge(ticket.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function AssignmentsTable({ events }: { events: AssignmentEvent[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
            <th className="py-2 pr-4 font-medium">Device</th>
            <th className="py-2 pr-4 font-medium">Branch</th>
            <th className="py-2 pr-4 font-medium">SI change</th>
            <th className="py-2 text-right font-medium">When</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id} className="border-b border-[var(--border)]/60 last:border-0 hover:bg-[var(--row-hover)]">
              <td className="py-2.5 pr-4">
                <span className="font-medium">{event.devices?.type ?? 'Device'}</span>
                <span className="ml-1.5 font-mono text-xs text-[var(--text-muted)]">{event.devices?.serial_number ?? '—'}</span>
              </td>
              <td className="max-w-[160px] truncate py-2.5 pr-4">{event.devices?.branches?.name ?? '—'}</td>
              <td className="max-w-[220px] truncate py-2.5 pr-4 text-xs">
                <span className="text-[var(--text-muted)]">{event.previous_si?.name ?? 'Unassigned'}</span>
                <span className="mx-1 text-[var(--text-muted)]">→</span>
                <span className="font-medium">{event.new_si?.name ?? 'Unassigned'}</span>
              </td>
              <td className="whitespace-nowrap py-2.5 text-right text-xs text-[var(--text-muted)]">
                {formatDateTime(event.changed_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EscalationDistribution({ analytics }: { analytics: DashboardAnalytics }) {
  const total = analytics.open
  return (
    <>
      <EscalationChart analytics={analytics} />
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
        <Badge tone="danger">{analytics.escalated} escalated</Badge>
        <span>of {total} open ticket{total === 1 ? '' : 's'}</span>
      </div>
    </>
  )
}

function rowProps(navigate: (path: string) => void, ticketId: string) {
  const open = () => navigate(`/tickets/${ticketId}`)
  return {
    role: 'link' as const,
    tabIndex: 0,
    onClick: open,
    onKeyDown: (event: KeyboardEvent<HTMLTableRowElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        open()
      }
    },
    className: 'cursor-pointer border-b border-[var(--border)]/60 transition last:border-0 hover:bg-[var(--row-hover)] focus-visible:bg-[var(--row-hover)] focus-visible:outline-none',
  }
}

function compare(today: number, yesterday: number, upIsGood: boolean): StatTrend {
  const diff = today - yesterday
  if (diff === 0) return { label: 'Same as yesterday', direction: 'flat', tone: 'neutral' }
  return {
    label: `${diff > 0 ? '+' : ''}${diff} vs yesterday`,
    direction: diff > 0 ? 'up' : 'down',
    tone: (diff > 0) === upIsGood ? 'good' : 'bad',
  }
}

function groupBreakdown(role: Role, rows: BreakdownRow[]): GroupRow[] {
  const groups = new Map<string, GroupRow>()

  for (const row of rows) {
    const label = role === 'head_office'
      ? row.nbg_name
      : role === 'nbg'
        ? row.zone_name
        : role === 'branch'
          ? (row.device_serial ?? 'Unknown device')
          : row.branch_name
    if (!label) continue

    const current = groups.get(label) ?? { label, open: 0, resolved: 0, escalated: 0 }
    current.open += row.open
    current.resolved += row.resolved
    current.escalated += row.escalated
    groups.set(label, current)
  }

  return Array.from(groups.values()).sort((a, b) => b.open - a.open)
}
