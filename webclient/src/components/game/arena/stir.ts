/**
 * What the game does to its room: a big hit makes the fires flare, a spell makes an arc strike, a player who is out
 * dims the candles, and a commander colors everything for a while. Read by the room (live.ts) and the 3D lamp.
 */
interface Stir { flare: number; zap: number; wash: [number, number, number] }

const FLARE_MS = 1400
const ZAP_MS = 420
let flare = { at: -1e9, k: 0 }
let zapped = -1e9
let wash = { from: 0, ms: 1, color: [0, 0, 0] as [number, number, number] }

/** beats after which the fires flare, and how much */
const HOT: [RegExp, number][] = [[/^(wipe|final blow|ultimate|out) ?/, 1], [/^slam/, 0.7], [/^commander damage/, 0.7], [/^storm /, 0.8], [/^hit (?!light)/, 0.4], [/^death/, 0.3]]
const SPELL = /^(cast|cascade|copy|storm) ?/

/** a beat of the effects plays (fx/runner.ts) */
export function stirred(beat: string, at: number) {
  const k = HOT.find(([name]) => name.test(beat))?.[1] ?? 0
  // the strongest of those that come together
  if (k && (k >= flare.k || at > flare.at + FLARE_MS / 2)) flare = { at, k }
  if (SPELL.test(beat)) zapped = at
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
    wash: wash.color.map((c) => c * w) as [number, number, number],
  }
}
