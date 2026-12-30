/*
 * The skeleton of a four-legged animal and the way it walks. Lengths are a real cat's, in meters: x ahead, y up, z to its right.
 */
export type V = [number, number, number]
/** the joints, in the order the shader has them */
export const NAMES = [
  'hip', 'back', 'chest', 'neck', 'head', 'muzzle', 'earL', 'tipL', 'earR', 'tipR', 'tail0', 'tail1', 'tail2', 'tail3', 'tail4',
  'shoulderL', 'elbowL', 'wristL', 'pawL', 'shoulderR', 'elbowR', 'wristR', 'pawR', 'thighL', 'kneeL', 'hockL', 'toeL', 'thighR', 'kneeR', 'hockR', 'toeR',
] as const
export type Joint = (typeof NAMES)[number]
export type Body = Record<Joint, V>
export const JOINTS = NAMES.length
export const jointNo = (n: Joint) => NAMES.indexOf(n)
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => ((u) => u * u * (3 - 2 * u))(Math.max(0, Math.min(1, k)))
export const mixV = (a: V, b: V, k: number): V => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]

/** The knee or elbow between `a` and `b` for bones of length `l` and `m`; it points ahead or back. */
export function bend(a: V, b: V, l: number, m: number, ahead: 1 | -1): V {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
  const far = Math.min(Math.hypot(...d), (l + m) * 0.999)
  const along = (l * l - m * m + far * far) / (2 * far)
  const out = Math.sqrt(Math.max(0, l * l - along * along))
  const [ux, uy] = [d[0] / far, d[1] / far]
  const k = Math.hypot(ux, uy) || 1
  return [a[0] + ux * along - (uy / k) * out * ahead, a[1] + uy * along + (ux / k) * out * ahead, a[2] + (d[2] / far) * along]
}

/** The head with its face and ears; `yaw` to its right, `pitch` up, `twitch` of the left ear. */
export function face(at: V, yaw: number, pitch: number, twitch = 0): Pick<Body, 'head' | 'muzzle' | 'earL' | 'tipL' | 'earR' | 'tipR'> {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
  const put = (f: number, u: number, s: number): V => [at[0] + cy * (f * cp - u * sp) - sy * s, at[1] + f * sp + u * cp, at[2] + sy * (f * cp - u * sp) + cy * s]
  return { head: at, muzzle: put(0.036, -0.013, 0), earL: put(-0.004, 0.03, -0.028), tipL: put(-0.008 - 0.022 * twitch, 0.081 - 0.012 * twitch, -0.041 - 0.012 * twitch), earR: put(-0.004, 0.03, 0.028), tipR: put(-0.008, 0.081, 0.041) }
}
export interface Look { yaw: number; pitch: number; twitch: number }

/** A closed way through the points (x, z and, off the floor, y), rounded, in even steps. */
export type Spot = [number, number] | [number, number, number]
export function wayOf(round: Spot[], steps = 800) {
  const points = round.map(([x, z, y = 0]): V => [x, z, y])
  const flat = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1])
  /** the same line in even steps, and how long it is */
  const spread = (line: V[]): [V[], number] => {
    const n = line.length
    const far = [0]
    for (let i = 1; i <= n; i++) far.push(far[i - 1] + flat(line[i % n], line[i - 1]))
    const out: V[] = []
    for (let s = 0, i = 0; s < steps; s++) {
      const want = (s / steps) * far[n]
      while (far[i + 1] < want) i++
      out.push(mixV(line[i], line[(i + 1) % n], (want - far[i]) / (far[i + 1] - far[i] || 1)))
    }
    return [out, far[n]]
  }
  let [even, long] = spread(points)
  // corners are rounded until an animal can go round them: each place moves to the middle of what lies around it
  const wide = Math.max(1, Math.round((0.17 / long) * steps))
  for (let pass = 0; pass < 3; pass++) {
    const line = even
    even = line.map((_, i) => [0, 1, 2].map((c) => { let sum = 0; for (let o = -wide; o <= wide; o++) sum += line[(i + o + steps) % steps][c]; return sum / (2 * wide + 1) }) as V)
  }
  ;[even, long] = spread(even)
  const at = (s: number): V => {
    const f = ((((s / long) % 1) + 1) % 1) * steps
    const [i, k] = [Math.floor(f) % steps, f % 1]
    const [x, z, y] = mixV(even[i], even[(i + 1) % steps], k)
    return [x, y, z]
  }
  /** how far along the point is, the first of those as near */
  const nearest = ([x, z]: [number, number]) => (even.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(even[b][0] - x, even[b][1] - z) - 1e-6 ? i : b), 0) / steps) * long
  return { long, at, nearest }
}
export type Way = ReturnType<typeof wayOf>
