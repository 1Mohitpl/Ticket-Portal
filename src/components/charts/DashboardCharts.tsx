import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { dayLabel } from '../../lib/time'
import type { DashboardAnalytics, TrendPoint } from '../../lib/dashboard'

const AXIS = { fill: 'var(--text-muted)', fontSize: 11 }
const TOOLTIP = {
  contentStyle: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
    fontSize: 12,
    color: 'var(--text-primary)',
    padding: '8px 12px',
  },
  labelStyle: { color: 'var(--text-muted)', fontSize: 11, marginBottom: 4 },
  itemStyle: { color: 'var(--text-primary)', fontSize: 12 },
  cursor: { fill: 'var(--row-hover)', opacity: 0.6 },
}
const LEGEND = { wrapperStyle: { fontSize: 12, paddingTop: 8 } }
const GRID = { stroke: 'var(--border)', strokeDasharray: '3 3', vertical: false }

export function ResolutionTrendChart({ trend }: { trend: TrendPoint[] }) {
  const data = trend.map((point) => ({ day: dayLabel(point.day), created: point.created, resolved: point.resolved }))
  const created = trend.reduce((sum, point) => sum + point.created, 0)
  const resolved = trend.reduce((sum, point) => sum + point.resolved, 0)

  return (
    <div role="img" aria-label={`Created and resolved tickets per day for the last ${trend.length} days. ${created} created, ${resolved} resolved.`}>
      <ResponsiveContainer width="100%" height={230}>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} accessibilityLayer>
          <defs>
            <linearGradient id="chart-created" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="chart-resolved" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--success)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="var(--success)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid {...GRID} />
          <XAxis dataKey="day" tick={AXIS} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={16} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} width={36} />
          <Tooltip {...TOOLTIP} />
          <Legend {...LEGEND} iconType="circle" iconSize={8} />
          <Area type="monotone" dataKey="created" name="Created" stroke="var(--accent)" strokeWidth={2} fill="url(#chart-created)" activeDot={{ r: 3 }} />
          <Area type="monotone" dataKey="resolved" name="Resolved" stroke="var(--success)" strokeWidth={2} fill="url(#chart-resolved)" activeDot={{ r: 3 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function BreakdownChart({ rows }: { rows: Array<{ label: string; open: number; resolved: number; escalated: number }> }) {
  const data = rows.slice(0, 8).map((row) => ({
    name: row.label,
    open: Math.max(0, row.open - row.escalated),
    escalated: row.escalated,
    resolved: row.resolved,
  }))
  const height = Math.max(180, data.length * 40 + 32)

  return (
    <div role="img" aria-label={`Ticket volume by group. ${data.map((row) => `${row.name}: ${row.open + row.escalated} open, ${row.resolved} resolved`).join('. ')}`}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }} barSize={16} accessibilityLayer>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
          <YAxis type="category" dataKey="name" width={120} tick={AXIS} tickLine={false} axisLine={false} />
          <Tooltip {...TOOLTIP} />
          <Legend {...LEGEND} iconType="circle" iconSize={8} />
          <Bar dataKey="escalated" name="Escalated" stackId="volume" fill="var(--danger)" />
          <Bar dataKey="open" name="Open" stackId="volume" fill="var(--accent)" />
          <Bar dataKey="resolved" name="Resolved" stackId="volume" fill="var(--success)" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function StatusDonut({ resolved, open, escalated }: { resolved: number; open: number; escalated: number }) {
  const openOnly = Math.max(0, open - escalated)
  const total = resolved + openOnly + escalated
  const data = [
    { name: 'Resolved', value: resolved, fill: 'var(--success)' },
    { name: 'Open', value: openOnly, fill: 'var(--accent)' },
    { name: 'Escalated', value: escalated, fill: 'var(--danger)' },
  ].filter((segment) => segment.value > 0)

  return (
    <div className="relative" role="img" aria-label={`Status distribution. Resolved ${resolved}, open ${openOnly}, escalated ${escalated}, ${total} tickets total.`}>
      <ResponsiveContainer width="100%" height={190}>
        <PieChart>
          <Pie
            data={data.length > 0 ? data : [{ name: 'No tickets', value: 1, fill: 'var(--row-hover)' }]}
            dataKey="value"
            nameKey="name"
            innerRadius={58}
            outerRadius={82}
            paddingAngle={data.length > 1 ? 2 : 0}
            stroke="var(--surface)"
            strokeWidth={2}
          >
            {(data.length > 0 ? data : [{ name: 'No tickets', value: 1, fill: 'var(--row-hover)' }]).map((segment) => (
              <Cell key={segment.name} fill={segment.fill} />
            ))}
          </Pie>
          {data.length > 0 && <Tooltip {...TOOLTIP} />}
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-2xl font-semibold leading-none tabular-nums">{total}</span>
        <span className="mt-1 text-[11px] text-[var(--text-muted)]">tickets</span>
      </div>
      <ul className="mt-2 space-y-1.5">
        {[
          { label: 'Resolved', value: resolved, color: 'var(--success)' },
          { label: 'Open', value: openOnly, color: 'var(--accent)' },
          { label: 'Escalated', value: escalated, color: 'var(--danger)' },
        ].map((segment) => (
          <li key={segment.label} className="flex items-center gap-2 text-xs">
            <span className="h-2 w-2 rounded-full" style={{ background: segment.color }} aria-hidden="true" />
            <span className="text-[var(--text-muted)]">{segment.label}</span>
            <span className="ml-auto font-mono tabular-nums">{segment.value}</span>
            <span className="w-9 text-right tabular-nums text-[var(--text-muted)]">{total > 0 ? Math.round((segment.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SlaGauge({ percent, breachedOpen, measured }: { percent: number | null; breachedOpen: number; measured: number }) {
  const value = percent ?? 0
  const color = percent === null ? 'var(--text-muted)' : value >= 95 ? 'var(--success)' : value >= 80 ? 'var(--warning)' : 'var(--danger)'

  return (
    <div role="img" aria-label={percent === null ? 'No resolved tickets to measure SLA against yet.' : `SLA performance ${value}%: ${measured} resolved tickets measured, ${breachedOpen} open tickets past the 24 hour target.`}>
      <div className="relative">
        <ResponsiveContainer width="100%" height={170}>
          <RadialBarChart innerRadius="72%" outerRadius="100%" data={[{ value }]} startAngle={90} endAngle={-270}>
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar dataKey="value" fill={color} background={{ fill: 'var(--row-hover)' }} cornerRadius={20} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-semibold leading-none tabular-nums">{percent === null ? '—' : `${value}%`}</span>
          <span className="mt-1 text-[11px] text-[var(--text-muted)]">within 24h</span>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-lg bg-[var(--surface-muted)] px-2 py-2">
          <p className="font-mono text-sm font-semibold tabular-nums">{measured}</p>
          <p className="text-[11px] text-[var(--text-muted)]">resolved measured</p>
        </div>
        <div className="rounded-lg bg-[var(--surface-muted)] px-2 py-2">
          <p className={`font-mono text-sm font-semibold tabular-nums ${breachedOpen > 0 ? 'text-[var(--danger)]' : ''}`}>{breachedOpen}</p>
          <p className="text-[11px] text-[var(--text-muted)]">open &gt; 24h</p>
        </div>
      </div>
    </div>
  )
}

export function EscalationChart({ analytics }: { analytics: DashboardAnalytics }) {
  const data = analytics.escalatedMix.map((row) => ({
    name: row.label,
    value: row.value,
    fill: row.label === 'Not escalated' ? 'var(--row-hover)' : row.label === 'Level 1' ? 'var(--warning)' : 'var(--danger)',
  }))
  const openTotal = analytics.open

  return (
    <div role="img" aria-label={`Escalation mix of open tickets: ${analytics.escalatedMix.map((row) => `${row.label} ${row.value}`).join(', ')}.`}>
      <ResponsiveContainer width="100%" height={170}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }} barSize={14} accessibilityLayer>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} domain={[0, Math.max(1, openTotal)]} />
          <YAxis type="category" dataKey="name" width={92} tick={AXIS} tickLine={false} axisLine={false} />
          <Tooltip {...TOOLTIP} />
          <Bar dataKey="value" name="Open tickets" radius={[0, 4, 4, 0]}>
            {data.map((row) => <Cell key={row.name} fill={row.fill} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
