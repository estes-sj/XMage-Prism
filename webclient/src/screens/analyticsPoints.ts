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
    health?: Record<string, Record<string, number>>
  }
export type Peak = 'mostOnline' | 'mostTables' | 'mostComputers' | 'mostMemory' | 'mostProcessor'
export interface Point {
  at: Date
  value: number
}

/** One point an hour from the first day to now. The server counts in UTC, the page shows the reader's own time. */
export function hourly(days: Day[], field: Peak, now = Date.now()): Point[] {
  return days.flatMap((d) =>
    Array.from({ length: 24 }, (_, h) => ({ at: new Date(Date.parse(d.day) + h * 36e5), value: d[`${field}ByHour`]?.[h] ?? 0 })).filter((p) => p.at.getTime() <= now),
  )
}

/** The top of an axis: a round number, never under 4, so that half of it is a whole number too. */
export function axisTop(most: number): number {
  for (let ten = 1; ; ten *= 10) for (const step of [1, 2, 4, 6, 8]) if (step * ten >= Math.max(4, most)) return step * ten
}
