import { apiFetch } from './api'
import { supabase } from './supabase'
import { kolkataDayKey, kolkataToday, lastDays } from './time'

export interface Stats {
  total: number
  open: number
  today_open: number
  today_resolved: number
  resolved: number
  escalated: number
}

export interface BreakdownRow {
  branch_name: string
  zone_name: string | null
  nbg_name: string | null
  device_serial: string | null
  open: number
  resolved: number
  escalated: number
}

export interface DashboardTicket {
  id: string
  ticket_number: string
  status: 'open' | 'resolved'
  escalation_level: number
  created_at: string
  resolved_at: string | null
  branches: { id: string; name: string; code: string } | null
  devices: { id: string; serial_number: string; type: string } | null
  si_user: { id: string; name: string; email: string } | null
}

export interface AssignmentEvent {
  id: string
  changed_at: string
  devices: { type: string; serial_number: string; branches: { name: string; code: string } | null } | null
  previous_si: { name: string; email: string } | null
  new_si: { name: string; email: string } | null
  actor: { name: string; email: string } | null
}

// Only the columns the dashboard maths needs: every ticket in the caller's RLS
// scope, newest first, capped so a very large tenant cannot stall the page.
export interface AnalyticsTicket {
  id: string
  status: 'open' | 'resolved'
  escalation_level: number
  created_at: string
  resolved_at: string | null
}

export const ANALYTICS_WINDOW_DAYS = 14
export const SLA_TARGET_HOURS = 24

export function fetchStats() {
  return apiFetch<Stats>('/tickets/stats')
}

export async function fetchBreakdown() {
  const { data } = await apiFetch<{ data: BreakdownRow[] }>('/tickets/breakdown')
  return data
}

export async function fetchAnalytics(): Promise<AnalyticsTicket[]> {
  const { data, error } = await supabase
    .from('tickets')
    .select('id, status, escalation_level, created_at, resolved_at')
    .order('created_at', { ascending: false })
    .limit(1000)
  if (error) throw error
  return (data ?? []) as AnalyticsTicket[]
}

export async function fetchRecentTickets(limit = 6): Promise<DashboardTicket[]> {
  const { data } = await apiFetch<{ data: DashboardTicket[] }>(`/tickets?limit=${limit}`)
  return data
}

export async function fetchEscalatedTickets(limit = 5): Promise<DashboardTicket[]> {
  const { data } = await apiFetch<{ data: DashboardTicket[] }>(`/tickets?status=open&escalated=true&limit=${limit}`)
  return data
}

// Assignment audit rows are Head Office readable only (RLS), so this query is
// only enabled for head_office users.
export async function fetchRecentAssignments(limit = 5): Promise<AssignmentEvent[]> {
  const { data, error } = await supabase
    .from('device_assignment_events')
    .select(
      `id, changed_at,
       devices ( type, serial_number, branches ( name, code ) ),
       previous_si:profiles!device_assignment_events_previous_si_user_id_fkey ( name, email ),
       new_si:profiles!device_assignment_events_new_si_user_id_fkey ( name, email ),
       actor:profiles!device_assignment_events_actor_id_fkey ( name, email )`,
    )
    .order('changed_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return (data ?? []) as unknown as AssignmentEvent[]
}

export interface TrendPoint {
  day: string
  created: number
  resolved: number
}

export interface DashboardAnalytics {
  open: number
  escalated: number
  resolved: number
  escalatedMix: Array<{ label: string; value: number }>
  trend: TrendPoint[]
  todayOpened: number
  yesterdayOpened: number
  todayResolved: number
  yesterdayResolved: number
  sla: {
    percent: number | null
    withinTarget: number
    measured: number
    breachedOpen: number
  }
}

export function summariseAnalytics(rows: AnalyticsTicket[]): DashboardAnalytics {
  const today = kolkataToday()
  const days = lastDays(ANALYTICS_WINDOW_DAYS)
  const trend = days.map((day) => ({ day, created: 0, resolved: 0 }))
  const byDay = new Map(trend.map((point) => [point.day, point]))

  let open = 0
  let escalated = 0
  let resolved = 0
  let withinTarget = 0
  let measured = 0
  let breachedOpen = 0
  const escalationCounts = [0, 0, 0, 0]
  const slaMs = SLA_TARGET_HOURS * 3_600_000
  const now = Date.now()

  for (const row of rows) {
    const createdMs = new Date(row.created_at).getTime()
    const createdPoint = byDay.get(kolkataDayKey(row.created_at))
    if (createdPoint) createdPoint.created += 1

    if (row.status === 'resolved' && row.resolved_at) {
      resolved += 1
      const resolvedMs = new Date(row.resolved_at).getTime()
      measured += 1
      if (resolvedMs - createdMs <= slaMs) withinTarget += 1
      const resolvedPoint = byDay.get(kolkataDayKey(row.resolved_at))
      if (resolvedPoint) resolvedPoint.resolved += 1
    } else if (row.status === 'open') {
      open += 1
      if (row.escalation_level > 0) escalated += 1
      if (now - createdMs > slaMs) breachedOpen += 1
    }

    if (row.status === 'open') {
      escalationCounts[Math.min(3, Math.max(0, row.escalation_level))] += 1
    }
  }

  const yesterday = lastDays(2)[0]
  const openedOn = (day: string) => trend.find((point) => point.day === day)?.created ?? 0
  const resolvedOn = (day: string) => trend.find((point) => point.day === day)?.resolved ?? 0

  return {
    open,
    escalated,
    resolved,
    escalatedMix: [
      { label: 'Not escalated', value: escalationCounts[0] },
      { label: 'Level 1', value: escalationCounts[1] },
      { label: 'Level 2', value: escalationCounts[2] },
      { label: 'Level 3', value: escalationCounts[3] },
    ],
    trend,
    todayOpened: openedOn(today),
    yesterdayOpened: openedOn(yesterday),
    todayResolved: resolvedOn(today),
    yesterdayResolved: resolvedOn(yesterday),
    sla: {
      percent: measured > 0 ? Math.round((withinTarget / measured) * 100) : null,
      withinTarget,
      measured,
      breachedOpen,
    },
  }
}
