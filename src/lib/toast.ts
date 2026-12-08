export type ToastKind = 'success' | 'error'
export interface ToastItem {
  id: number
  kind: ToastKind
  message: string
}

// Module-level emitter: pages call notify() without a context, the single
// ToastHost mounted in the app shell renders the queue.
const listeners = new Set<(toast: ToastItem) => void>()
let nextId = 1

export function notify(kind: ToastKind, message: string) {
  const toast = { id: nextId++, kind, message }
  listeners.forEach((listener) => listener(toast))
}

export function subscribeToasts(listener: (toast: ToastItem) => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
