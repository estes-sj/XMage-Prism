/*
 * What a cat in a 3D room does: it walks its round, sits, looks about, washes, and curls up. Only joints come out of here;
 * cat.tsx draws one smooth body over them. Lengths are a real cat's, in meters: x ahead, y up, z to its right.
 */
type V = [number, number, number]
/** the joints, in the order the shader has them */
const NAMES = [
  'hip', 'back', 'chest', 'neck', 'head', 'muzzle', 'earL', 'tipL', 'earR', 'tipR', 'tail0', 'tail1', 'tail2', 'tail3', 'tail4',
  'shoulderL', 'elbowL', 'wristL', 'pawL', 'shoulderR', 'elbowR', 'wristR', 'pawR', 'thighL', 'kneeL', 'hockL', 'toeL', 'thighR', 'kneeR', 'hockR', 'toeR',
] as const
export type Joint = (typeof NAMES)[number]
export type Body = Record<Joint, V>
export const JOINTS = NAMES.length
export const jointNo = (n: Joint) => NAMES.indexOf(n)
/** how long it takes one foot to come round, how much of that it stands, and how far it reaches */
const STEP = { time: 0.92, stands: 0.64, reach: 0.17 }
/** how fast it walks, so that no foot slides */
export const PACE = STEP.reach / (STEP.time * STEP.stands)
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const ease = (k: number) => ((u) => u * u * (3 - 2 * u))(Math.max(0, Math.min(1, k)))
const mixV = (a: V, b: V, k: number): V => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]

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
function face(at: V, yaw: number, pitch: number, twitch = 0): Pick<Body, 'head' | 'muzzle' | 'earL' | 'tipL' | 'earR' | 'tipR'> {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
  const put = (f: number, u: number, s: number): V => [at[0] + cy * (f * cp - u * sp) - sy * s, at[1] + f * sp + u * cp, at[2] + sy * (f * cp - u * sp) + cy * s]
  return { head: at, muzzle: put(0.036, -0.013, 0), earL: put(-0.004, 0.03, -0.028), tipL: put(-0.008 - 0.022 * twitch, 0.081 - 0.012 * twitch, -0.041 - 0.012 * twitch), earR: put(-0.004, 0.03, 0.028), tipR: put(-0.008, 0.081, 0.041) }
}
export interface Look { yaw: number; pitch: number; twitch: number }

/** On its feet. `phase` counts steps, `stride` is 0 when it stands and 1 when it walks. */
export function walking(t: number, phase: number, stride: number, look: Look): Body {
  const bob = 0.004 * Math.sin(phase * 4 * Math.PI) * stride
  const sway = 0.008 * Math.sin(phase * 2 * Math.PI) * stride
  const foot = (x: number, z: number, at: number) => {
    const f = (((phase + at) % 1) + 1) % 1
    const [stand, reach] = [STEP.stands, STEP.reach * stride]
    if (f < stand) return { x: x + reach * (0.5 - f / stand), y: 0.014, z, up: 0 }
    const k = (f - stand) / (1 - stand)
    return { x: x + reach * (ease(k) - 0.5), y: 0.014 + 0.036 * Math.sin(Math.PI * k) * stride, z, up: Math.sin(Math.PI * k) * stride }
  }
  const front = (side: 1 | -1, at: number) => {
    const p = foot(0.15, 0.036 * side, at)
    const roll = 0.012 * Math.cos((phase + at) * 2 * Math.PI) * stride
    const shoulder: V = [0.125, 0.215 + bob + roll, 0.04 * side]
    const wrist: V = [p.x - 0.014 - 0.03 * p.up, p.y + 0.046, p.z]
    return [shoulder, bend(shoulder, wrist, 0.092, 0.094, -1), wrist, [p.x + 0.012 - 0.026 * p.up, p.y - 0.006 * p.up, p.z] as V]
  }
  const hind = (side: 1 | -1, at: number) => {
    const p = foot(-0.17, 0.04 * side, at)
    const thigh: V = [-0.17, 0.215 + bob, 0.042 * side]
    const hock: V = [p.x - 0.055 - 0.012 * p.up, p.y + 0.07 + 0.012 * p.up, p.z]
    return [thigh, bend(thigh, hock, 0.105, 0.105, 1), hock, [p.x + 0.012, p.y - 0.004 * p.up, p.z] as V]
  }
  // hind left, front left, hind right, front right
  const [hl, fl, hr, fr] = [hind(-1, 0), front(-1, 0.75), hind(1, 0.5), front(1, 0.25)]
  const wave = (i: number) => 0.016 * i * Math.sin(t * 1.7 - i * 0.7)
  return {
    hip: [-0.17, 0.238 + bob, sway], back: [-0.02, 0.24 - bob, -sway * 0.4], chest: [0.125, 0.232 + bob * 0.5, -sway * 0.6], neck: [0.2, 0.28, 0],
    ...face([0.265, 0.315 + bob * 0.4, 0], look.yaw, look.pitch, look.twitch),
    tail0: [-0.225, 0.25 + bob, sway], tail1: [-0.3, 0.225, wave(1)], tail2: [-0.375, 0.225, wave(2)], tail3: [-0.44, 0.265, wave(3)], tail4: [-0.475, 0.325, wave(4)],
    shoulderL: fl[0], elbowL: fl[1], wristL: fl[2], pawL: fl[3], shoulderR: fr[0], elbowR: fr[1], wristR: fr[2], pawR: fr[3],
    thighL: hl[0], kneeL: hl[1], hockL: hl[2], toeL: hl[3], thighR: hr[0], kneeR: hr[1], hockR: hr[2], toeR: hr[3],
  }
}

/** Upright on its haunches, the tail around its feet. `wash` 0 to 1: a paw goes to its mouth. */
export function sitting(t: number, look: Look, wash = 0): Body {
  const breath = 0.003 * Math.sin(t * 2.1)
  const lick = Math.sin(t * 7.5)
  const flick = 0.02 * Math.max(0, Math.sin(t * 0.9)) ** 6 * Math.sin(t * 6)
  const paw = mixV([0.095, 0.014, 0.034], [0.148, 0.285 + 0.012 * lick, 0.02], wash)
  const wrist = mixV([0.08, 0.058, 0.034], [0.142, 0.238 + 0.01 * lick, 0.03], wash)
  const shoulderR: V = [0.045, 0.2, 0.038]
  const head = mixV([0.105, 0.385 + breath, 0], [0.1, 0.355 - 0.01 * lick, 0.006], wash)
  return {
    hip: [-0.105, 0.085, 0], back: [-0.06, 0.18 + breath, 0], chest: [0.02, 0.245 + breath, 0], neck: [0.065, 0.325 + breath, 0],
    ...face(head, look.yaw * (1 - wash), mix(look.pitch, -0.75 + 0.14 * lick, wash), look.twitch),
    tail0: [-0.165, 0.045, 0], tail1: [-0.18, 0.024, 0.075], tail2: [-0.115, 0.02, 0.135], tail3: [-0.02, 0.02, 0.14], tail4: [0.075, 0.022 + Math.abs(flick), 0.115 + flick],
    shoulderL: [0.045, 0.2, -0.038], elbowL: [0.04, 0.125, -0.036], wristL: [0.075, 0.058, -0.028], pawL: [0.095, 0.014, -0.028],
    shoulderR, elbowR: mixV([0.04, 0.125, 0.038], [0.105, 0.165, 0.05], wash), wristR: wrist, pawR: paw,
    thighL: [-0.095, 0.085, -0.045], kneeL: [0.0, 0.1, -0.068], hockL: [-0.075, 0.026, -0.062], toeL: [0.035, 0.016, -0.066],
    thighR: [-0.095, 0.085, 0.045], kneeR: [0.0, 0.1, 0.068], hockR: [-0.075, 0.026, 0.062], toeR: [0.035, 0.016, 0.066],
  }
}

/** Down on its belly, between sitting and sleep. */
export function lying(t: number, look: Look): Body {
  const breath = 0.003 * Math.sin(t * 1.8)
  return {
    hip: [-0.125, 0.078, 0.01], back: [-0.02, 0.092 + breath, 0.02], chest: [0.09, 0.088 + breath, 0.01], neck: [0.15, 0.125, 0],
    ...face([0.2, 0.165, -0.005], look.yaw, look.pitch, look.twitch),
    tail0: [-0.185, 0.045, 0], tail1: [-0.215, 0.026, -0.065], tail2: [-0.16, 0.024, -0.125], tail3: [-0.07, 0.024, -0.145], tail4: [0.02, 0.024, -0.135],
    shoulderL: [0.095, 0.08, -0.045], elbowL: [0.06, 0.03, -0.055], wristL: [0.14, 0.022, -0.045], pawL: [0.185, 0.018, -0.036],
    shoulderR: [0.095, 0.08, 0.045], elbowR: [0.06, 0.03, 0.055], wristR: [0.14, 0.022, 0.045], pawR: [0.185, 0.018, 0.036],
    thighL: [-0.11, 0.075, -0.045], kneeL: [-0.03, 0.07, -0.075], hockL: [-0.1, 0.024, -0.075], toeL: [-0.01, 0.018, -0.08],
    thighR: [-0.11, 0.075, 0.045], kneeR: [-0.03, 0.07, 0.075], hockR: [-0.1, 0.024, 0.075], toeR: [-0.01, 0.018, 0.08],
  }
}

/** Asleep in a ring, the nose under the tail. `stir` 0 to 1 lifts its head. */
export function curled(t: number, look: Look, stir = 0): Body {
  const breath = 0.007 * Math.sin(t * 1.25)
  const on = (deg: number, r: number, y: number): V => [Math.cos((deg * Math.PI) / 180) * r, y, Math.sin((deg * Math.PI) / 180) * r]
  return {
    hip: on(205, 0.115, 0.072 + breath * 0.5), back: on(120, 0.118, 0.082 + breath), chest: on(35, 0.115, 0.074 + breath * 0.7), neck: on(-12, 0.12, 0.068 + 0.02 * stir),
    ...face(mixV(on(-52, 0.125, 0.062), on(-50, 0.13, 0.115), stir), mix(-2.75, -1.5 + look.yaw * 0.4, stir), mix(-0.3, 0.1, stir), look.twitch),
    tail0: on(232, 0.135, 0.042), tail1: on(256, 0.165, 0.032), tail2: on(280, 0.18, 0.03), tail3: on(302, 0.186, 0.03), tail4: on(323, 0.19, 0.032),
    shoulderL: on(20, 0.075, 0.06), elbowL: on(-5, 0.05, 0.035), wristL: on(-50, 0.06, 0.03), pawL: on(-75, 0.085, 0.026),
    shoulderR: on(35, 0.13, 0.062), elbowR: on(15, 0.14, 0.036), wristR: on(-5, 0.11, 0.028), pawR: on(-32, 0.09, 0.024),
    thighL: on(200, 0.07, 0.06), kneeL: on(180, 0.03, 0.05), hockL: on(240, 0.06, 0.03), toeL: on(275, 0.08, 0.024),
    thighR: on(205, 0.14, 0.068), kneeR: on(170, 0.13, 0.066), hockR: on(222, 0.12, 0.03), toeR: on(255, 0.11, 0.024),
  }
}

/** A lizard on its four splayed legs, winding as it goes. `push` 0 to 1: it does its push-ups. */
export function sprawling(t: number, phase: number, stride: number, look: Look, push = 0): Body {
  const wind = (x: number) => 0.022 * Math.sin(phase * 2 * Math.PI - x * 9) * stride + 0.012 * Math.sin(t * 0.8 - x * 6) * Math.max(0, -x - 0.12) * 5
  const up = 0.004 * Math.sin(t * 2.6) + push * 0.04 * Math.max(0, Math.sin(t * 5.2))
  const leg = (x: number, side: 1 | -1, at: number): [V, V, V, V] => {
    const f = (((phase + at) % 1) + 1) % 1
    const k = (f - STEP.stands) / (1 - STEP.stands)
    const go = (f < STEP.stands ? 0.5 - f / STEP.stands : ease(k) - 0.5) * STEP.reach * stride
    const lift = f < STEP.stands ? 0 : 0.025 * Math.sin(Math.PI * k) * stride
    const rise = x > 0 ? up : up * 0.3
    return [[x, 0.05 + rise, 0.028 * side + wind(x)], [x + go * 0.45 - 0.02, 0.066 + rise * 0.7 + lift, 0.082 * side], [x + go * 0.9, 0.03 + lift, 0.108 * side], [x + go + 0.028, 0.01 + lift, 0.124 * side]]
  }
  const [fl, fr, hl, hr] = [leg(0.1, -1, 0.5), leg(0.1, 1, 0), leg(-0.12, -1, 0), leg(-0.12, 1, 0.5)]
  const spine = (x: number, y: number): V => [x, y, wind(x)]
  return {
    hip: spine(-0.12, 0.046), back: spine(0, 0.05 + up * 0.6), chest: spine(0.1, 0.052 + up), neck: spine(0.155, 0.062 + up),
    ...face([0.205, 0.074 + up * 1.2, wind(0.2)], look.yaw * 0.7, look.pitch * 0.5 + 0.1),
    tail0: spine(-0.18, 0.038), tail1: spine(-0.28, 0.024), tail2: spine(-0.38, 0.016), tail3: spine(-0.47, 0.012), tail4: spine(-0.56, 0.01),
    shoulderL: fl[0], elbowL: fl[1], wristL: fl[2], pawL: fl[3], shoulderR: fr[0], elbowR: fr[1], wristR: fr[2], pawR: fr[3],
    thighL: hl[0], kneeL: hl[1], hockL: hl[2], toeL: hl[3], thighR: hr[0], kneeR: hr[1], hockR: hr[2], toeR: hr[3],
  }
}

/** A closed way through the points (x, z and, off the floor, y), rounded, in even steps. */
export type Spot = [number, number] | [number, number, number]
export function wayOf(round: Spot[], steps = 600) {
  const points = round.map(([x, z, y = 0]) => [x, z, y])
  const n = points.length
  const curve: V[] = []
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 40; j++) {
      const k = j / 40
      const p = [-1, 0, 1, 2].map((o) => points[(i + o + n) % n])
      curve.push([0, 1, 2].map((c) => 0.5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * k + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * k * k + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * k ** 3)) as V)
    }
  const far = [0]
  for (let i = 1; i <= curve.length; i++) far.push(far[i - 1] + Math.hypot(curve[i % curve.length][0] - curve[i - 1][0], curve[i % curve.length][1] - curve[i - 1][1]))
  const long = far[curve.length]
  const even: V[] = []
  for (let s = 0, i = 0; s < steps; s++) {
    const want = (s / steps) * long
    while (far[i + 1] < want) i++
    const k = (want - far[i]) / (far[i + 1] - far[i] || 1)
    even.push(mixV(curve[i], curve[(i + 1) % curve.length], k))
  }
  const at = (s: number): V => {
    const f = ((((s / long) % 1) + 1) % 1) * steps
    const [i, k] = [Math.floor(f) % steps, f % 1]
    return mixV(even[i], even[(i + 1) % steps], k)
  }
  /** how far along the point is, the first of those as near */
  const nearest = ([x, z]: [number, number]) => (even.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(even[b][0] - x, even[b][1] - z) - 1e-6 ? i : b), 0) / steps) * long
  return { long, at, nearest }
}

type Deed = 'walk' | 'stand' | 'sit' | 'wash' | 'lie' | 'sleep' | 'hide'
/** how long it takes to get into each */
const INTO: Record<Deed, number> = { walk: 0.9, stand: 1, sit: 1.1, wash: 0.8, lie: 1.3, sleep: 2.2, hide: 0.1 }
export interface Haunt {
  /** its round, in the room's axes: x and z, and y where it leaves the floor */
  round: Spot[]
  /** what it does there, for how many seconds; from where it hides it may come out elsewhere */
  stops: { at: [number, number]; does: [Deed, number][]; out?: [number, number] }[]
}
/** What sets another animal apart from the cat. */
export interface Ways {
  /** its proportions, over a cat's poses */
  shape?: (b: Body) => Body
  /** it goes on splayed legs, like a lizard */
  sprawls?: boolean
  /** a click makes it freeze and then run to where it hides */
  shy?: boolean
  /** how fast it walks, against a cat */
  haste?: number
}

/** A cat's life in one room. `size`: how large it is there; `tell` moves it on. */
export function makeCat({ round, stops }: Haunt, size: number, random = Math.random, { shape = (b) => b, sprawls, shy, haste = 1 }: Ways = {}) {
  const way = wayOf(round)
  const plan = stops.map((s) => ({ ...s, along: way.nearest(s.at) }))
  let [stop, step, left] = [0, 0, plan[0].does[0][1]]
  let deed: Deed = plan[0].does[0][0]
  let [along, stride, phase, clock] = [plan[0].along, 0, 0, 0]
  let held: Body | null = null
  let since = 99
  const look: Look = { yaw: 0, pitch: 0, twitch: 0 }
  let [glance, wants]: [number, [number, number]] = [0, [0, 0]]
  let touched = -99
  /** walking, its body follows the bend of its way; at rest it lies as it lies */
  let curve = 0
  /** running from a click */
  let flees = false
  let shown: Body
  const go = (to: Deed, seconds: number) => {
    held = shown
    since = 0
    deed = to
    left = seconds
  }
  const next = () => {
    if (deed !== 'walk') {
      if (flees) return go('walk', Infinity)
      const { out } = plan[stop]
      if (deed === 'hide' && out) along = way.nearest(out)
      step++
      const on = plan[stop].does[step]
      if (on) return go(...on)
      stop = (stop + 1) % plan.length
      return go('walk', Infinity)
    }
    step = flees ? Math.max(0, plan[stop].does.findIndex(([d]) => d === 'hide')) : 0
    flees = false
    go(...plan[stop].does[step])
  }
  const pose = (): Body => {
    const now = shape(sprawls ? sprawling(clock, phase, stride, look, deed === 'wash' ? 1 : 0) : deed === 'sit' ? sitting(clock, look) : deed === 'wash' ? sitting(clock, look, 1) : deed === 'lie' ? lying(clock, look) : deed === 'sleep' ? curled(clock, look, stirred()) : walking(clock, phase, stride, look))
    const k = ease(since / INTO[deed])
    if (k >= 1 || !held) return now
    // over an arc: a body that sits down does not shrink on the way
    return Object.fromEntries(NAMES.map((n) => [n, mixV(held![n], now[n], k)])) as Body
  }
  const stirred = () => ease((clock - touched) / 0.7) * ease((4.5 - (clock - touched)) / 1.4)
  /** how open its eyes are */
  const eyes = () => {
    const blink = Math.sin(clock * 0.61) > 0.995 ? 0 : 1
    if (deed === 'wash') return 0.15
    if (deed === 'sleep') return since < 1 ? 1 - since : 0.7 * stirred()
    return blink * (deed === 'lie' ? 0.6 : 1)
  }
  const tell = (dt: number) => {
    const d = Math.min(dt, 0.1)
    clock += d
    since += d
    left -= d
    curve = Math.max(0, Math.min(1, curve + (deed === 'walk' ? d : -d)))
    if (deed === 'walk') {
      const ahead = (((plan[stop].along - along) % way.long) + way.long) % way.long
      // it slows down before it stops, and comes to stand with all feet under it
      const goal = since < INTO.walk * 0.6 ? 0 : Math.min(1, 0.25 + ahead / size / 0.35)
      stride += Math.max(-2.2 * d, Math.min(1.6 * d, goal - stride))
      const go = Math.min(PACE * stride * size * d * haste * (flees ? 3.2 : 1), ahead)
      along += go
      phase += go / size / Math.max(STEP.reach * stride, 1e-3) * STEP.stands
      if (ahead - go < 1e-3 && since > 1) next()
    } else {
      stride = Math.max(0, stride - 2.5 * d)
      if (left <= 0) next()
    }
    if (clock > glance) {
      glance = clock + 1.6 + 3.5 * random()
      wants = deed === 'walk' ? [(random() - 0.5) * 0.7, -0.12 * random()] : [(random() - 0.5) * 2, (random() - 0.4) * 0.5]
    }
    const k = 1 - Math.exp(-d * 4)
    look.yaw += (wants[0] - look.yaw) * k
    look.pitch += (wants[1] - look.pitch) * k
    const [ear, poked] = [Math.sin(clock * 0.83 + 1), clock - touched]
    look.twitch = ear > 0.97 || poked < 0.9 ? Math.max(0, Math.sin(clock * 24)) : 0
    shown = pose()
  }
  /** each joint in the room's axes, a meter of the cat a meter long, around `foot` */
  const joints = (out: Float32Array): { foot: V } => {
    const [x, z, y] = way.at(along)
    const far = 0.12 * size
    const [ax, az] = way.at(along + far)
    const [bx, bz] = way.at(along - far)
    const m = Math.hypot(ax - bx, az - bz) || 1
    const [fx, fz] = [(ax - bx) / m, (az - bz) / m]
    const bent = ease(curve)
    NAMES.forEach((n, i) => {
      const [jx, jy, jz] = shown[n]
      let [px, pz] = [fx * jx - fz * jz, fz * jx + fx * jz]
      const [cx, cz, cy] = way.at(along + jx * size)
      if (bent > 0) {
        const s = along + jx * size
        const [ex, ez] = way.at(s + 0.05)
        const q = Math.hypot(ex - cx, ez - cz) || 1
        px = mix(px, (cx - x) / size - ((ez - cz) / q) * jz, bent)
        pz = mix(pz, (cz - z) / size + ((ex - cx) / q) * jz, bent)
      }
      out.set([px, jy + (cy - y) / size, pz], i * 3)
    })
    return { foot: [x, y, z] }
  }
  shown = pose()
  return {
    tell, joints, eyes,
    /** A click: asleep it lifts its head and blinks, awake it stops washing or looks up. */
    touch() {
      touched = clock
      if (shy) {
        const hole = plan.findIndex((s, i) => i >= stop && s.does.some(([d]) => d === 'hide'))
        stop = hole < 0 ? plan.findIndex((s) => s.does.some(([d]) => d === 'hide')) : hole
        flees = true
        return go('stand', 0.7)
      }
      if (deed === 'wash') next()
      wants = [0.9 * (random() < 0.5 ? -1 : 1), 0.35]
      glance = clock + 2.4
    },
    doing: () => deed,
    away: () => deed === 'hide',
    flees: () => flees,
    /** for tests and pictures: straight to a deed of the plan */
    skip: next,
  }
}
export type Cat = ReturnType<typeof makeCat>
