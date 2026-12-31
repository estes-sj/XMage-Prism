/** A day as the server counted it, see Metrics.java; fields came later than the first days, so any can be missing. */
export type Day = { day: string } & Partial<Record<Peak, number>> &
  Partial<Record<`${Peak}ByHour`, Record<string, number>>> & {
    accounts?: number
    guests?: number
    /** people who signed in on another XMage server through this one, by its name */
    elsewhere?: Record<string, number>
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
    /** answers to the page's own questions, as "highDetail.yes" */
    prompts?: Record<string, Record<string, number>>
    /** players whose page told its settings, and of those how many had each one at another value than the usual */
    settingsTold?: Record<string, number>
    settings?: Record<string, Record<string, Record<string, number>>>
  }
export type Peak = 'mostOnline' | 'mostTables' | 'mostGames' | 'mostComputers' | 'mostMemory' | 'mostProcessor'
export interface Point {
  at: Date
  value: number
  /** the version that began on this day, at its first point */
  release?: string
  /** of a stacked chart: what `value` is made of, one number for each series */
  parts?: number[]
}

/** The days that began with another version than the one before them ended with. */
export const releases = (days: Day[]): Record<string, string> =>
  Object.fromEntries(days.flatMap((d, i) => (i && d.version && days[i - 1].version && d.version !== days[i - 1].version ? [[d.day, d.version]] : [])))

/** Counts kept apart for each version, put together, or those of one version; the largest first. */
export function counts(days: Day[], field: 'health' | 'skipped' | 'feedback' | 'prompts', version = ''): [string, number][] {
  const all: Record<string, number> = {}
  for (const d of days)
    for (const [v, of] of Object.entries(d[field] ?? {})) if (!version || v === version) for (const [k, n] of Object.entries(of)) all[k] = (all[k] ?? 0) + n
  return Object.entries(all).sort((a, b) => b[1] - a[1])
}

/** The settings people changed, the most changed first, with the values they took; `told`: how many players that is out of, each once a day. */
export function settings(days: Day[], version = '') {
  let told = 0
  const all: Record<string, Record<string, number>> = {}
  for (const d of days) {
    for (const [v, n] of Object.entries(d.settingsTold ?? {})) if (!version || v === version) told += n
    for (const [v, of] of Object.entries(d.settings ?? {}))
      if (!version || v === version)
        for (const [key, values] of Object.entries(of)) for (const [value, n] of Object.entries(values)) (all[key] ??= {})[value] = (all[key][value] ?? 0) + n
  }
  const list = Object.entries(all).map(([key, values]) => ({ key, changed: Object.values(values).reduce((a, b) => a + b, 0), values: Object.entries(values).sort((a, b) => b[1] - a[1]) }))
  return { told, list: list.sort((a, b) => b.changed - a.changed) }
}

/** How each question the page asks was answered, the most answered question and answer first. */
export function answers(days: Day[], version = '') {
  const all: Record<string, [string, number][]> = {}
  for (const [key, n] of counts(days, 'prompts', version)) (all[key.split('.')[0]] ??= []).push([key.split('.')[1], n])
  return Object.entries(all)
    .map(([prompt, given]) => ({ prompt, given, total: given.reduce((sum, [, n]) => sum + n, 0) }))
    .sort((a, b) => b.total - a.total)
}

/** One point an hour from the first day to now. The server counts in UTC, the page shows the reader's own time. */
export function hourly(days: Day[], field: Peak, now = Date.now()): Point[] {
  const begun = releases(days)
  return days.flatMap((d) =>
    Array.from({ length: 24 }, (_, h) => ({ release: h ? undefined : begun[d.day], at: new Date(Date.parse(d.day) + h * 36e5), value: d[`${field}ByHour`]?.[h] ?? 0 })).filter((p) => p.at.getTime() <= now),
  )
}

/** How a game ended; "unknown" are the games from before the server counted that, out of the match results. */
export type Ending = 'completed' | 'cutShort' | 'unknown'
/** Games by day and type. */
export type FormatDays = Record<string, Record<string, Partial<Record<Ending, number>>>>
/** as many as there are colors, see --series in analytics.css */
const MOST_TYPES = 7

export const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10)
/** Every day from the first to the last. */
export const calendar = (first: string, last: string): string[] => Array.from({ length: Math.max(0, (Date.parse(last) - Date.parse(first)) / 864e5 + 1) }, (_, i) => addDays(first, i))

/**
 * The game types of these days, the most played first and the rare ones as "Other", with the games of each day that ended
 * in one of these ways. The order counts all games, so a type keeps its color when some are left out.
 */
export function gameTypes(days: string[], games: FormatDays, endings: Ending[]) {
  const count = (day: string, type: string, of: Ending[]) => of.reduce((n, e) => n + (games[day]?.[type]?.[e] ?? 0), 0)
  const all: Record<string, number> = {}
  for (const day of days) for (const type of Object.keys(games[day] ?? {})) all[type] = (all[type] ?? 0) + count(day, type, ['completed', 'cutShort', 'unknown'])
  const types = Object.keys(all).sort((a, b) => all[b] - all[a] || a.localeCompare(b))
  const named = types.slice(0, MOST_TYPES)
  const rest = types.slice(MOST_TYPES)
  const parts = days.map((day) => [...named.map((t) => count(day, t, endings)), ...(rest.length ? [rest.reduce((n, t) => n + count(day, t, endings), 0)] : [])])
  return { series: rest.length ? [...named, 'Other'] : named, parts }
}

/** The top of an axis: a round number, never under 4, so that half of it is a whole number too. */
export function axisTop(most: number): number {
  for (let ten = 1; ; ten *= 10) for (const step of [1, 2, 4, 6, 8]) if (step * ten >= Math.max(4, most)) return step * ten
}
