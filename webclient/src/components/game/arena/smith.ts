/** Arms that move in the rooms. The smith of the lava forge: five blows, then he looks at his work. All of it follows from the clock. */
const BEAT = 2.3
const BLOWS = 5
const PAUSE = 4.5
/** when in a beat the hammer starts to fall, and when it lands */
const DROPS = 0.56
const LANDS = 0.65
/** how far it falls from where it is modeled (design/arenas/smith.py), in radians, and how far he swings it back above that */
export const FALL = -1.4
export const BACK = 0.6

const ease = (u: number) => u * u * (3 - 2 * u)

/** Where the arm is, in radians from where it is modeled, and how hot the blow still glows (0 to 1). */
export function smithNow(seconds: number): [number, number] {
  const s = seconds % (BEAT * BLOWS + PAUSE)
  const beat = Math.floor(s / BEAT)
  // between two rounds the hammer rests on the anvil
  if (beat >= BLOWS) return [FALL, Math.exp(-(s - (BLOWS - 1 + LANDS) * BEAT) * 3)]
  const u = (s % BEAT) / BEAT
  const since = u >= LANDS ? (u - LANDS) * BEAT : beat || seconds > BEAT ? (u + 1 - LANDS) * BEAT + (beat ? 0 : PAUSE) : 9
  const heat = Math.exp(-since * 4)
  const top = BACK - 0.12
  // a heavy lift, a breath at the top while it still goes back, and then all his weight
  if (u < 0.42) return [FALL + (top - FALL) * ease(u / 0.42), heat]
  if (u < DROPS) return [top + 0.12 * ease((u - 0.42) / (DROPS - 0.42)), heat]
  if (u < LANDS) return [BACK + (FALL - BACK) * ((u - DROPS) / (LANDS - DROPS)) ** 2, heat]
  // it springs back a little and settles
  const v = (u - LANDS) / (1 - LANDS)
  return [FALL + 0.13 * Math.abs(Math.sin(v * Math.PI * 2)) * (1 - v) ** 3, heat]
}

/** how far he leans away from the anvil, in radians: not at all when the hammer lands */
export const leanNow = (arm: number) => 0.24 * ease(Math.max(0, Math.min(1, (arm - FALL) / (BACK - FALL))))

/** how far a guest's arm is lowered from where it is modeled (design/arenas/guest.py), in radians */
export const LOW = -0.95

/** The tavern's guest: his mug rests on the table, he takes a sip now and then, and raises it when something great happens. */
export function toastNow(seconds: number, great: number): [number, number] {
  const s = seconds % 23
  const sip = s < 1.2 ? ease(s / 1.2) : s < 2.6 ? 1 : s < 3.8 ? 1 - ease((s - 2.6) / 1.2) : 0
  return [LOW * (1 - Math.max(0.8 * sip, ease(great))) + 0.07 * great * Math.sin(seconds * 5), 0]
}

/** how far the foundry's trip hammer falls from where it is modeled (design/arenas/foundry.py), in radians */
export const DROP = -0.42

/** one stroke, `s` seconds after it is let go: down at once, a small spring, and slowly up again (1 is down) */
const stroke = (s: number) => (s < 0.13 ? (s / 0.13) ** 2 : s < 0.4 ? 1 - 0.12 * Math.sin(((s - 0.13) / 0.27) * Math.PI) : s < 1 ? 1 - ease((s - 0.4) / 0.6) : 0)

/** The foundry's hammer: one stroke now and then, and stroke upon stroke when something great happens. */
export function hammerNow(seconds: number, great: number): [number, number] {
  const calm = seconds % 13
  const wild = seconds % 1.05
  const g = ease(great)
  const heat = (s: number) => (s < 0.13 ? 0 : Math.exp(-(s - 0.13) * 4))
  return [DROP * Math.max(stroke(calm), g * stroke(wild)), Math.max(heat(calm), g * heat(wild))]
}

/** where the arm of a room's `swing` mark is; its speed says whose arm it is */
export const armNow = (whose: number | undefined, seconds: number, great: number) => (whose === 2 ? toastNow(seconds, great) : whose === 3 ? hammerNow(seconds, great) : smithNow(seconds))
