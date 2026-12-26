/**
 * What the game does to its room: a big hit makes the fires flare, a spell makes an arc strike, a player who is out
 * dims the candles, life gained warms the light, and a commander colors everything for a while. A great hit also wakes what sleeps in a room, and a death
 * calls something out of a grave. Read by the room (live.ts) and the 3D lamp.
 */
interface Stir { flare: number; zap: number; wash: [number, number, number]; /** how far awake, seconds since the last death, deaths so far */ omen: [number, number, number]; /** how fresh the last spell of each color is: white, blue, black, red, green */ spell: number[] }

const FLARE_MS = 1400
const ZAP_MS = 420
let flare = { at: -1e9, k: 0 }
let zapped = -1e9
let woken = { from: -1e9, till: -1e9 }
let death = { at: -1e9, count: 0 }
const WAKE_MS = 6500
const cast = [-1e9, -1e9, -1e9, -1e9, -1e9]
const SPELL_MS = 2600
let wash = { from: 0, ms: 1, color: [0, 0, 0] as [number, number, number] }

/** beats after which the fires flare, and how much */
const HOT: [RegExp, number][] = [[/^(wipe|final blow|ultimate|out) ?/, 1], [/^slam/, 0.7], [/^commander damage/, 0.7], [/^storm /, 0.8], [/^hit (?!light)/, 0.4], [/^death/, 0.3]]
/** beats that tint the whole room for a moment, never over a commander's color */
const TINT: [RegExp, [number, number, number], number][] = [[/^life up/, [0.4, 0.31, 0.13], 1900], [/^extra turn/, [0.16, 0.3, 0.5], 2600], [/^daynight night/, [0.1, 0.17, 0.45], 3000], [/^daynight day/, [0.5, 0.4, 0.2], 3000]]
const SPELL = /^(cast|cascade|copy|storm) ?/

const wakers = new Set<() => void>()
/** tells `tell` whenever a great hit wakes the room; returns how to stop it */
export function onWake(tell: () => void) {
  wakers.add(tell)
  return () => void wakers.delete(tell)
}

/** a beat of the effects plays (fx/runner.ts) */
export function stirred(beat: string, at: number) {
  const k = HOT.find(([name]) => name.test(beat))?.[1] ?? 0
  // the strongest of those that come together
  if (k && (k >= flare.k || at > flare.at + FLARE_MS / 2)) flare = { at, k }
  if (SPELL.test(beat)) zapped = at
  const tint = TINT.find(([name]) => name.test(beat))
  if (tint && at > wash.from + wash.ms) washed(tint[1], at, tint[2])
  for (const c of /^cast ([WUBRG]+)/.exec(beat)?.[1] ?? '') cast['WUBRG'.indexOf(c)] = at
  // a second hit keeps it awake instead of waking it again
  if (k >= 0.7) {
    if (at >= woken.till) for (const tell of wakers) tell()
    woken = { from: at < woken.till ? woken.from : at, till: at + WAKE_MS }
  }
  // those that die together call one hand
  if (/^death/.test(beat) && at > death.at + 1500) death = { at, count: death.count + 1 }
}

/** colors the room, for `ms` from `from` */
export function washed(color: [number, number, number], from: number, ms: number) {
  wash = { from, ms, color }
}

const fade = (u: number) => (u <= 0 || u >= 1 ? 0 : Math.min(1, u / 0.1) * (1 - u) ** 1.3 * 1.25)

export function stirNow(t = performance.now()): Stir {
  const w = Math.max(0, Math.min(1, Math.min(t - wash.from, wash.from + wash.ms - t) / 700))
  return {
    flare: Math.min(1, fade((t - flare.at) / FLARE_MS)) * flare.k,
    zap: t >= zapped && t < zapped + ZAP_MS ? 1 - (t - zapped) / ZAP_MS : 0,
    omen: [Math.max(0, Math.min(1, (t - woken.from) / 500, (woken.till - t) / 1800)), Math.max(-1, Math.min(99, (t - death.at) / 1000)), death.count],
    spell: cast.map((at) => Math.min(1, fade((t - at) / SPELL_MS))),
    wash: wash.color.map((c) => c * w) as [number, number, number],
  }
}
