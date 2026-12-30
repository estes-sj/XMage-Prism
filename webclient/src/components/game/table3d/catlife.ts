/*
 * What a cat in a 3D room does: it walks its round, sits, looks about, washes, and curls up. Only joints come out of here;
 * pet.tsx draws one smooth body over them. How it walks and leaps: gait.ts; its skeleton: bones.ts.
 */
import { type Body, ease, face, JOINTS, type Joint, type Look, mix, mixV, NAMES, type V, wayOf } from './bones'
import { type Build, makeGait, PACE, UPRIGHT } from './gait'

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

type Deed = 'walk' | 'leap' | 'stand' | 'sit' | 'wash' | 'lie' | 'sleep' | 'hide'
/** how fast it gets into each: what it was doing dies away at this rate */
const INTO: Record<Deed, number> = { walk: 5.5, leap: 12, stand: 7, sit: 5.2, wash: 7, lie: 4.2, sleep: 2.8, hide: 30 }
export type Spot = [number, number] | [number, number, number]
export interface Haunt {
  /** its round, in the room's axes: x and z, and y where it leaves the floor */
  round: Spot[]
  /** what it does there, for how many seconds; from where it hides it may come out elsewhere */
  stops: { at: [number, number]; does: [Deed, number][]; out?: [number, number] }[]
  /** where it leaps, in the order it comes to them, and how high it stands afterwards */
  leaps?: { from: [number, number]; to: [number, number]; high: number }[]
}
/** What sets another animal apart from the cat. */
export interface Ways {
  /** its proportions, over a cat's poses; `afoot`: its feet are where they have to be */
  shape?: (b: Body, afoot: boolean) => Body
  /** where its feet stand, and whether it goes on splayed legs like a lizard */
  build?: Build
  /** a click makes it freeze and then run to where it hides */
  shy?: boolean
  /** how fast it walks, against a cat */
  haste?: number
}
/** the parts that hang behind and follow: how stiff each is */
const TRAIL: [Joint, Joint, number][] = [['tail1', 'tail0', 15], ['tail2', 'tail1', 11], ['tail3', 'tail2', 8.5], ['tail4', 'tail3', 7]]
/** sitting down, the front paws stay where they stood */
const ahead = (b: Body, by: number) => Object.fromEntries(NAMES.map((n) => [n, [b[n][0] + by, b[n][1], b[n][2]]])) as Body

/** A cat's life in one room. `size`: how large it is there; `tell` moves it on. */
export function makeCat({ round, stops, leaps = [] }: Haunt, size: number, random = Math.random, { shape = (b) => b, build = UPRIGHT, shy, haste = 1 }: Ways = {}) {
  const small = ([x, z]: [number, number]): [number, number] => [x / size, z / size]
  const way = wayOf(round.map(([x, z, y = 0]): Spot => [x / size, z / size, y / size]))
  const plan = stops.map((s) => ({ ...s, along: way.nearest(small(s.at)) }))
  const springs = leaps.map((l, i) => ({ from: way.nearest(small(l.from)), to: way.nearest(small(l.to)), low: leaps[(i + leaps.length - 1) % leaps.length].high / size, high: l.high / size }))
  const gait = makeGait(way, build, springs)
  gait.put(plan[0].along)
  let [stop, step, left] = [0, 0, plan[0].does[0][1]]
  let deed: Deed = plan[0].does[0][0]
  let [clock, since] = [0, 99]
  const look: Look = { yaw: 0, pitch: 0, twitch: 0 }
  const speed: Look = { yaw: 0, pitch: 0, twitch: 0 }
  let [glance, wants]: [number, [number, number]] = [0, [0, 0]]
  let touched = -99
  /** running from a click */
  let flees = false
  let shown: Body
  /** how far its body still is from the new pose, and how fast it was moving: that dies away and never breaks off */
  const [off, pace, last, moves] = [0, 0, 0, 0].map(() => new Float64Array(JOINTS * 3))
  let turned = false
  const trail = TRAIL.map(() => ({ at: null as V | null, v: [0, 0, 0] as V }))
  const go = (to: Deed, seconds: number) => {
    if (to === 'walk' && deed !== 'leap') gait.rise()
    turned = true
    since = 0
    deed = to
    left = seconds
  }
  const next = () => {
    if (deed !== 'walk') {
      if (flees) return go('walk', Infinity)
      const { out } = plan[stop]
      if (deed === 'hide' && out) gait.put(way.nearest(small(out)))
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
  const stirred = () => ease((clock - touched) / 0.7) * ease((4.5 - (clock - touched)) / 1.4)
  const afoot = () => build.sprawls || deed === 'walk' || deed === 'leap' || deed === 'stand' || deed === 'hide'
  const pose = (): Body => shape(afoot() ? gait.body(look, deed === 'wash' ? 1 : 0) : ahead(deed === 'sit' ? sitting(clock, look) : deed === 'wash' ? sitting(clock, look, 1) : deed === 'lie' ? lying(clock, look) : curled(clock, look, stirred()), 0.055), afoot())
  const settle = (dt: number): Body => {
    const now = pose()
    const w = INTO[deed]
    NAMES.forEach((n, j) => {
      for (let c = 0; c < 3; c++) {
        const i = j * 3 + c
        if (turned) [off[i], pace[i]] = [shown[n][c] - now[n][c], clampTo(moves[i], 1.2)]
        // a spring without overshoot
        const k = (pace[i] + w * off[i]) * dt
        const e = Math.exp(-w * dt)
        ;[off[i], pace[i]] = [(off[i] + k) * e, (pace[i] - w * k) * e]
        now[n][c] += off[i]
        if (dt) moves[i] = (now[n][c] - last[i]) / dt
        last[i] = now[n][c]
      }
    })
    turned = false
    // the tail follows what it hangs on, each part a little later than the one before
    const here = gait.frame()
    const rest = Object.fromEntries(TRAIL.map(([n, on]) => [n, Math.hypot(...now[n].map((v, c) => v - now[on][c]))]))
    TRAIL.forEach(([n, on, stiff], i) => {
      const goal = gait.outside(here, now[n])
      const t = trail[i]
      if (!t.at || Math.hypot(...goal.map((v, c) => v - t.at![c])) > 0.6) Object.assign(t, { at: goal, v: [0, 0, 0] })
      else
        for (let c = 0; c < 3; c++) {
          t.v[c] += (stiff * stiff * (goal[c] - t.at[c]) - 1.5 * stiff * t.v[c]) * dt
          t.at[c] += t.v[c] * dt
        }
      const p = gait.inside(here, t.at!)
      const base = now[on]
      const far = Math.hypot(...p.map((v, c) => v - base[c])) || 1
      now[n] = p.map((v, c) => base[c] + ((v - base[c]) / far) * rest[n]) as V
      const floor = deed === 'leap' ? -1 : 0.01
      if (now[n][1] < floor) now[n][1] = floor
      t.at = gait.outside(here, now[n])
    })
    return now
  }
  /** how open its eyes are */
  const eyes = () => {
    const blink = Math.sin(clock * 0.61) > 0.995 ? 0 : 1
    if (deed === 'wash') return 0.15
    if (deed === 'sleep') return since < 1 ? 1 - since : 0.7 * stirred()
    return blink * (deed === 'lie' ? 0.6 : 1)
  }
  const tell = (dt: number) => {
    // small steps, or a slow computer would throw the springs about
    let rest = Math.min(dt, 0.1)
    while (rest > 1e-6) {
      const d = Math.min(rest, 1 / 60)
      rest -= d
      moment(d)
    }
  }
  const moment = (d: number) => {
    clock += d
    since += d
    left -= d
    if (deed === 'leap') {
      if (gait.fly(d)) go('walk', Infinity)
    } else if (deed === 'walk') {
      const far = gait.wrap(plan[stop].along - gait.along() + 1e-6) - 1e-6
      const leap = springs.find((l) => gait.wrap(l.from - gait.along() + 1e-6) - 1e-6 < far)
      const near = leap ? gait.wrap(leap.from - gait.along() + 1e-6) - 1e-6 : far
      // it gets up first, then it goes
      gait.step(d, since < 0.45 && !flees ? 0 : PACE * haste * (flees ? 3.2 : 1), Math.max(0, near))
      if (near < 1e-3 && since > 0.5 && gait.settled()) {
        if (leap) {
          gait.leapNow(leap)
          go('leap', Infinity)
        } else next()
      }
    } else if (left <= 0) next()
    if (clock > glance) {
      glance = clock + 1.6 + 3.5 * random()
      wants = deed === 'walk' ? [(random() - 0.5) * 0.7, -0.12 * random()] : [(random() - 0.5) * 2, (random() - 0.4) * 0.5]
    }
    // a head turns quickly and comes to rest gently
    for (const [n, to] of [['yaw', wants[0]], ['pitch', wants[1]]] as const) {
      speed[n] += (36 * (to - look[n]) - 11 * speed[n]) * d
      look[n] += speed[n] * d
    }
    const [ear, poked] = [Math.sin(clock * 0.83 + 1), clock - touched]
    const twitch = ear > 0.97 || poked < 0.9 ? Math.max(0, Math.sin(clock * 24)) : 0
    look.twitch += (twitch - look.twitch) * (1 - Math.exp(-d * 40))
    shown = settle(d)
  }
  /** each joint in the room's axes, a meter of the cat a meter long, around `foot` */
  const joints = (out: Float32Array): { foot: V } => {
    const here = gait.frame()
    const [x, z] = here.ahead
    NAMES.forEach((n, i) => {
      const [jx, jy, jz] = shown[n]
      out.set([x * jx - z * jz, jy, z * jx + x * jz], i * 3)
    })
    return { foot: here.foot.map((v) => v * size) as V }
  }
  shown = settle(0)
  return {
    tell, joints, eyes,
    /** A click: asleep it lifts its head and blinks, awake it stops washing or looks up. */
    touch() {
      touched = clock
      if (shy && deed !== 'hide') {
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
    feet: gait.feet,
    /** for tests and pictures: straight to a deed of the plan */
    skip: next,
  }
}
const clampTo = (v: number, most: number) => Math.max(-most, Math.min(most, v))
export type Cat = ReturnType<typeof makeCat>
