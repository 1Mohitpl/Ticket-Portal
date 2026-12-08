import { useEffect, useState } from 'react'
import { CheckCircle2, CircleAlert, X } from 'lucide-react'
import { subscribeToasts, type ToastItem } from '../../lib/toast'

export function ToastHost() {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  useEffect(
    () =>
      subscribeToasts((toast) => {
        setToasts((current) => [...current, toast])
        window.setTimeout(() => {
          setToasts((current) => current.filter((item) => item.id !== toast.id))
        }, 5000)
      }),
    [],
  )

  if (toasts.length === 0) return null

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[70] flex w-full max-w-sm flex-col gap-2" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border bg-[var(--surface)] p-3.5 shadow-lg ${
            toast.kind === 'success' ? 'border-[var(--success)]/30' : 'border-[var(--danger)]/30'
          }`}
        >
          {toast.kind === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden="true" />
          ) : (
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" aria-hidden="true" />
          )}
          <p className="min-w-0 flex-1 text-sm">{toast.message}</p>
          <button
            type="button"
            onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))}
            className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  )
}
