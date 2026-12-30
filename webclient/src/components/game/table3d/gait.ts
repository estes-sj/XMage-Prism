import { bend, type Body, ease, face, type Look, mix, mixV, type V, type Way } from './bones'

/*
 * How a four-legged animal gets about. A foot that carries stays where it is in the room; the next one is set down where the body
 * will be by then, so its steps grow with its speed and shorten before a stop. Hips and shoulders turn against each other, the
 * body leans into a bend and with a start or a stop, and follows the ground. A leap is aimed, thrown and caught like a real one.
 * Lengths and speeds are the animal's own, see bones.ts.
 */
export const PACE = 0.289
export interface Build { front: [number, number]; hind: [number, number]; sprawls?: boolean }
export const UPRIGHT: Build = { front: [0.15, 0.036], hind: [-0.17, 0.04] }
/** a leap from one place of the way to a later one, and how high each lies */
export interface Leap { from: number; to: number; low: number; high: number }
type Foot = { x: number; z: number; hind: boolean; walk: number; trot: number; at: V; was: V; swings: boolean; since: number; up: number }

const FALL = 9.8
const [AIM, PUSH, SETTLE] = [0.75, 0.13, 0.2]
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

/** The course of a leap from height `a` to `b`: how long it flies, how fast it leaves the ground, and where it is at `t` after the throw. */
export function flight(a: number, b: number, far: number) {
  const top = Math.max(a, b) + 0.1 + 0.08 * far
  // the legs lift it a little while they push, the throw does the rest
  const up = Math.sqrt(((FALL * PUSH) / 2) ** 2 + 2 * FALL * (top - a)) - (FALL * PUSH) / 2
  const from = a + (up * PUSH) / 2
  const time = up / FALL + Math.sqrt((2 * (top - b)) / FALL)
  const down = FALL * time - up
  const speed = far / (PUSH / 2 + time + SETTLE / 2)
  return {
    time, up, down, speed,
    /** how far along and how high, `t` seconds after the push begins */
    at(t: number): [number, number] {
      if (t <= 0) return [0, a]
      if (t < PUSH) return [(speed * t * t) / (2 * PUSH), a + (up * t * t) / (2 * PUSH)]
      const f = t - PUSH
      if (f < time) return [speed * (PUSH / 2 + f), from + up * f - (FALL / 2) * f * f]
      // caught: the legs give way under it, and lift it again
      const l = f - time
      const s = Math.min(l, SETTLE)
      return [speed * (PUSH / 2 + time + s - (s * s) / (2 * SETTLE)), b - Math.min(0.085, down * l * Math.exp(-l * 13))]
    },
  }
}

export function makeGait(way: Way, build: Build, leaps: Leap[]) {
  let [s, v, push, phase, turn, clock] = [0, 0, 0, 0, 0, 0]
  let air: { leap: Leap; t: number; course: ReturnType<typeof flight> } | null = null
  const [f, h] = [build.front, build.hind]
  // hind left, front left, hind right, front right
  const feet: Foot[] = ([[h, -1, 0, 0], [f, -1, 0.75, 0.5], [h, 1, 0.5, 0.5], [f, 1, 0.25, 0]] as const).map(([[x, z], side, walk, trot], i) => ({ x, z: z * side, hind: i % 2 === 0, walk, trot, at: [0, 0, 0], was: [0, 0, 0], swings: false, since: 0, up: 0 }))
  const wrap = (d: number) => ((d % way.long) + way.long) % way.long
  /** how high the ground lies at a place of the way */
  const level = (at: number) => {
    if (!leaps.length) return way.at(at)[1]
    const last = leaps.reduce((a, b) => (wrap(at - (b.from + b.to) / 2) < wrap(at - (a.from + a.to) / 2) ? b : a))
    return last.high
  }
  const beside = (at: number, z: number): V => {
    const [a, b, c] = [way.at(at - 0.04), way.at(at), way.at(at + 0.04)]
    const m = Math.hypot(c[0] - a[0], c[2] - a[2]) || 1
    return [b[0] - ((c[2] - a[2]) / m) * z, level(at), b[2] + ((c[0] - a[0]) / m) * z]
  }
  const frame = () => {
    const [flown, high] = air ? air.course.at(air.t - AIM) : [0, level(s)]
    const at = s + flown
    const [a, b, c] = [way.at(at - 0.12), way.at(at), way.at(at + 0.12)]
    const m = Math.hypot(c[0] - a[0], c[2] - a[2]) || 1
    return { at, foot: [b[0], high, b[2]] as V, ahead: [(c[0] - a[0]) / m, (c[2] - a[2]) / m] as [number, number] }
  }
  type Frame = ReturnType<typeof frame>
  const inside = ({ foot, ahead: [x, z] }: Frame, p: V): V => {
    const [dx, dz] = [p[0] - foot[0], p[2] - foot[2]]
    return [dx * x + dz * z, p[1] - foot[1], dz * x - dx * z]
  }
  const outside = ({ foot, ahead: [x, z] }: Frame, p: V): V => [foot[0] + x * p[0] - z * p[2], foot[1] + p[1], foot[2] + z * p[0] + x * p[2]]
  const run = () => clamp((v - 0.4) / 0.8, 0, 1)
  const stands = () => mix(0.66, 0.46, run())
  const stride = () => clamp(0.266 * Math.sqrt(v / PACE), 0.12, 0.62)

  /** all four on the ground under it */
  const plant = () => {
    for (const p of feet) Object.assign(p, { at: beside(s + p.x, p.z), swings: false, up: 0 })
    rise()
  }
  /** it sets off from where its feet are */
  const rise = () => {
    for (const p of feet) p.since = 1
    v = push = phase = 0
  }
  /** it stands where it belongs under the body */
  const placed = (p: Foot) => { const b = beside(s + p.x, p.z); return !p.swings && Math.hypot(p.at[0] - b[0], p.at[2] - b[2]) < 0.03 }
  const settled = () => feet.every(placed)

  /** One moment on: it wants to go this fast, and no further than `left` ahead. */
  const step = (dt: number, wants: number, left: number) => {
    clock += dt
    const was = v
    const goal = left > 1e-4 ? Math.min(wants, 0.05 + left * 2.4) : 0
    v += clamp(goal - v, -2.6 * dt, 1.3 * dt * (1 + wants))
    if (left <= 1e-4) v = 0
    const go = Math.min(v * dt, left)
    s += go
    push += ((v - was) / dt - push) * (1 - Math.exp(-dt * 9))
    const [a, b] = [beside(s, 0), beside(s + 0.12, 0)]
    const c = beside(s + 0.24, 0)
    const [h1, h2] = [Math.atan2(b[2] - a[2], b[0] - a[0]), Math.atan2(c[2] - b[2], c[0] - b[0])]
    turn += (Math.atan2(Math.sin(h2 - h1), Math.cos(h2 - h1)) / 0.12 - turn) * (1 - Math.exp(-dt * 6))
    const still = go < 1e-6
    // it stopped in the middle of a step: that one is finished, and a foot left behind comes up
    const beat = still ? (settled() ? 0 : dt * 1.25) : go / stride()
    phase += beat
    const [on, k0] = [stands(), run()]
    for (const p of feet) {
      const at = (((phase + mix(p.walk, p.trot, k0)) % 1) + 1) % 1
      if (!p.swings) {
        p.since += beat
        // it has carried for a while, and it is its turn
        if (at < on || p.since < 0.2 || (still && placed(p))) continue
        Object.assign(p, { swings: true, was: p.at, since: 0 })
      }
      p.since += beat / (1 - on)
      const q = Math.min(1, p.since)
      const target = beside(s + p.x + Math.min(left - go, stride() * ((1 - q) * (1 - on) + on / 2)), p.z)
      if (q === 1) {
        Object.assign(p, { swings: false, up: 0, at: target, since: 0 })
        continue
      }
      p.up = Math.sin(Math.PI * q ** 0.85)
      p.at = mixV(p.was, target, ease(q))
      p.at[1] += (build.sprawls ? 0.022 : 0.034 + 0.02 * k0) * p.up
    }
  }

  const leapNow = (leap: Leap) => {
    air = { leap, t: 0, course: flight(leap.low, leap.high, wrap(leap.to - leap.from)) }
    for (const p of feet) Object.assign(p, { was: p.at, swings: false, up: 0 })
  }
  /** One moment on in a leap; true when it stands again. */
  const fly = (dt: number): boolean => {
    if (!air) return true
    clock += dt
    air.t += dt
    const { t, course, leap } = air
    const [thrown, lands] = [AIM + PUSH, AIM + PUSH + course.time]
    const here = frame()
    for (const p of feet) {
      const [off, down] = p.hind ? [thrown, lands + 0.1] : [thrown - 0.09, lands - 0.01]
      const k = clamp((t - off) / (down - off), 0, 1)
      if (k <= 0) continue
      const end = beside(leap.to + p.x, p.z)
      // reaching ahead with the front paws; the hind legs trail, then are drawn up under it
      const free = outside(here, p.hind ? [mix(-0.3, -0.09, ease(k * 1.3)), mix(0.03, 0.1, ease(k * 1.3)), p.z] : [mix(0.2, 0.26, k), mix(0.12, 0.06, k), p.z])
      p.at = mixV(mixV(p.was, free, ease(k * 3.2)), end, ease((k - 0.5) / 0.5))
      p.up = Math.sin(Math.PI * k)
    }
    if (t < lands + 0.55) return false
    s = leap.to
    air = null
    plant()
    return true
  }

  /** its body as it is now, around the ground under it */
  const body = (look: Look, pushUp = 0): Body => {
    const here = frame()
    const amp = Math.sqrt(clamp(v / PACE, 0, 1.4))
    const beat = phase * 2 * Math.PI
    const bob = 0.004 * Math.sin(beat * 2) * amp
    const twist = (build.sprawls ? 0.34 : 0.13) * Math.cos(beat) * amp
    const roll = 0.16 * Math.sin(beat) * amp
    const lean = clamp(turn * v * v * 0.055, -0.16, 0.16)
    // speeding up it sinks on its hind legs, slowing down on its front ones
    let tilt = clamp(push * 0.05, -0.1, 0.13)
    const near = (hind: boolean) => feet.filter((p) => p.hind === hind).reduce((a, p) => a + p.at[1] - 0.03 * p.up, 0) / 2
    const ground = air ? 0 : clamp((near(false) - near(true)) / (build.front[0] - build.hind[0]), -0.7, 0.7)
    let [low, wiggle, eager] = [0, 0, 0]
    if (air) {
      const t = air.t
      const k = t - AIM - PUSH
      const climb = Math.sign(air.leap.high - air.leap.low)
      low = 0.075 * ease(t / 0.45) * (1 - ease((t - AIM) / PUSH))
      wiggle = t > 0.4 && t < AIM ? 0.011 * Math.sin((t - 0.4) * 34) * Math.sin((Math.PI * (t - 0.4)) / (AIM - 0.4)) : 0
      eager = ease(t / 0.3) * (1 - ease(k / 0.2)) * 0.5 * climb
      const rise = clamp((air.course.up - FALL * k) / Math.max(0.6, air.course.speed), -1, 1.3)
      const after = k - air.course.time
      tilt = 0.12 * climb * ease(t / 0.4) * (1 - ease((t - AIM) / PUSH)) + (k > -PUSH && after < 0 ? 0.5 * rise * ease((k + PUSH) / PUSH) * ease(-after / 0.08 + 0.2) : 0) - (after > -0.08 ? 0.3 * Math.exp(-Math.max(0, after) * 9) * ease((after + 0.08) / 0.1) : 0)
    }
    /** a point of the trunk: how far ahead, how high, how far to the side; the front goes first and the rest follows it */
    const trunk = (x: number, y: number, side = 0, steady = 1): V => {
      const c = inside(here, way.at(here.at + x))
      const d = inside(here, way.at(here.at + x + 0.05))
      const m = Math.hypot(d[0] - c[0], d[2] - c[2]) || 1
      const yaw = -twist * (x / 0.15) + Math.atan2((d[2] - c[2]) / m, (d[0] - c[0]) / m)
      const lead = air ? air.course.at(air.t - AIM + x * 0.16)[1] - here.foot[1] : 0
      const wave = build.sprawls ? 0.02 * amp * Math.sin(beat - x * 9) : (wiggle * -x) / 0.17 + 0.006 * amp * Math.sin(beat) * (-x / 0.17)
      const hang = low * (x < 0 ? 1 : 0.72)
      return [c[0] - Math.sin(yaw) * side - y * tilt * 0.6, y + (bob * steady - hang) + x * (tilt + ground) + side * roll * (x < 0 ? 1 : -1) * steady + lead, c[2] + Math.cos(yaw) * side + lean * y + wave]
    }
    const local = feet.map((p) => inside(here, p.at))
    const gaze: Look = { yaw: clamp(look.yaw * (1 - 0.4 * run()) + turn * 0.16, -1.2, 1.2), pitch: look.pitch - tilt * 0.4 + eager, twitch: look.twitch }
    if (build.sprawls) {
      const rise = 0.004 * Math.sin(clock * 2.6) + pushUp * 0.04 * Math.max(0, Math.sin(clock * 5.2))
      const spine = (x: number, y: number): V => { const p = trunk(x, y); return [p[0], p[1], p[2] + 0.012 * Math.sin(clock * 0.8 - x * 6) * Math.max(0, -x - 0.12) * 5] }
      const leg = (p: Foot, a: V, x: number): [V, V, V, V] => {
        const up = x > 0 ? rise : rise * 0.3
        const side = Math.sign(p.z)
        const root = trunk(x, 0.05 + up, 0.028 * side)
        return [root, [mix(root[0], a[0], 0.45) - 0.02, 0.066 + up * 0.7 + a[1], root[2] + 0.056 * side], [a[0] - 0.026, 0.03 + a[1], a[2] - 0.016 * side], [a[0], 0.01 + a[1], a[2]]]
      }
      const [hl, fl, hr, fr] = feet.map((p, i) => leg(p, local[i], p.hind ? -0.12 : 0.1))
      return {
        hip: spine(-0.12, 0.046), back: spine(0, 0.05 + rise * 0.6), chest: spine(0.1, 0.052 + rise), neck: spine(0.155, 0.062 + rise),
        ...face(trunk(0.205, 0.074 + rise * 1.2), gaze.yaw * 0.7, look.pitch * 0.5 + 0.1),
        tail0: spine(-0.18, 0.038), tail1: spine(-0.28, 0.024), tail2: spine(-0.38, 0.016), tail3: spine(-0.47, 0.012), tail4: spine(-0.56, 0.01),
        ...limbs(hl, fl, hr, fr),
      }
    }
    const front = (p: Foot, a: V): [V, V, V, V] => {
      const side = Math.sign(p.z)
      // the shoulder glides down as its leg carries
      const shoulder = trunk(0.125, 0.215 + 0.01 * (p.up - 0.4) * amp, 0.04 * side)
      const wrist: V = [a[0] - 0.014 - 0.032 * p.up, a[1] + 0.06, a[2]]
      return [shoulder, bend(shoulder, wrist, 0.092, 0.094, -1), wrist, [a[0] + 0.012 - 0.028 * p.up, a[1] + 0.014 - 0.007 * p.up, a[2]]]
    }
    const hind = (p: Foot, a: V): [V, V, V, V] => {
      const thigh = trunk(-0.17, 0.215, 0.042 * Math.sign(p.z))
      // the heel leaves the ground before the toes do
      const hock: V = [a[0] - 0.055 - 0.014 * p.up, a[1] + 0.084 + 0.016 * p.up, a[2]]
      return [thigh, bend(thigh, hock, 0.105, 0.105, 1), hock, [a[0] + 0.012 - 0.012 * p.up, a[1] + 0.014 - 0.005 * p.up, a[2]]]
    }
    const [hl, fl, hr, fr] = feet.map((p, i) => (p.hind ? hind(p, local[i]) : front(p, local[i])))
    const wave = (i: number) => 0.012 * i * Math.sin(clock * 1.7 - i * 0.7)
    const tail = (x: number, y: number, i: number): V => { const p = trunk(-0.17, 0.238); return [p[0] + x + 0.17, p[1] + y - 0.238 - (x + 0.17) * tilt * 1.5, p[2] + wave(i)] }
    return {
      hip: trunk(-0.17, 0.238), back: trunk(-0.02, 0.24 - bob * 2 + 0.05 * low * 3), chest: trunk(0.125, 0.232), neck: trunk(0.2, 0.28, 0, 0.5),
      // the head keeps level while the shoulders work
      ...face(trunk(0.265, 0.315, 0, 0.15), gaze.yaw, gaze.pitch, gaze.twitch),
      tail0: tail(-0.225, 0.25, 0), tail1: tail(-0.3, 0.225, 1), tail2: tail(-0.375, 0.225, 2), tail3: tail(-0.44, 0.265, 3), tail4: tail(-0.475, 0.325, 4),
      ...limbs(hl, fl, hr, fr),
    }
  }
  return { step, rise, settled, body, frame, inside, outside, leapNow, fly, wrap, flies: () => !!air, along: () => s, put: (to: number) => { s = to; plant() }, speed: () => v, /** where its feet are in the room, and which carry */ feet: () => feet.map((p) => ({ at: p.at, carries: !p.swings && !air })) }
}
const limbs = (hl: V[], fl: V[], hr: V[], fr: V[]) => ({
  shoulderL: fl[0], elbowL: fl[1], wristL: fl[2], pawL: fl[3], shoulderR: fr[0], elbowR: fr[1], wristR: fr[2], pawR: fr[3],
  thighL: hl[0], kneeL: hl[1], hockL: hl[2], toeL: hl[3], thighR: hr[0], kneeR: hr[1], hockR: hr[2], toeR: hr[3],
})
