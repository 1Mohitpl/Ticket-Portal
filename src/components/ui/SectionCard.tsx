import type { ReactNode } from 'react'

export function SectionCard({ title, description, actions, children, className = '', bodyClassName = 'p-5', id }: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
  id?: string
}) {
  return (
    <section id={id} className={`flex flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xs ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold tracking-tight">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-[var(--text-muted)]">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      <div className={`flex-1 ${bodyClassName}`}>{children}</div>
    </section>
  )
}
