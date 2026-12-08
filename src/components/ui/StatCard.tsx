import type { ElementType, ReactNode } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react'

export type StatTone = 'accent' | 'success' | 'danger' | 'warning'

const TILE: Record<StatTone, string> = {
  accent: 'bg-[var(--accent-bg)] text-[var(--accent)]',
  success: 'bg-[var(--success-bg)] text-[var(--success)]',
  danger: 'bg-[var(--danger-bg)] text-[var(--danger)]',
  warning: 'bg-[var(--warning-bg)] text-[var(--warning)]',
}

const TREND_TONE = {
  good: 'text-[var(--success)]',
  bad: 'text-[var(--danger)]',
  neutral: 'text-[var(--text-muted)]',
} as const

export interface StatTrend {
  label: string
  direction: 'up' | 'down' | 'flat'
  tone: keyof typeof TREND_TONE
}

export interface StatCardProps {
  label: string
  value: ReactNode
  icon: ElementType
  tone?: StatTone
  hint?: string
  trend?: StatTrend
  onClick?: () => void
  className?: string
}

export function StatCard({ label, value, icon: Icon, tone = 'accent', hint, trend, onClick, className = '' }: StatCardProps) {
  const TrendIcon = trend?.direction === 'up' ? ArrowUpRight : trend?.direction === 'down' ? ArrowDownRight : ArrowRight
  const cardClassName =
    `group relative flex flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:shadow-md ${className}`

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${TILE[tone]}`}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        {onClick && (
          <ArrowRight className="h-4 w-4 -translate-x-1 text-[var(--text-muted)] opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" aria-hidden="true" />
        )}
      </div>
      <span className="mt-4 block font-mono text-3xl font-semibold leading-none tracking-tight tabular-nums">{value}</span>
      <span className="mt-2 block text-sm font-medium">{label}</span>
      {trend ? (
        <span className={`mt-1 inline-flex items-center gap-1 text-xs font-medium ${TREND_TONE[trend.tone]}`}>
          <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
          {trend.label}
        </span>
      ) : (
        hint && <span className="mt-1 block text-xs text-[var(--text-muted)]">{hint}</span>
      )}
    </>
  )

  if (!onClick) return <div className={cardClassName}>{body}</div>

  return (
    <button type="button" onClick={onClick} className={`${cardClassName} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]`}>
      {body}
    </button>
  )
}
