/** Arms that move in the rooms. The smith of the lava forge: five blows, then he looks at his work. All of it follows from the clock. */
const BEAT = 2.3
const BLOWS = 5
const PAUSE = 4.5
/** when in a beat the hammer lands (design/arenas/smith.py) */
const LANDS = 0.65

const ease = (u: number) => u * u * (3 - 2 * u)

/** How far through a blow the smith is (0: his hammer lies on the work), and how hot the last one still glows (0 to 1). */
export function smithNow(seconds: number): [number, number] {
  const s = seconds % (BEAT * BLOWS + PAUSE)
  const beat = Math.floor(s / BEAT)
  if (beat >= BLOWS) return [0, Math.exp(-(s - (BLOWS - 1 + LANDS) * BEAT) * 3)]
  const u = (s % BEAT) / BEAT
  const since = u >= LANDS ? (u - LANDS) * BEAT : beat || seconds > BEAT ? (u + 1 - LANDS) * BEAT + (beat ? 0 : PAUSE) : 9
  return [u, Math.exp(-since * 4)]
}

/** Which of his poses that is: a whole number is one of `times`, a part lies between two; after the last comes the first again. */
export function frameAt(times: number[], u: number) {
  let i = times.length - 1
  while (i > 0 && times[i] > u) i--
  return i + (u - times[i]) / ((times[i + 1] ?? 1) - times[i])
}

/** the pose itself: how far he leans, turns and sinks, and the angles of shoulder, elbow and wrist */
export function poseAt(times: number[], poses: number[][], u: number) {
  const f = frameAt(times, u)
  const [a, b] = [poses[Math.floor(f)], poses[Math.ceil(f) % poses.length]]
  return a.map((v, k) => v + (b[k] - v) * (f % 1))
}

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
