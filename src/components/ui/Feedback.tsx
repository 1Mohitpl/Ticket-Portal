import type { ComponentType, ReactNode } from 'react'
import { CircleAlert, Inbox, RefreshCw } from 'lucide-react'

export function EmptyState({ title, description, action, icon: Icon = Inbox }: {
  title: string
  description?: string
  action?: ReactNode
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--border)] px-4 py-10 text-center">
      <Icon className="h-7 w-7 text-[var(--text-muted)]" aria-hidden="true" />
      <p className="text-sm font-medium">{title}</p>
      {description && <p className="max-w-sm text-xs text-[var(--text-muted)]">{description}</p>}
      {action}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-2 rounded-lg border border-[var(--border)] border-l-4 border-l-[var(--danger)] bg-[var(--danger-bg)] p-4">
      <p className="inline-flex items-center gap-2 text-sm text-[var(--danger)]">
        <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
        {message}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="inline-flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium transition hover:bg-[var(--row-hover)]">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Try again
        </button>
      )}
    </div>
  )
}
