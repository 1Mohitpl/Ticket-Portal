import type { ReactNode } from 'react'

export function Table({ children, minWidth = 760, label }: { children: ReactNode; minWidth?: number; label?: string }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <table className="w-full border-collapse text-left text-sm" style={{ minWidth }} aria-label={label}>
        {children}
      </table>
    </div>
  )
}

export function Th({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <th className={`whitespace-nowrap border-b border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-[var(--text-muted)] ${className}`}>
      {children}
    </th>
  )
}

export function Td({ children, className = '', colSpan }: { children: ReactNode; className?: string; colSpan?: number }) {
  return <td colSpan={colSpan} className={`px-4 py-3 align-middle ${className}`}>{children}</td>
}

export function TableEmpty({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-12 text-center text-sm text-[var(--text-muted)]">{children}</td>
    </tr>
  )
}
