/** The smith of the lava forge: five blows, then he looks at his work. All of it follows from the clock. */
const BEAT = 1.7
const BLOWS = 5
const PAUSE = 4.5
/** when in a beat the hammer lands */
const LANDS = 0.62
/** how far it falls from where it is modeled (design/arenas/smith.py), in radians */
export const FALL = -1.38

const ease = (u: number) => u * u * (3 - 2 * u)

/** Where the arm is, in radians from raised, and how hot the blow still glows (0 to 1). */
export function smithNow(seconds: number): [number, number] {
  const s = seconds % (BEAT * BLOWS + PAUSE)
  const beat = Math.floor(s / BEAT)
  // between two rounds the hammer rests on the anvil
  if (beat >= BLOWS) return [FALL, Math.exp(-(s - (BLOWS - 1 + LANDS) * BEAT) * 3)]
  const u = (s % BEAT) / BEAT
  const since = u >= LANDS ? (u - LANDS) * BEAT : beat || seconds > BEAT ? (u + 1 - LANDS) * BEAT + (beat ? 0 : PAUSE) : 9
  const heat = Math.exp(-since * 5)
  if (u < 0.42) return [FALL * (1 - ease(u / 0.42)), heat]
  if (u < 0.5) return [0.08 * Math.sin(((u - 0.42) / 0.08) * Math.PI), heat]
  if (u < LANDS) return [FALL * ((u - 0.5) / (LANDS - 0.5)) ** 2.2, heat]
  // it springs back a little and settles
  const v = (u - LANDS) / (1 - LANDS)
  return [FALL + 0.2 * Math.abs(Math.sin(v * Math.PI * 2)) * (1 - v) ** 2, heat]
}
