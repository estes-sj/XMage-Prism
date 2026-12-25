/**
 * What the high-detail table does while a big effect plays over it: the lamp steps back, a colored light and a ring go
 * out from the middle, and the camera leans in or is shaken. The effect itself is still drawn on the canvas above.
 */
export interface Moment {
  color: string
  /** how far the camera is thrown about, in table units */
  shake: number
  /** how far it moves in, as a part of its distance */
  push: number
  /** seconds */
  dur: number
}

const FIRE = '#ff6a2a'
const BIG: [RegExp, Moment][] = [
  [/^wipe .*ice/, { color: '#7fc8ff', shake: 0.22, push: 0, dur: 2.2 }],
  [/^wipe .*light/, { color: '#ffe9a8', shake: 0.18, push: 0, dur: 2.2 }],
  [/^wipe .*void/, { color: '#a566ff', shake: 0.24, push: 0.05, dur: 2.2 }],
  [/^wipe /, { color: FIRE, shake: 0.3, push: 0, dur: 2.2 }],
  [/^ultimate/, { color: '#ffc94a', shake: 0.16, push: 0.1, dur: 2.6 }],
  [/^storm /, { color: '#8f9dff', shake: 0.14, push: 0.05, dur: 2.2 }],
  [/^control/, { color: '#c06bff', shake: 0, push: 0.07, dur: 1.8 }],
  [/^extra turn/, { color: '#7fe0ff', shake: 0, push: 0.07, dur: 2 }],
  [/^out /, { color: '#ff4a4a', shake: 0.2, push: 0.05, dur: 2.4 }],
  [/^final blow/, { color: FIRE, shake: 0.35, push: 0.1, dur: 1.8 }],
  [/^slam/, { color: '#ffd9a0', shake: 0.16, push: 0, dur: 0.8 }],
  [/^daynight night/, { color: '#5a78ff', shake: 0, push: 0, dur: 2.6 }],
  [/^daynight/, { color: '#ffdf8a', shake: 0, push: 0, dur: 2.6 }],
]
export const momentOf = (beat: string): Moment | null => BIG.find(([name]) => name.test(beat))?.[1] ?? null

/** how strong a moment is `u` of the way through: it comes fast and leaves slowly, and is nothing at both ends */
export const swell = (u: number) => (u <= 0 || u >= 1 ? 0 : Math.min(1, u / 0.12) * (1 - Math.max(0, (u - 0.25) / 0.75)) ** 1.5)

let now: { moment: Moment; start: number; ms: number } | null = null
/** starts one, unless a stronger one is still under way */
export function startMoment(moment: Moment, start: number, k = 1) {
  if (now && start < now.start + now.ms * 0.6 && now.moment.shake + now.moment.push > moment.shake + moment.push) return
  now = { moment, start, ms: moment.dur * 1000 * k }
}
/** the one under way, and how far along it is; it may still wait to begin */
export function momentNow(t = performance.now()): { moment: Moment; u: number } | null {
  if (now && t > now.start + now.ms) now = null
  return now && { moment: now.moment, u: Math.max(0, (t - now.start) / now.ms) }
}
