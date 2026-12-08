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
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex min-h-16 max-w-[1440px] items-center gap-6 px-4 sm:px-6">
          <Skeleton className="h-9 w-40" />
          <div className="hidden items-center gap-2 md:flex">
            {Array.from({ length: 5 }, (_, tab) => <Skeleton key={tab} className="h-4 w-20" />)}
          </div>
          <Skeleton className="ml-auto h-9 w-24" />
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:py-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-4 w-56" />
          </div>
          <Skeleton className="h-9 w-28" />
        </div>
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 5 }, (_, card) => <SkeletonCard key={card} />)}
          </div>
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </main>
    </LoadingRegion>
  )
}
