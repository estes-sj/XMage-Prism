import type { Creature, Life } from './creature'
import { bend, ease, mix, mixV, type V } from './bones'
import { figure } from './figure'

/*
 * Birds: they hold the head still and turn it in snaps, crouch before they leave, beat their wings in the air, brake with the body
 * upright and give in the legs as they land. Lengths in meters of the bird: x ahead, y up, z to its right.
 */
interface Shape {
  /** from rump to breast, how thick, how upright it sits */ long: number; thick: number; pitch: number
  legs: number; neck: number; head: number; beak: number; /** how far the beak hooks down */ hook: number
  tail: number; fan: number; /** one wing, and how deep it is */ span: number; chord: number; /** wing beats a second */ beat: number
}
const JOINTS = ['tailL', 'tailR', 'rump', 'breast', 'nape', 'head', 'beak', 'jaw', 'sL', 'wL', 'tL', 'bL', 'sR', 'wR', 'tR', 'bR', 'hipL', 'heelL', 'footL', 'hipR', 'heelR', 'footR'] as const
type Bones = Record<(typeof JOINTS)[number], V>
interface Pose { pitch: number; /** legs give, 0 to 1 */ low: number; /** wings: 0 folded, 1 spread */ open: number; /** where in the beat, up and down */ flap: number; /** neck: 0 drawn in, 1 stretched */ neck: number; /** neck pushed ahead */ out: number; yaw: number; nod: number; gape: number; /** legs drawn up in the air */ tuck: number; fan: number; /** one leg lifted */ lift: number }
const REST: Pose = { pitch: 0, low: 0, open: 0, flap: 0, neck: 0.5, out: 0, yaw: 0, nod: 0, gape: 0, tuck: 0, fan: 0, lift: 0 }

export function bones(s: Shape, p: Pose): Bones {
  const up = s.legs * (1 - 0.5 * p.low) + s.thick * 0.8
  const a = mix(s.pitch, 0.12, p.tuck) + p.pitch
  const d: V = [Math.cos(a), Math.sin(a), 0]
  const on = (k: number, h = 0, z = 0): V => [d[0] * k - d[1] * h, up + d[1] * k + d[0] * h, z]
  const breast = on(s.long * 0.45), rump = on(-s.long * 0.55)
  const nape: V = [breast[0] + s.neck * (0.25 + 0.75 * p.out), breast[1] + s.neck * (0.45 + 0.55 * p.neck) * (1 - 0.55 * p.out), 0]
  const head: V = [nape[0] + s.head * 0.35, nape[1] + s.head * 0.5, 0]
  const [cy, sy, cn, sn] = [Math.cos(p.yaw), Math.sin(p.yaw), Math.cos(p.nod), Math.sin(p.nod)]
  const face = (f: number, u: number): V => [head[0] + cy * (f * cn - u * sn), head[1] + f * sn + u * cn, sy * (f * cn - u * sn)]
  const fan = s.fan * (1 + 1.6 * Math.max(p.fan, p.open * 0.6))
  const tail = (z: number): V => { const q = on(-s.long * 0.55 - s.tail, -s.tail * 0.08, z * fan); return [q[0], q[1] + p.fan * s.tail * 0.1, q[2]] }
  const wing = (z: 1 | -1): [V, V, V, V] => {
    const from = on(s.long * 0.3, s.thick * 0.4, z * s.thick * 0.72)
    const lie = Math.sin(p.flap) * 0.95 + 0.12, late = Math.sin(p.flap - 0.7) * 1.05 + 0.1
    // the hand of the wing follows the arm, it bends as it is drawn up
    const wrist = mixV(on(s.long * 0.36, 0, z * s.thick * 1.06), [from[0] + s.chord * 0.25, from[1] + Math.sin(lie) * s.span * 0.45, from[2] + z * Math.cos(lie) * s.span * 0.45], p.open)
    const tip = mixV(on(-s.long * 0.55 - s.tail * 0.45, s.thick * 0.1, z * s.thick * 0.34), [wrist[0] - s.chord * 0.35, wrist[1] + Math.sin(late) * s.span * 0.55, wrist[2] + z * Math.cos(late) * s.span * 0.55], p.open)
    const back = mixV(on(-s.long * 0.42, -s.thick * 0.45, z * s.thick * 0.86), [from[0] - s.chord, from[1] + Math.sin(lie) * s.span * 0.16, from[2] + z * s.span * 0.14], p.open)
    return [from, wrist, tip, back]
  }
  const leg = (z: 1 | -1): [V, V, V] => {
    const hip = on(-s.long * 0.05, -s.thick * 0.55, z * s.thick * 0.42)
    const raise = z > 0 ? p.lift : 0
    const down = mixV([0.01 + raise * s.legs * 0.2, 0.004 + raise * s.legs * 0.5, z * s.thick * 0.45], [hip[0] - s.legs * 0.6, hip[1] - s.legs * 0.12, hip[2]], p.tuck)
    return [hip, bend(hip, down, Math.max(s.legs * 0.5, 0.02), Math.max(s.legs * 0.62, 0.02), -1), down]
  }
  const [L, R, l, r] = [wing(-1), wing(1), leg(-1), leg(1)]
  return {
    tailL: tail(-1), tailR: tail(1), rump, breast, nape, head, beak: face(s.head * 0.8 + s.beak, -s.hook), jaw: face(s.head * 0.8 + s.beak * 0.7, -s.hook * 0.7 - 0.012 - p.gape * s.beak * 0.7),
    sL: L[0], wL: L[1], tL: L[2], bL: L[3], sR: R[0], wR: R[1], tR: R[2], bR: R[3], hipL: l[0], heelL: l[1], footL: l[2], hipR: r[0], heelR: r[1], footR: r[2],
  }
}

/** x, y, z and which way it looks: 0 to the right, a quarter turn towards you */
export type Perch = [number, number, number, number]
interface Bird { shape: Shape; size: number; perches: Perch[]; /** what a click does */ way: 'flap' | 'leave' | 'stare' | 'spread' | 'scatter'; /** flies to another perch by itself after about so many seconds */ roams?: number; flock?: { fright: number }; no?: number }
const turnTo = (a: number, b: number) => ((((b - a) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI

export function birdLife({ shape, perches, way, roams, flock, no = 0 }: Bird, random = Math.random): Life & { pose: () => Pose } {
  let on = 0
  let [at, yaw]: [V, number] = [[perches[0][0], perches[0][1], perches[0][2]], perches[0][3]]
  let deed: 'perch' | 'preen' | 'answer' | 'fly' | 'gone' = 'perch'
  let clock = 0
  let next = 3 + random() * 9
  let since = 0
  let [glance, dip, hold]: [number, number, number] = [0, 0, 0]
  let trip: { from: V; to: V; turn: number; end: number; far: number; time: number; out: boolean } | null = null
  let leave = -1
  let seen = 0
  let shut = 0
  let blink = 2 + random() * 5
  let still = 0
  const p: Pose = { ...REST }
  const speed: Record<string, number> = {}
  /** each part of the pose is drawn to its goal by a spring: no snap is ever seen, whatever changes */
  const pull = (name: keyof Pose, goal: number, k: number, dt: number) => { const v = (speed[name] ?? 0) + (k * k * (goal - p[name]) - 2 * k * (speed[name] ?? 0)) * dt; speed[name] = v; p[name] += v * dt }
  const go = (to: Perch, out = false) => {
    const goal: V = [to[0], to[1], to[2]]
    const far = Math.hypot(goal[0] - at[0], goal[1] - at[1], goal[2] - at[2])
    trip = { from: at, to: goal, turn: Math.atan2(goal[2] - at[2], goal[0] - at[0]), end: to[3], far, time: 0.7 + far / 4.2, out }
    ;[deed, clock] = ['fly', 0]
  }
  const elsewhere = () => { on = (on + 1 + Math.floor(random() * (perches.length - 1))) % perches.length; return perches[on] }
  const scatter = () => go([at[0] + (no % 2 ? 5 : -5), at[1] + 5.5, at[2] - 7, 0], true)
  const step = (dt: number) => {
    clock += dt
    since += dt
    still += dt
    if (flock && flock.fright > seen && deed !== 'fly' && deed !== 'gone') { seen = flock.fright; leave = 0.05 + no * 0.11 }
    if (leave > 0 && (leave -= dt) <= 0) { if (way === 'scatter') scatter(); else go(elsewhere()) }
    if ((blink -= dt) < 0) [shut, blink] = [0.16, 2 + random() * 6]
    shut -= dt
    const goal: Pose = { ...REST, neck: way === 'spread' ? 0.8 : 0.45 }
    let quick = 14
    if (deed === 'perch') {
      // the head stays where it is, then snaps to something else
      if ((hold -= dt) < 0) [glance, dip, hold] = way === 'stare' ? [(random() - 0.5) * 2.6, (random() - 0.6) * 0.3, 3 + random() * 6] : [(random() - 0.5) * 1.9, (random() - 0.55) * 0.6, 0.4 + random() ** 2 * 3.4]
      Object.assign(goal, { yaw: glance, nod: dip, lift: way === 'spread' && Math.sin(still * 0.13) > 0.2 ? 1 : 0 })
      if (clock > next) {
        ;[clock, next] = [0, 6 + random() * 12]
        if (roams && since > roams && perches.length > 1) { since = 0; go(elsewhere()) } else deed = 'preen'
      }
    } else if (deed === 'preen') {
      // beak in the feathers of the wing, nibbling along it
      const side = no % 2 ? -1 : 1
      Object.assign(goal, { yaw: side * 2.35, nod: -0.75 + 0.14 * Math.sin(clock * 21), neck: 0.35 + 0.1 * Math.sin(clock * 2.2), pitch: -0.08, open: 0.05 })
      if (clock > 3.4) [deed, clock] = ['perch', 0]
    } else if (deed === 'answer') {
      const c = clock
      if (way === 'stare') Object.assign(goal, { yaw: c < 1.5 ? 2.5 : c < 3 ? -0.6 : 0, nod: -0.1, neck: 0.75 })
      else if (way === 'spread') Object.assign(goal, { open: c < 2.6 ? 1 : 0, flap: 0.55 + 0.2 * Math.sin(c * 5), neck: 1, nod: 0.5, gape: c < 1.4 ? 0.7 : 0, pitch: 0.2, fan: 0.6 })
      else if (way === 'flap') { Object.assign(goal, { open: c < 1.7 ? 1 : 0, neck: 0.95, pitch: 0.22, gape: Math.sin(c * 11) > 0 && c < 1.2 ? 1 : 0, nod: 0.15, fan: 1, low: c > 1.7 && c < 2 ? 0.5 : 0 }) }
      else Object.assign(goal, { out: 0.8, gape: Math.sin(c * 9) > 0 ? 1 : 0, nod: 0.1, open: 0.14, fan: 0.7, low: 0.25 })
      if (way === 'stare') quick = 7
      if (clock > (way === 'leave' ? 0.95 : way === 'stare' ? 4.4 : way === 'spread' ? 3.4 : 2.3)) { [deed, clock] = ['perch', 0]; if (way === 'leave') go(elsewhere()) }
    } else if (deed === 'fly' && trip) {
      const wait = 0.2
      if (clock < wait) { Object.assign(goal, { low: 1, open: 0.45, pitch: -0.15 }); yaw += turnTo(yaw, trip.turn) * Math.min(1, dt * 16); p.flap = 0.9 } else {
        const k = Math.min(1, (clock - wait) / trip.time)
        // off with a push, and slowly in to the perch
        const sway = trip.out ? k * (0.35 + 0.65 * k) : ease(k ** 0.85)
        const high = Math.min(1.6, 0.35 + trip.far * 0.16) * 4 * sway * (1 - sway)
        at = mixV(trip.from, trip.to, sway)
        at[1] += trip.out ? 0 : high
        const brake = trip.out ? 0 : ease((k - 0.68) / 0.26)
        yaw += turnTo(yaw, k > 0.8 && !trip.out ? trip.end : trip.turn) * Math.min(1, dt * 7)
        Object.assign(goal, { open: 1, tuck: ease(k * 5) * (1 - ease((k - 0.7) / 0.2)), pitch: 0.12 + brake * 0.75, fan: brake, neck: 0.4, out: 0.45 * (1 - brake) })
        if (k >= 1) {
          if (trip.out) [deed, clock, next] = ['gone', 0, 9 + no * 1.7 + random() * 4]
          else { at = trip.to; yaw = trip.end; p.low = 0.75; [deed, clock, since] = ['perch', 0, 0] }
          trip = null
        }
      }
    } else if (deed === 'gone' && clock > next) go(perches[on])
    if (deed === 'perch') yaw += turnTo(yaw, perches[on][3]) * Math.min(1, dt * 5)
    for (const name of Object.keys(REST) as (keyof Pose)[]) if (name !== 'flap') pull(name, goal[name], name === 'yaw' || name === 'nod' ? (way === 'stare' ? 5 : 22) : name === 'gape' ? 30 : quick, dt)
    if (deed === 'fly' || (deed === 'answer' && way === 'flap')) p.flap += dt * shape.beat * 2 * Math.PI
    else p.flap += (goal.flap - p.flap % (2 * Math.PI)) * Math.min(1, dt * 6) - (p.flap - (p.flap % (2 * Math.PI)))
  }
  return {
    tell(dt) { for (let left = Math.min(dt, 0.2); left > 1e-6; left -= 1 / 60) step(Math.min(left, 1 / 60)) },
    joints(out) {
      // on your way through a breath the breast rises
      const b = bones(shape, { ...p, pitch: p.pitch + 0.012 * Math.sin(still * 2.1) })
      const [c, s] = [Math.cos(yaw), Math.sin(yaw)]
      JOINTS.forEach((n, i) => { const [x, y, z] = b[n]; out[i * 3] = x * c - z * s; out[i * 3 + 1] = y; out[i * 3 + 2] = x * s + z * c })
      return { foot: at }
    },
    touch() {
      if (deed === 'fly' || deed === 'gone') return
      if (flock) flock.fright++
      else [deed, clock] = ['answer', 0]
    },
    eyes: () => (shut > 0 || (way === 'stare' && deed === 'answer' && clock > 3 && clock < 3.7) ? 0 : 1),
    away: () => deed === 'gone',
    flees: () => deed === 'answer' || deed === 'fly',
    doing: () => deed,
    skip: () => { clock = next },
    pose: () => p,
  }
}

const J = (n: (typeof JOINTS)[number]) => `J[${JOINTS.indexOf(n)}]`
const f = (v: number) => v.toFixed(4)
const bodyOf = (s: Shape) => {
  const w = f(Math.max(0.0035, s.thick * 0.05))
  const wing = (z: 'L' | 'R') => `min(sheet(p, ${J(`s${z}`)}, ${J(`w${z}`)}, ${J(`b${z}`)}, ${w}), sheet(p, ${J(`w${z}`)}, ${J(`t${z}`)}, ${J(`b${z}`)}, ${w}))`
  const leg = (z: 'L' | 'R') => `min(limb(p, ${J(`hip${z}`)}, ${J(`heel${z}`)}, ${f(s.thick * 0.24)}, ${f(s.thick * 0.07)}), limb(p, ${J(`heel${z}`)}, ${J(`foot${z}`)}, ${f(s.thick * 0.065)}, ${f(s.thick * 0.085)}))`
  return `float wings(vec3 p) { return min(${wing('L')}, ${wing('R')}); }
float tail(vec3 p) { return sheet(p, ${J('rump')}, ${J('tailL')}, ${J('tailR')}, ${w}); }
float legs(vec3 p) { return min(${leg('L')}, ${leg('R')}); }
float beak(vec3 p) { return min(limb(p, ${J('head')}, ${J('beak')}, ${f(s.head * 0.5)}, ${f(s.head * 0.07)}), limb(p, ${J('head')}, ${J('jaw')}, ${f(s.head * 0.42)}, ${f(s.head * 0.06)})); }
float trunk(vec3 p) { float d = limb(p, ${J('rump')}, ${J('breast')}, ${f(s.thick * 0.62)}, ${f(s.thick)}); d = melt(d, limb(p, ${J('breast')}, ${J('nape')}, ${f(s.thick * 0.8)}, ${f(s.head * 0.72)}), ${f(s.thick * 0.6)}); return melt(d, limb(p, ${J('nape')}, ${J('head')}, ${f(s.head * 0.72)}, ${f(s.head)}), ${f(s.head * 0.5)}); }
float body(vec3 p) { return min(melt(trunk(p), melt(wings(p), tail(p), .01), ${f(s.thick * 0.14)}), min(legs(p), beak(p))); }`
}
/** `coat`: GLSL that sets `c` from where the point is; w wing, a tail, h head; u along the wing 0 to 1; q in the head: ahead, up, side */
const paintOf = (s: Shape, coat: string, beak: string, eye: string, rim = 'vec3(.02)') => `vec3 paint(vec3 p, inout vec3 n, inout float shine, inout vec3 light) {
  float w = wings(p), a = tail(p), g = legs(p), k = beak(p), b = trunk(p); vec3 c = vec3(0), ahead = normalize(${J('beak')} - ${J('head')}), side = normalize(cross(ahead, vec3(0, 1, 0)) + 1e-5), up = cross(side, ahead), f = p - ${J('head')}, q = vec3(dot(f, ahead), dot(f, up), dot(f, side)) / ${f(s.head)};
  bool left = distance(p, ${J('wL')}) < distance(p, ${J('wR')}); vec3 sh = left ? ${J('sL')} : ${J('sR')}, tp = left ? ${J('tL')} : ${J('tR')}, bk = left ? ${J('bL')} : ${J('bR')}; float u = clamp(dot(p - sh, tp - sh) / dd(tp - sh), 0., 1.);
  bool feather = w < b && w < g && w < a + .002, tails = !feather && a < b && a < g; float h = clamp(1. - length(f) / ${f(s.head * 1.7)}, 0., 1.);
  // quills: they run back from the front edge of the wing, and along the tail
  vec3 along = feather ? normalize(mix(bk - sh, tp - sh, .35 + .5 * u)) : tails ? normalize(${J('rump')} - (${J('tailL')} + ${J('tailR')}) * .5) : vec3(0, 1, 0), over = normalize(cross(along, n) + 1e-5); float row = dot(p, over) * ${f(1.15 / s.thick)} * 7., vane = abs(fract(row) - .5) * 2.;
  float down = ns(p * ${f(26 / s.thick / 10)} * vec3(10., 6., 10.)), fleck = ns(p * ${f(0.6 / s.thick)} * 9.);
  ${coat}
  c *= feather || tails ? .7 + .45 * smoothstep(0., .5, vane) : .84 + .3 * down; if (!feather && !tails) n = normalize(n + .16 * (vec3(ns(p * 190.), ns(p * 190. + 7.), ns(p * 190. + 13.)) - .5));
  if (g < b && !feather && !tails) { c = legC; shine = .15; }
  if (k < b + .001 && q.x > .62) { c = ${beak}; shine = .35; }
  else { vec2 e = vec2(q.x - EYE.x, q.y - EYE.y); float on = step(EYE.z, abs(q.z)), r = length(e) / EYE.w; if (r < 1.35 && on > .5) { c = r > 1. || open < .5 ? ${rim} : r > .52 ? ${eye} : vec3(.006); shine = r < 1. && open > .5 ? .45 : 0.; if (length(e - vec2(.1, .13) * EYE.w * 3.) < EYE.w * .26 && open > .5) light = vec3(.35); } }
  return c; }`
const kindOf = (s: Shape, eye: [number, number, number, number], legs: string, coat: string, beak: string, iris: string, rim?: string) => ({ shape: s, body: bodyOf(s), paint: `const vec4 EYE = vec4(${eye.map(f).join(', ')}); const vec3 legC = ${legs};\n${paintOf(s, coat, beak, iris, rim)}` })

export const BIRDS = {
  parrot: kindOf({ long: 0.13, thick: 0.052, pitch: 0.95, legs: 0.035, neck: 0.05, head: 0.036, beak: 0.02, hook: 0.03, tail: 0.23, fan: 0.018, span: 0.34, chord: 0.13, beat: 5 }, [0.3, 0.22, 0.6, 0.16], 'vec3(.12, .11, .1)',
    // a scarlet macaw: yellow and then blue on the wings, a pale face
    'c = vec3(.55, .02, .015); if (feather) c = u < .34 ? c : mix(vec3(.75, .42, .02), vec3(.02, .09, .5), smoothstep(.46, .54, u + (fleck - .5) * .1)); if (tails) c = mix(c, vec3(.03, .1, .45), smoothstep(.1, .5, vane) * .35); if (h > .1 && q.x > .02 && q.y < .28 && q.y > -.75 && abs(q.z) > .5) c = vec3(.72, .66, .6);', 'q.y > -.45 ? vec3(.7, .6, .45) : vec3(.03)', 'vec3(.7, .6, .2)'),
  raven: kindOf({ long: 0.19, thick: 0.068, pitch: 0.5, legs: 0.075, neck: 0.06, head: 0.041, beak: 0.05, hook: 0.012, tail: 0.17, fan: 0.032, span: 0.5, chord: 0.17, beat: 3.6 }, [0.35, 0.2, 0.6, 0.15], 'vec3(.02)',
    'c = vec3(.03, .036, .06); shine = feather || tails ? .5 : .25; c += vec3(.01, .02, .06) * smoothstep(.2, .9, n.y); light = vec3(.006, .01, .02) * (.4 + smoothstep(-.2, .9, n.y));', 'vec3(.028)', 'vec3(.05, .03, .02)', 'vec3(.045)'),
  owl: kindOf({ long: 0.2, thick: 0.115, pitch: 1.25, legs: 0.03, neck: 0.075, head: 0.092, beak: 0.004, hook: 0.03, tail: 0.1, fan: 0.045, span: 0.62, chord: 0.24, beat: 2.6 }, [0.72, 0.12, 0.16, 0.17], 'vec3(.7, .68, .64)',
    'c = vec3(.8, .8, .78); float bar = smoothstep(.62, .8, sin(dot(p, vec3(.0, 1., .0)) * 120. + fleck * 5.) * .5 + .5) * step(.42, fleck); if (feather || (!tails && h < .05 && n.x + n.z < 1.)) c = mix(c, vec3(.1, .085, .07), bar * .75);', 'vec3(.02)', 'vec3(1., .6, .04)'),
  crane: kindOf({ long: 0.34, thick: 0.1, pitch: 0.28, legs: 0.52, neck: 0.42, head: 0.043, beak: 0.13, hook: 0.004, tail: 0.13, fan: 0.06, span: 0.85, chord: 0.28, beat: 2 }, [0.35, 0.2, 0.55, 0.14], 'vec3(.05, .05, .05)',
    // a red crown, a black neck and black ends of the wings
    'c = vec3(.78, .77, .74); if (feather) c = mix(c, vec3(.03), smoothstep(.66, .74, u + (fleck - .5) * .12)); if (!feather && !tails) { float up = p.y - J[3].y; c = mix(c, vec3(.035), smoothstep(.1, .16, up) * smoothstep(1.5, .9, q.y + 1.2)); if (h > .2) c = q.y > .5 ? vec3(.6, .03, .02) : q.x < .1 ? vec3(.7) : vec3(.04); }', 'vec3(.32, .3, .2)', 'vec3(.2, .08, .03)'),
  pigeon: kindOf({ long: 0.13, thick: 0.053, pitch: 0.42, legs: 0.045, neck: 0.06, head: 0.027, beak: 0.017, hook: 0.004, tail: 0.1, fan: 0.024, span: 0.31, chord: 0.12, beat: 6.5 }, [0.3, 0.15, 0.6, 0.17], 'vec3(.5, .12, .09)',
    // gray, two dark bars on the wing, a neck that shimmers
    'c = vec3(.13, .16, .23); if (feather) c = mix(vec3(.24, .28, .36), vec3(.04), step(.52, u) * step(u, .6) + step(.7, u) * step(u, .78)); if (tails) c = vec3(.13, .14, .17); float col = smoothstep(-.7, -1.1, q.y) * smoothstep(-2.4, -1.8, q.y); if (!feather && !tails) { c = mix(c, mix(vec3(.05, .2, .12), vec3(.2, .06, .22), smoothstep(-.3, .5, n.y + n.x * .5)), col); shine = col * .3; }', 'vec3(.06)', 'vec3(.7, .22, .03)'),
}
export const bird = (kind: keyof typeof BIRDS, sound: Creature['sound'], b: Omit<Bird, 'shape'>): Creature => figure({ kind, size: b.size, sound, middle: [0, kind === 'crane' ? 0.6 : 0.18, 0], joints: JOINTS.length, pad: BIRDS[kind].shape.thick + 0.02, body: BIRDS[kind].body, paint: BIRDS[kind].paint, life: birdLife({ ...b, shape: BIRDS[kind].shape }) })
