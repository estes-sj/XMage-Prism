/** A day as the server counted it, see Metrics.java; fields came later than the first days, so any can be missing. */
export type Day = { day: string } & Partial<Record<Peak, number>> &
  Partial<Record<`${Peak}ByHour`, Record<string, number>>> & {
    accounts?: number
    guests?: number
    newAccounts?: number
    started?: number
    finished?: number
    refused?: { computers?: number; games?: number }
    mad?: { late?: number; memory?: number }
    /** the newest page seen that day */
    version?: string
    // these are kept apart for each version
    health?: Record<string, Record<string, number>>
    skipped?: Record<string, Record<string, number>>
    feedback?: Record<string, Record<string, number>>
  }
export type Peak = 'mostOnline' | 'mostTables' | 'mostComputers' | 'mostMemory' | 'mostProcessor'
export interface Point {
  at: Date
  value: number
  /** the version that began on this day, at its first point */
  release?: string
}

/** The days that began with another version than the one before them ended with. */
export const releases = (days: Day[]): Record<string, string> =>
  Object.fromEntries(days.flatMap((d, i) => (i && d.version && days[i - 1].version && d.version !== days[i - 1].version ? [[d.day, d.version]] : [])))

/** Counts kept apart for each version, put together, or those of one version; the largest first. */
export function counts(days: Day[], field: 'health' | 'skipped' | 'feedback', version = ''): [string, number][] {
  const all: Record<string, number> = {}
  for (const d of days)
    for (const [v, of] of Object.entries(d[field] ?? {})) if (!version || v === version) for (const [k, n] of Object.entries(of)) all[k] = (all[k] ?? 0) + n
  return Object.entries(all).sort((a, b) => b[1] - a[1])
}

/** One point an hour from the first day to now. The server counts in UTC, the page shows the reader's own time. */
export function hourly(days: Day[], field: Peak, now = Date.now()): Point[] {
  const begun = releases(days)
  return days.flatMap((d) =>
    Array.from({ length: 24 }, (_, h) => ({ release: h ? undefined : begun[d.day], at: new Date(Date.parse(d.day) + h * 36e5), value: d[`${field}ByHour`]?.[h] ?? 0 })).filter((p) => p.at.getTime() <= now),
  )
}

/** The top of an axis: a round number, never under 4, so that half of it is a whole number too. */
export function axisTop(most: number): number {
  for (let ten = 1; ; ten *= 10) for (const step of [1, 2, 4, 6, 8]) if (step * ten >= Math.max(4, most)) return step * ten
}
