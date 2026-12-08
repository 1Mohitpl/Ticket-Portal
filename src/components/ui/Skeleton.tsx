import type { ReactNode } from 'react'

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />
}

export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-7 rounded-lg" />
      </div>
      <Skeleton className="mt-4 h-7 w-12" />
    </div>
  )
}

export function TableSkeleton({ rows = 6, columns = 5 }: { rows?: number; columns?: number }) {
  const grid = { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }
  return (
    <div className="space-y-3" aria-hidden="true">
      <div className="grid gap-4 border-b border-[var(--border)] pb-3" style={grid}>
        {Array.from({ length: columns }, (_, column) => <Skeleton key={column} className="h-4 w-4/5" />)}
      </div>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="grid gap-4" style={grid}>
          {Array.from({ length: columns }, (_, column) => <Skeleton key={column} className="h-4" />)}
        </div>
      ))}
    </div>
  )
}

export function LoadingRegion({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="status" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}

export function AppShellSkeleton() {
  return (
    <LoadingRegion label="Loading your workspace" className="min-h-screen bg-[var(--background)]">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)] lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-[var(--border)] px-4">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-2.5 w-16" />
          </div>
        </div>
        <div className="space-y-2 p-4">
          {Array.from({ length: 6 }, (_, item) => <Skeleton key={item} className="h-9 w-full" />)}
        </div>
      </aside>
      <div className="lg:pl-64">
        <header className="border-b border-[var(--border)] bg-[var(--surface)]">
          <div className="flex h-16 items-center gap-4 px-4 sm:px-6">
            <Skeleton className="h-9 w-full max-w-md" />
            <Skeleton className="ml-auto h-9 w-9 rounded-lg" />
            <Skeleton className="h-9 w-24 rounded-lg" />
          </div>
        </header>
        <div className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">
          <div className="mb-6 space-y-2">
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-4 w-56" />
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
              {Array.from({ length: 5 }, (_, card) => <SkeletonCard key={card} />)}
            </div>
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </LoadingRegion>
  )
}
