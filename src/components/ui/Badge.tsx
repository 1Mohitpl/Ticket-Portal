import type { ReactNode } from 'react'

const TONES = {
  neutral: 'bg-[var(--surface-muted)] text-[var(--text-muted)] ring-[var(--border)]',
  accent: 'bg-[var(--accent-bg)] text-[var(--accent)] ring-transparent',
  success: 'bg-[var(--success-bg)] text-[var(--success)] ring-transparent',
  warning: 'bg-[var(--warning-bg)] text-[var(--warning)] ring-transparent',
  danger: 'bg-[var(--danger-bg)] text-[var(--danger)] ring-transparent',
} as const

export type BadgeTone = keyof typeof TONES

export function Badge({ tone = 'neutral', children, className = '' }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[tone]} ${className}`}>
      {children}
    </span>
  )
}

export function StatusBadge({ status }: { status: 'open' | 'resolved' }) {
  return (
    <Badge tone={status === 'open' ? 'warning' : 'success'}>
      <span className={`h-1.5 w-1.5 rounded-full ${status === 'open' ? 'bg-[var(--warning)]' : 'bg-[var(--success)]'}`} aria-hidden="true" />
      {status === 'open' ? 'Open' : 'Resolved'}
    </Badge>
  )
}

export function EscalationBadge({ level }: { level: number }) {
  if (!level) return <Badge tone="neutral">Not escalated</Badge>
  return <Badge tone={level === 1 ? 'warning' : 'danger'}>Level {level}</Badge>
}
