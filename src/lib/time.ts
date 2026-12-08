// All reporting in S-Watch 360 is bucketed in Asia/Kolkata time, matching the
// rest of the app. Keeping the conversions in one place avoids three subtly
// different "today" definitions.
const KOLKATA = 'Asia/Kolkata'
const KOLKATA_OFFSET_MINUTES = 330
const DAY_MS = 86_400_000

const dayKeyFormat = new Intl.DateTimeFormat('en', {
  timeZone: KOLKATA,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export function kolkataDayKey(iso: string): string {
  const values = Object.fromEntries(dayKeyFormat.formatToParts(new Date(iso)).map((part) => [part.type, part.value]))
  return `${values.year}-${values.month}-${values.day}`
}

export function kolkataToday(): string {
  return kolkataDayKey(new Date().toISOString())
}

export function kolkataDayBounds(day: string): { start: string; next: string } {
  const [year, month, date] = day.split('-').map(Number)
  return {
    start: new Date(Date.UTC(year, month - 1, date) - KOLKATA_OFFSET_MINUTES * 60_000).toISOString(),
    next: new Date(Date.UTC(year, month - 1, date + 1) - KOLKATA_OFFSET_MINUTES * 60_000).toISOString(),
  }
}

// The last `count` Kolkata day keys, oldest first, ending with today.
export function lastDays(count: number): string[] {
  const days: string[] = []
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    days.push(kolkataDayKey(new Date(Date.now() - offset * DAY_MS).toISOString()))
  }
  return days
}

export function dayLabel(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

export function ticketAge(createdAt: string, resolvedAt?: string | null): string {
  const elapsedMs = Math.max(0, new Date(resolvedAt ?? Date.now()).getTime() - new Date(createdAt).getTime())
  const hours = Math.floor(elapsedMs / 3_600_000)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  const remainingHours = hours % 24
  return remainingHours ? `${days}d ${remainingHours}h` : `${days}d`
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
}
