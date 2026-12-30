import { bend, ease, mix, mixV, type Spot, type V, wayOf } from './bones'
import type { Creature, Life } from './creature'
import { figure } from './figure'

/*
 * Small machines and things in the rooms that answer a click. Each writes its joints around its foot, in meters of its own.
 */
const TAU = 2 * Math.PI
/** a point turned about the upright axis: `a` 0 looks to the right, a quarter towards you */
const spun = ([x, y, z]: V, a: number): V => [x * Math.cos(a) - z * Math.sin(a), y, x * Math.sin(a) + z * Math.cos(a)]
/** writes the joints, and says how to live between the frames */
function living(o: { foot: () => V; pose: () => V[]; step: (dt: number) => void; touch: () => void; busy: () => boolean; eyes?: () => number; away?: () => boolean; skip?: () => void }): Life {
  return {
    tell(dt) { for (let left = Math.min(dt, 0.2); left > 1e-6; left -= 1 / 60) o.step(Math.min(left, 1 / 60)) },
    joints(out) { o.pose().forEach((v, i) => out.set(v, i * 3)); return { foot: o.foot() } },
    touch: o.touch, eyes: o.eyes ?? (() => 1), away: o.away ?? (() => false), flees: o.busy, doing: () => (o.busy() ? 'answer' : 'rest'), skip: o.skip ?? (() => {}),
  }
}
/** the point in the frame of three joints: its middle, what is ahead of it and what is above it */
const LOCAL = `vec3 local(vec3 p, vec3 o, vec3 a, vec3 u) { vec3 x = normalize(a - o), y = normalize(u - o), q = p - o; return vec3(dot(q, x), dot(q, y), dot(q, cross(x, y))); }`
const between = (random: () => number, a: number, b: number) => a + (b - a) * random()

/** Drives along its way, stops now and then, and turns with it. */
function drive(round: Spot[], speed: number, random: () => number) {
  const way = wayOf(round)
  const d = { s: 0, v: 0, yaw: 0, turn: 0, rest: 0, next: between(random, 5, 10), at: way.at(0) as V }
  const face = () => { const [a, b] = [way.at(d.s - 0.12), way.at(d.s + 0.12)]; return Math.atan2(b[2] - a[2], b[0] - a[0]) }
  d.yaw = face()
  return Object.assign(d, {
    go(dt: number, pace = 1) {
      if (d.rest > 0) d.rest -= dt
      else if ((d.next -= dt) < 0) [d.rest, d.next] = [between(random, 3, 8), between(random, 7, 16)]
      d.v += ((d.rest > 0 ? 0 : speed * pace) - d.v) * Math.min(1, dt * 3)
      d.s += d.v * dt
      d.at = way.at(d.s)
      const off = ((face() - d.yaw + 3 * Math.PI) % TAU) - Math.PI
      d.turn = off * Math.min(1, dt * 6)
      d.yaw += d.turn
    },
  })
}

/** A cleaning robot: a click makes it beep, blink and spin on the spot. */
export function robot(round: Spot[], size: number, random = Math.random): Creature {
  const d = drive(round, 0.42, random)
  let [clock, spin, brush, lean, sway] = [9, 0, 0, 0, 0]
  const life = living({
    foot: () => d.at,
    pose: () => {
      const a = d.yaw + spin + (d.rest > 0 ? 0.16 * Math.sin(brush * 0.35) : 0)
      const at = (v: V) => spun(v, a)
      const hop = clock < 1.7 ? 0.018 * Math.abs(Math.sin(clock * 13)) : 0
      const [o, dip] = [0.052 + hop, lean * 0.4]
      return [at([0, o, 0]), at([0.18, o - dip * 0.18, 0]), at([dip * 0.18, o + 0.18, 0]), at([-0.1 - sway * 0.4, 0.27 + hop, 0]), at([0.15, 0.012, -0.12]), at([0.15, 0.012, 0.12]), [0.02 * Math.cos(brush), 0, 0.02 * Math.sin(brush)]]
    },
    step(dt) {
      clock += dt
      const was = d.v
      d.go(dt, clock < 2.1 ? 0 : 1)
      brush += dt * (clock < 2.1 ? 30 : 13)
      spin = clock < 1.9 ? ease(clock / 1.9) * 2 * TAU : 0
      // it nods as it brakes, and the feeler swings after it
      lean += ((d.v - was) / Math.max(dt, 1e-3) / -4 - lean) * Math.min(1, dt * 9)
      sway += (d.v * 0.35 + (clock < 1.9 ? 0.12 * Math.sin(clock * 20) : 0) - sway) * Math.min(1, dt * 7)
    },
    touch: () => { if (clock > 2.1) clock = 0 },
    busy: () => clock < 2.1,
  })
  return figure({
    kind: 'robot', size, sound: 'beep', joints: 7, pad: 0.19, life,
    body: `${LOCAL}
float hull(vec3 q) { return min(drum(q, .17, .034, .02), max(length(q * vec3(1., 1.5, 1.) + vec3(0, .02, 0)) - .125, -q.y)); }
float body(vec3 p) { vec3 q = local(p, J[0], J[1], J[2]); float d = hull(q); d = min(d, limb(p, J[0] + (J[2] - J[0]) * .4, J[3], .006, .004)); d = min(d, length(p - J[3]) - .013);
  return min(d, min(drum(p - J[4], .05, .008, .004), drum(p - J[5], .05, .008, .004))); }`,
    paint: `vec3 paint(vec3 p, inout vec3 n, inout float shine, inout vec3 light) { vec3 q = local(p, J[0], J[1], J[2]), c = vec3(.62, .64, .66); shine = .4; float r = length(q.xz); vec3 say = mix(vec3(.05, .8, .75), vec3(1., .5, .06), glow);
  if (distance(p, J[3]) < .015) { light = say * (.8 + .6 * sin(t * (3. + 14. * step(.3, glow)))); return c; }
  if (min(length(p.xz - J[4].xz), length(p.xz - J[5].xz)) < .055 && p.y < .024) { vec2 e = length(p.xz - J[4].xz) < .055 ? p.xz - J[4].xz : J[5].xz - p.xz; float a = atan(e.y, e.x) - atan(J[6].z, J[6].x); shine = 0.; return mix(vec3(.05), vec3(.75, .4, .08), step(.2, sin(a * 5.))); }
  if (abs(q.y - .002) < .007 && r > .15) { c = vec3(.05); light = say * .35; } if (q.y < -.02) c = vec3(.07);
  // its face: two eyes on a dark visor
  if (q.y > .022 && q.x > .02 && r < .13) { vec2 e = vec2(abs(q.z) - .034, q.y - .052); if (abs(q.z) < .075 && abs(q.y - .05) < .021) { c = vec3(.012); shine = .5; } float lid = mix(1., 3., step(.55, glow) * step(sin(t * 16.), 0.)); if (length(e * vec2(1., lid)) < .012) light = say * 1.5; }
  if (q.y > .03 && abs(r - .135) < .004) c = vec3(.1); return c; }`,
  })
}

/** A wind-up beetle of brass: it runs down, stands, and is wound up again; a click lets its spring go. */
export function beetle(round: Spot[], size: number, random = Math.random): Creature {
  const d = drive(round, 0.3, random)
  let [spring, wound, key, gait, still] = [1, true, 0, 0, 0]
  const life = living({
    foot: () => d.at,
    pose: () => {
      const at = (v: V) => spun(v, d.yaw)
      const low = 0.03 * (1 - ease(spring * 3))
      const up = 0.062 - low + 0.004 * Math.sin(gait * 2) * Math.min(1, d.v * 5)
      const legs = ([-1, 1] as const).flatMap((z) => [0, 1, 2].flatMap((i) => {
        // three legs stand while three swing
        const k = (((gait / TAU + (i % 2 ? 0.5 : 0) + (z > 0 ? 0.5 : 0)) % 1) + 1) % 1
        const [swing, move] = k < 0.4 ? [Math.sin((k / 0.4) * Math.PI), mix(-1, 1, ease(k / 0.4))] : [0, mix(1, -1, (k - 0.4) / 0.6)]
        const x = 0.075 - i * 0.07
        const foot: V = [x + (1 - i) * 0.035 + move * 0.026, 0.004 + swing * 0.022, z * (0.135 + low)]
        const hip: V = [x, up, z * 0.05]
        const knee = bend(hip, foot, 0.075, 0.095, 1)
        return [at([(hip[0] + foot[0]) / 2, Math.max(knee[1], up) + 0.028, z * 0.1]), at(foot)]
      }))
      const [turn, out] = [0.042 * Math.sin(key), 0.042 * Math.cos(key)]
      return [at([0, up, 0]), at([0.18, up, 0]), at([0, up + 0.18, 0]), at([-0.02, up + 0.135, 0]), at([turn - 0.02, up + 0.135, out]), ...legs, at([0.165, up + 0.03 + 0.008 * Math.sin(gait), -0.05]), at([0.165, up + 0.03 - 0.008 * Math.sin(gait), 0.05])]
    },
    step(dt) {
      if (wound) {
        spring -= dt / 55
        if (spring <= 0) [wound, still, spring] = [false, 1.5, 0]
        const pace = ease(spring * 4)
        d.go(dt, pace)
        gait += dt * (d.v / 0.3) * 13
        key -= dt * pace * 1.5
      } else if (still > 0) { still -= dt; d.go(dt, 0) } else {
        d.go(dt, 0)
        key += dt * 9
        spring += dt / 1.6
        if (spring >= 1) wound = true
      }
    },
    // what is left of the spring runs out at once
    touch: () => { if (wound) spring = Math.min(spring, 0.022) },
    busy: () => !wound || spring < 0.03,
    skip: () => { spring = 0.022 },
  })
  return figure({
    kind: 'beetle', size, sound: 'wind', joints: 19, pad: 0.09, life,
    body: `${LOCAL}
float shell(vec3 q) { return (length(q * vec3(.62, 1.15, 1.) + vec3(.02, 0, 0)) - .068) * .9; }
float body(vec3 p) { vec3 q = local(p, J[0], J[1], J[2]); float d = shell(q); d = min(d, (length((q - vec3(.115, -.004, 0)) * vec3(1., 1.2, .85)) - .036) * .9);
${Array.from({ length: 6 }, (_, i) => `  { vec3 h = J[0] + (J[1] - J[0]) * ${((0.075 - (i % 3) * 0.07) / 0.18).toFixed(3)}; d = min(d, min(limb(p, h, J[${5 + i * 2}], .009, .008), limb(p, J[${5 + i * 2}], J[${6 + i * 2}], .008, .004))); }`).join('\n')}
  d = min(d, min(limb(p, J[0] + (J[1] - J[0]) * .75, J[17], .004, .003), limb(p, J[0] + (J[1] - J[0]) * .75, J[18], .004, .003)));
  vec3 k = J[3], w = J[4] - J[3]; d = min(d, limb(p, J[0], k, .006, .006)); for (float s = -1.; s < 2.; s += 2.) { vec3 e = p - k - w * s * .62; float away = length(cross(e, normalize(vec3(w.z, 0, -w.x)))), flat_ = abs(dot(e, normalize(vec3(w.z, 0, -w.x)))); d = min(d, max(max(away - .027, .013 - away), flat_ - .005)); }
  return d; }`,
    paint: `vec3 paint(vec3 p, inout vec3 n, inout float shine, inout vec3 light) { vec3 q = local(p, J[0], J[1], J[2]), c = vec3(.42, .22, .06); shine = .8; if (shell(q) < .003 && q.y > -.01) { c = mix(vec3(.5, .2, .07), vec3(.02, .12, .1), smoothstep(.015, .05, q.y)); float seam = min(abs(q.z), abs(q.x - .055 - q.z * q.z * 3.)); if (seam < .0025) c = vec3(.03); if (length(vec2(mod(q.x, .03) - .015, abs(q.z) - .05)) < .0035) c = vec3(.8, .55, .2); }
  vec2 e = vec2(length(q - vec3(.137, .008, .02)), length(q - vec3(.137, .008, -.02))); if (min(e.x, e.y) < .0125) { c = vec3(.02); light = vec3(1., .3, .04) * mix(.15, 1., 1. - glow); } c *= .75 + .4 * ns(p * 60.); return c; }`,
  })
}

/** An octopus beside its jar: frightened, it turns pale, shoots up and is gone in it. */
export function octopus(home: V, jar: V, size: number, random = Math.random): Creature {
  let goal = 1
  let [clock, state, t, squeeze, look, hold] = [0, 'sit' as 'sit' | 'pale' | 'dart' | 'gone' | 'climb', random() * 9, 0, 0, 0]
  let at: V = home
  let trail: V = [0, 0, 0]
  const life = living({
    foot: () => at,
    pose: () => {
      const loose = squeeze
      const up = 0.075 + 0.006 * Math.sin(t * 1.4)
      const head: V = [0, up, 0]
      const lean = spun([-0.06, 0, 0], look)
      const top: V = [lean[0] + 0.012 * Math.sin(t * 0.9), up + 0.115 + 0.01 * Math.sin(t * 1.4), lean[2] + 0.01 * Math.cos(t * 0.7)]
      const eyes = [-1, 1].map((z) => spun([0.036, up + 0.028, z * 0.034], look))
      const arms = Array.from({ length: 8 }, (_, i) => i).flatMap((i) => {
        const a = look + ((i + 0.5) / 8) * TAU
        // a wave runs along each arm; as it shoots up they trail behind it, close together
        return [0.42, 0.78, 1].map((k, j): V => {
          const curl = a + (0.5 * k + 0.55 * k * k) * Math.sin(t * 0.8 + i * 1.9) + 0.25 * k * Math.sin(t * 1.7 + i)
          const lie: V = [Math.cos(curl) * 0.2 * k * (1 - 0.12 * j), 0.014 + 0.03 * (1 - k) + (j === 2 ? 0.035 * Math.max(0, Math.sin(t * 0.8 + i * 2.4)) : 0), Math.sin(curl) * 0.2 * k * (1 - 0.12 * j)]
          const tow: V = [Math.cos(a) * 0.035 * (1 - k * 0.5) - trail[0] * 0.24 * k, up - 0.03 - trail[1] * 0.24 * k, Math.sin(a) * 0.035 * (1 - k * 0.5) - trail[2] * 0.24 * k]
          return mixV(lie, tow, loose)
        })
      })
      return [head, top, ...(eyes as V[]), ...arms]
    },
    step(dt) {
      clock += dt
      t += dt * (state === 'sit' ? 1 : 2.4)
      if ((hold -= dt) < 0) [hold, goal] = [between(random, 2, 6), between(random, 0.3, 2.4)]
      look += (goal - look) * Math.min(1, dt * 1.6)
      const rise: V = [mix(home[0], jar[0], 0.5), jar[1] + 0.55, mix(home[2], jar[2], 0.5)]
      const arc = (k: number): V => mixV(mixV(home, rise, k), mixV(rise, jar, k), k)
      const was = at
      let loose = 0
      if (state === 'pale' && clock > 0.55) [state, clock] = ['dart', 0]
      else if (state === 'dart') { const k = Math.min(1, clock / 0.95); at = arc(ease(k) * 0.4 + k * 0.6); loose = 1; if (k >= 1) [state, clock] = ['gone', 0] }
      else if (state === 'gone' && clock > 11) [state, clock] = ['climb', 0]
      else if (state === 'climb') { const k = Math.min(1, clock / 3.2); at = arc(1 - ease(k)); loose = 1 - ease((k - 0.6) / 0.4); if (k >= 1) [state, clock, at] = ['sit', 0, home] }
      squeeze += (loose - squeeze) * Math.min(1, dt * 9)
      const v = [0, 1, 2].map((i) => (at[i] - was[i]) / Math.max(dt, 1e-3))
      const fast = Math.hypot(...v)
      const to: V = fast > 0.05 ? (v.map((x) => (x / fast) * (state === 'climb' ? -1 : 1)) as V) : [0, 1, 0]
      trail = mixV(trail, to, Math.min(1, dt * 10))
    },
    touch: () => { if (state === 'sit') [state, clock] = ['pale', 0] },
    busy: () => state !== 'sit', away: () => state === 'gone', skip: () => { clock = 99 },
  })
  const arm = (i: number) => { const b = 4 + i * 3; return `d = melt(d, min(min(limb(p, J[0], J[${b}], .03, .017), limb(p, J[${b}], J[${b + 1}], .017, .009)), limb(p, J[${b + 1}], J[${b + 2}], .009, .004)), .022);` }
  return figure({
    kind: 'octopus', size, sound: 'blub', joints: 28, pad: 0.085, life,
    body: `float body(vec3 p) { float d = limb(p, J[0], J[1], .044, .066); ${Array.from({ length: 8 }, (_, i) => arm(i)).join('\n')} return min(melt(d, min(length(p - J[2]), length(p - J[3])) - .017, .012), 9.); }`,
    paint: `vec3 paint(vec3 p, inout vec3 n, inout float shine, inout vec3 light) { float s = ns(p * 45.) * .6 + ns(p * 110.) * .4, wave = smoothstep(-.2, .2, sin(p.y * 40. - t * 7.) + glow * 2.6 - 1.3); vec3 c = mix(vec3(.62, .17, .05), vec3(.28, .05, .03), smoothstep(.45, .6, s)); c = mix(c, mix(vec3(.7, .75, .72), vec3(.1, .4, .55), smoothstep(.55, .62, s)), wave * step(.02, glow)); shine = .3;
  if (n.y < -.2) c = mix(c, vec3(.75, .5, .42), .6); float a = distance(p, J[2]), b = distance(p, J[3]); if (min(a, b) < .02) { vec3 o = a < b ? J[2] : J[3], out_ = normalize(o - J[0] - vec3(0, .02, 0)), f = normalize(p - o); if (dot(f, out_) > .45) { c = vec3(.75, .6, .2); if (abs(f.y) < .22) c = vec3(.01); shine = .6; } }
  light = c * .05; return c; }`,
  })
}

/** A quill that writes by itself at a stand; a click makes it scribble in a hurry, and blot. */
export function quill(foot: V, yaw: number, size: number): Creature {
  let [line, x, t, hurry, blot, lag, pause] = [0, 0, 0, 0, 0, 0, 0]
  const LINES = 7
  const turned = (v: V) => spun(v, yaw)
  // the page lies on the slope of the stand: across it, up it, and off it
  const on = (a: number, b: number, off = 0): V => turned([-(b * 0.82 - off * 0.57) + 0.02, 0.62 + b * 0.57 + off * 0.82, a])
  const life = living({
    foot: () => foot,
    pose: () => {
      const lift = pause > 0 ? 0.035 * Math.sin(Math.min(1, pause / 0.5) * Math.PI) : 0
      const a = mix(0.105, -0.105, x), b = 0.105 - line * 0.032 + 0.006 * Math.sin(t * 34) * (pause > 0 ? 0 : 1)
      const nib = on(a, b, 0.004 + lift)
      const top = on(a - 0.075 + lag, b - 0.04 + 0.012 * Math.sin(t * 17), 0.27)
      const mid = mixV(nib, top, 0.5).map((v, i) => v + (on(-lag * 1.2, 0, 0.018)[i] - on(0, 0)[i])) as V
      return [on(0, 0), on(-0.2, 0), on(0, 0.2), nib, mid, top, blot > 0 ? on(0.03, -0.055, 0) : [0, 0.3, 0], [0, 0, 0], turned([0.1, 0.02, 0.1]), turned([-0.1, 0.02, -0.1])]
    },
    step(dt) {
      t += dt * (hurry > 0 ? 2.6 : 1)
      hurry -= dt
      if (blot > 0) blot -= dt
      const was = x
      if (pause > 0) { pause -= dt; if (pause < 0.3) x += (0 - x) * Math.min(1, dt * 16) } else {
        // words: it runs, and stops a moment between two
        x += dt * (hurry > 0 ? 1.5 : 0.17) * (Math.sin(t * 5.1) > -0.75 ? 1 : 0.1)
        if (x >= 1) { x = 1; pause = hurry > 0 ? 0.32 : 0.55; line = line + 1; if (line >= LINES) [line, blot, pause] = [0, 0, 1.4] }
      }
      // the feather lags behind its nib
      lag += ((x - was) / Math.max(dt, 1e-3) * 0.035 - lag) * Math.min(1, dt * 11)
    },
    touch: () => { if (hurry <= 0) { hurry = 2.6; blot = 14 } },
    busy: () => hurry > 0,
  })
  return figure({
    kind: 'quill', size, sound: 'scribble', middle: [0, 0.65, 0], joints: 10, pad: 0.13, life,
    body: `${LOCAL}
float vane(vec3 p) { vec3 a = mix(J[4], J[3], .35), q = p - a, d = J[5] - a; float h = clamp(dot(q, d) / dot(d, d), 0., 1.); vec3 e = q - d * h, w = normalize(cross(d, J[1] - J[0] + J[2] - J[0])); float wide = .044 * sin(3.14 * pow(h, .7)) + .002, s = dot(e, w); return max(length(e - w * clamp(s, -wide, wide)) - .0022, 0.) * .9; }
float board(vec3 q) { return box(q + vec3(0, 0, .012), vec3(.17, .16, .011), .005); }
float body(vec3 p) { vec3 q = local(p, J[0], J[1], J[2]); float d = min(board(q), box(q, vec3(.13, .135, .0025), .001)); d = min(d, box(q - vec3(0, -.158, .006), vec3(.17, .008, .014), .003));
  d = min(d, limb(p, vec3(0, .04, 0), J[0] - vec3(0, .02, 0), .022, .014)); d = min(d, length(p - vec3(0, .33, 0)) - .032); d = min(d, drum(p - vec3(0, .02, 0), .12 - p.y * .8, .02, .01));
  d = min(d, min(limb(p, J[3], J[4], .0022, .0035), limb(p, J[4], J[5], .0035, .001))); return min(d, vane(p)); }`,
    paint: `vec3 paint(vec3 p, inout vec3 n, inout float shine, inout vec3 light) { vec3 q = local(p, J[0], J[1], J[2]), pen = local(J[3], J[0], J[1], J[2]);
  if (min(vane(p), min(limb(p, J[3], J[4], .0022, .0035), limb(p, J[4], J[5], .0035, .001))) < .003) { vec3 d = J[5] - J[3]; float h = dot(p - J[3], d) / dot(d, d); light = vec3(.12, .05, .2) * h; return h < .08 ? vec3(.02) : mix(vec3(.75, .72, .8), vec3(.32, .12, .5), smoothstep(.55, 1., h)) * (.75 + .4 * abs(fract(dot(p, normalize(d + vec3(.1, .2, 0))) * 130.) - .5) * 2.); }
  if (abs(q.z) < .006 && abs(q.x) < .129 && abs(q.y) < .134) { vec3 c = vec3(.72, .6, .4) * (.85 + .25 * ns(p * 40.)); float row = (.105 - q.y) / .032, at_ = floor(row + .5), now = floor((.105 - pen.y) / .032 + .5), word = step(.25, ns(vec3(q.x * 38. + at_ * 7., at_, 1.))), stroke = step(abs((fract(row + .5) - .5) * .032 + .0035 * sin(q.x * 420. + at_)), .0022);
    if (abs(q.x) < .107 && at_ >= 0. && at_ < 7. && (at_ < now - .5 || (at_ < now + .5 && q.x < pen.x))) c = mix(c, vec3(.03, .02, .07), stroke * word);
    vec3 b = local(J[6], J[0], J[1], J[2]); if (abs(b.z) < .02) c = mix(vec3(.02, .015, .06), c, smoothstep(.0, .004, length(q.xy - b.xy) - .017 - .008 * ns(vec3(atan(q.y - b.y, q.x - b.x) * 3., 1., 2.)))); return c; }
  if (board(q) < .003 || p.y > .5) { shine = .12; return vec3(.08, .04, .024) * (.7 + .6 * ns(p * vec3(20., 90., 20.))); } shine = .7; return vec3(.38, .21, .06); }`,
  })
}

/** Something that hangs and swings: a click pushes it. */
const pendulum = (length: number, loss: number, idle: number) => {
  const p = { a: 0, v: 0, t: 0, push: (v: number) => { p.v += v }, step: (dt: number) => { p.t += dt; p.v += (-9.8 / length * Math.sin(p.a) - loss * p.v + idle * Math.sin(p.t * 0.9)) * dt; p.a += p.v * dt } }
  return p
}
const POST = 1.28
/** The ship's bell on its post. */
export function bell(foot: V, size: number): Creature {
  const [b, tongue] = [pendulum(0.3, 0.9, 0.12), pendulum(0.16, 0.5, 0)]
  let busy = 0
  const hang = (l: number, a: number): V => [0.24 + Math.sin(a) * l, POST - 0.06 - Math.cos(a) * l, 0]
  return figure({
    kind: 'bell', size, sound: 'bell', joints: 6, pad: 0.12, middle: [0.2, POST - 0.2, 0],
    life: living({
      foot: () => foot, busy: () => busy > 0,
      pose: () => [[-0.24, 0, 0], [0, POST, 0], [0.3, POST, 0], hang(0.02, b.a), hang(0.24, b.a), hang(0.27, b.a * 0.4 + tongue.a)],
      step: (dt) => { busy -= dt; b.step(dt); tongue.v += b.v * dt * 3; tongue.step(dt) },
      touch: () => { if (busy <= 0) { busy = 2.6; b.push(3.4) } },
    }),
    body: `float bronze(vec3 p) { vec3 d = J[4] - J[3]; float l = length(d); d /= l; vec3 q = p - J[3]; float h = dot(q, d), r = length(q - d * h), w = .045 + .03 * smoothstep(.04, .16, h) + .035 * smoothstep(.15, .24, h); return max(max(r - w, abs(h - .13) - .11), -max(r - w + .012, .05 - h)) * .7; }
float body(vec3 p) { float d = box(p - vec3(0, ${(POST / 2).toFixed(3)}, 0), vec3(.035, ${(POST / 2 + 0.03).toFixed(3)}, .035), .008); d = min(d, box(p - vec3(0, ${POST}, 0), vec3(.3, .026, .026), .006)); d = min(d, limb(p, vec3(0, ${(POST - 0.2).toFixed(3)}, 0), vec3(.17, ${POST}, 0), .017, .017)); d = min(d, box(p - vec3(0, .03, 0), vec3(.11, .03, .11), .01));
  d = min(d, limb(p, vec3(.24, ${(POST - 0.02).toFixed(3)}, 0), J[3], .008, .012)); d = min(d, bronze(p)); return min(d, min(limb(p, J[3], J[5], .005, .005), length(p - J[5]) - .018)); }`,
    paint: `vec3 paint(vec3 p, inout vec3 n, inout float shine, inout vec3 light) { if (bronze(p) < .004 || distance(p, J[5]) < .03) { shine = .9; return vec3(.5, .27, .075) * (.75 + .4 * ns(p * 30.)); } if (length(p - J[3]) < .05) { shine = .4; return vec3(.08); } shine = .05; return vec3(.075, .036, .019) * (.6 + .8 * ns(p * vec3(60., 6., 60.))); }`,
  })
}
/** A lantern on the same post, the other way: it swings with the ship, and its flame leaps at a push. */
export function lantern(foot: V, size: number): Creature {
  const s = pendulum(0.34, 0.5, 0.3)
  let busy = 0
  const hang = (l: number): V => [Math.sin(s.a) * l, -Math.cos(s.a) * l, 0]
  return figure({
    kind: 'lantern', size, sound: 'creak', joints: 3, pad: 0.09, middle: [0, -0.2, 0],
    life: living({ foot: () => foot, busy: () => busy > 0, pose: () => [[0, 0, 0], hang(0.12), hang(0.3)], step: (dt) => { busy -= dt; s.step(dt) }, touch: () => { if (busy <= 0) { busy = 2; s.push(2.6) } } }),
    body: `${LOCAL}
vec3 inside(vec3 p) { vec3 y = normalize(J[1] - J[2]), z = vec3(0, 0, 1), q = p - (J[1] + J[2]) * .5; return vec3(dot(q, cross(y, z)), dot(q, y), q.z); }
float glass(vec3 q) { return drum(q, .046, .07, .008); }
float body(vec3 p) { vec3 q = inside(p); float d = min(drum(q - vec3(0, .082, 0), .056 - max(0., q.y - .075) * 1.2, .016, .004), drum(q + vec3(0, .08, 0), .056, .011, .004)); vec2 c = abs(q.xz); if (c.y > c.x) c = c.yx; d = min(d, max(length(c - vec2(.05, 0)) - .005, abs(q.y) - .08)); return min(min(d, glass(q)), limb(p, J[0], J[1], .004, .004)); }`,
    paint: `vec3 paint(vec3 p, inout vec3 n, inout float shine, inout vec3 light) { vec3 q = inside(p); shine = .5; if (glass(q) < .002 && abs(q.y) < .068) { float leap = 1. + glow * 1.4, f = exp(-pow(length((q.xy + vec2(.004 * sin(t * 11.), .02 - .008 * leap)) * vec2(1., .55 / leap)) / .022, 2.)); light = vec3(1., .5, .13) * (.22 + .1 * sin(t * 9. + sin(t * 5.)) + 2.4 * f) * (1. + .6 * glow); return vec3(.1, .05, .02); } return vec3(.42, .25, .08); }`,
  })
}
/** A small sea chest: a click lifts its lid, and gold shines out. */
export function chest(foot: V, yaw: number, size: number): Creature {
  let [clock, lid, v] = [99, 0, 0]
  const at = (p: V) => spun(p, yaw)
  return figure({
    kind: 'chest', size, sound: 'coins', joints: 6, pad: 0.2,
    life: living({
      foot: () => foot, busy: () => clock < 3.6,
      pose: () => [at([0, 0.13, 0]), at([0.2, 0.13, 0]), [0, 0.33, 0], at([-0.14, 0.26, 0]), at([-0.14 + Math.cos(lid) * 0.28, 0.26 + Math.sin(lid) * 0.28, 0]), at([-0.14 - Math.sin(lid) * 0.12, 0.26 + Math.cos(lid) * 0.12, 0])],
      // heavy: it swings a little past where it stops, and falls shut
      step: (dt) => { clock += dt; const open = clock < 3.2; v += ((open ? 1.75 - lid : -lid * 0.9 - 0.2) * 34 - v * 6.5) * dt; lid += v * dt; if (lid < 0) [lid, v] = [0, v < -0.6 ? -v * 0.22 : 0] },
      touch: () => { if (clock > 4) clock = 0 },
    }),
    body: `${LOCAL}
float tub(vec3 q) { return max(box(q, vec3(.14, .13, .22), .008), -box(q - vec3(0, .04, 0), vec3(.122, .13, .202), .004)); }
float cover(vec3 q) { return max(max(length((q.xy - vec2(.14, 0.)) * vec2(1., 1.25)) - .142, abs(q.z) - .22), -q.y) * .8; }
float gold(vec3 q) { return max(length(q * vec3(.7, 1.15, .55) + vec3(0, .02, 0)) - .125, abs(q.x) - .12) - .012 * ns(q * 60.); }
float body(vec3 p) { vec3 q = local(p, J[0], J[1], J[2]), k = local(p, J[3], J[4], J[5]); return min(min(tub(q), cover(k)), gold(q) * .7); }`,
    paint: `vec3 paint(vec3 p, inout vec3 n, inout float shine, inout vec3 light) { vec3 q = local(p, J[0], J[1], J[2]), k = local(p, J[3], J[4], J[5]); bool on = cover(k) < tub(q); vec3 e = on ? k - vec3(.14, 0, 0) : q; if (gold(q) * .7 < .004 && !on && gold(q) < tub(q)) { shine = 1.; light = vec3(.5, .28, .05) * (.25 + .9 * step(.86, ns(p * 120. + floor(t * 3.)))) * glow; return vec3(.85, .55, .13); }
  if (min(abs(abs(e.z) - .13), abs(abs(e.z) - .212)) < .013 || (e.x > .1 && abs(e.z) < .024 && abs(p.y - .25) < .035)) { shine = .7; return vec3(.32, .2, .07); } shine = .06; return vec3(.1, .045, .022) * (.55 + .8 * ns(vec3(e.x * 12., p.y * 70., e.z * 9.))); }`,
  })
}
/** A sign of glass tubes on the roof: a prism that splits a ray. It hums, stutters at a click, and catches again in another color. */
export function sign(foot: V, size: number, random = Math.random): Creature {
  let [clock, stutter, lit, hue] = [9, 30, 1, 0]
  return figure({
    kind: 'sign', size, sound: 'buzz', middle: [0, 0.45, 0], joints: 5, pad: 0.06,
    life: living({
      foot: () => foot, busy: () => clock < 1.6, eyes: () => lit,
      // the last joint tells the shader which color it is, out of sight in the post
      pose: () => [[-0.62, 0.2, 0], [0.62, 0.2, 0], [0, 0.95, 0], [0, 0, 0], [0.01 * hue, 0.1, 0]],
      step(dt) {
        clock += dt
        if ((stutter -= dt) < 0) stutter = clock < 9 ? 30 : between(random, 25, 60)
        lit = clock < 0.25 ? 0.05 : clock < 1.3 ? (Math.sin(clock * 47) * Math.sin(clock * 19) > 0.1 ? 1 : 0.08) : stutter < 0.3 && Math.sin(stutter * 60) > 0 ? 0.3 : 1
        if (clock >= 0.25 && clock - dt < 0.25) hue = (hue + 1) % 3
      },
      touch: () => { if (clock > 1.6) clock = 0 },
    }),
    body: `float tube(vec3 p, vec2 a, vec2 b) { return limb(p, vec3(a, .035), vec3(b, .035), .011, .011); }
const vec2 A = vec2(-.26, .3), B = vec2(.26, .3), C = vec2(0, .78);
float prism(vec3 p) { return min(tube(p, A, B), min(tube(p, B, C), tube(p, C, A))); }
float ray(vec3 p) { return tube(p, vec2(-.58, .44), vec2(-.16, .53)); }
float fan(vec3 p, float i) { return tube(p, vec2(.16, .53), vec2(.58, .62 - i * .11)); }
float frame(vec3 p) { float d = min(limb(p, vec3(-.3, 0, -.02), vec3(-.3, .82, -.02), .014, .014), limb(p, vec3(.3, 0, -.02), vec3(.3, .82, -.02), .014, .014)); return min(d, min(limb(p, vec3(-.6, .3, -.02), vec3(.6, .3, -.02), .01, .01), limb(p, vec3(-.6, .66, -.02), vec3(.6, .66, -.02), .01, .01))); }
float body(vec3 p) { float d = min(frame(p), min(prism(p), ray(p))); for (float i = 0.; i < 4.; i++) d = min(d, fan(p, i)); return d; }`,
    paint: `vec3 paint(vec3 p, inout vec3 n, inout float shine, inout vec3 light) { float a = prism(p), b = ray(p), f = frame(p), near = min(a, b), hue = floor(J[4].x * 100. + .5); vec3 c = hue < .5 ? vec3(.1, .75, 1.) : hue < 1.5 ? vec3(1., .16, .55) : vec3(.25, 1., .45); if (b < a) c = vec3(.95, .92, .85);
  for (float i = 0.; i < 4.; i++) { float d = fan(p, i); if (d < near) { near = d; c = i < .5 ? vec3(1., .12, .08) : i < 1.5 ? vec3(1., .6, .06) : i < 2.5 ? vec3(.15, 1., .3) : vec3(.3, .3, 1.); } }
  if (f < near) { shine = .4; light = c * .08 * open; return vec3(.09); } light = c * (1.15 * open + .02); return vec3(.2); }`,
  })
}
/** A projector of light on a desk: a click shows the next picture. */
export function screen(foot: V, size: number): Creature {
  let [shown, next, k, t] = [0, 0, 1, 0]
  return figure({
    kind: 'screen', size, sound: 'beep', joints: 4, pad: 0.17,
    life: living({
      foot: () => foot, busy: () => k < 1,
      pose: () => [[0, 0, 0], [0, 0.3 + 0.008 * Math.sin(t * 1.3), 0], [0.01 * shown, 0.02, 0], [0.02 * Math.cos(t * 0.5), 0.02, 0.02 * Math.sin(t * 0.5)]],
      step: (dt) => { t += dt * (1 + 6 * (1 - Math.abs(k * 2 - 1)) * (k < 1 ? 1 : 0)); k = Math.min(1, k + dt / 0.9); if (k > 0.5) shown = next },
      eyes: () => Math.abs(k * 2 - 1), touch: () => { if (k >= 1) { k = 0; next = (next + 1) % 3 } },
    }),
    body: `vec3 at_(vec3 p) { vec3 q = p - J[1]; vec2 d = normalize(J[3].xz); return vec3(q.x * d.x + q.z * d.y, q.y, q.z * d.x - q.x * d.y) / max(open, .05); }
float wire(vec3 q) { float s = floor(J[2].x * 100. + .5); if (s < .5) { float r = length(q) - .09; vec2 g = vec2(length(q.xz * mat2(.94, .34, -.34, .94)) - .145, q.y); return min(abs(r) + .001, length(g) - .003); } if (s < 1.5) { float a = q.y * 24., d = 9.; for (float i = 0.; i < 2.; i++) d = min(d, length(q.xz - .06 * vec2(cos(a + i * 3.14), sin(a + i * 3.14))) - .008); return max(d * .5, abs(q.y) - .14); } vec3 e = abs(q); float o = (e.x + e.y * .75 + e.z - .11) * .55; return o; }
float body(vec3 p) { return min(min(drum(p - vec3(0, .015, 0), .075, .015, .006), max(length(p - vec3(0, .02, 0)) - .035, -p.y)), wire(at_(p)) * max(open, .05)); }`,
    paint: `vec3 paint(vec3 p, inout vec3 n, inout float shine, inout vec3 light) { if (p.y < .06) { shine = .6; if (length(p.xz) < .036) light = vec3(.1, .7, .8); return vec3(.2, .22, .24); } vec3 q = at_(p); float s = floor(J[2].x * 100. + .5), scan = .65 + .35 * sin(p.y * 420. - t * 9.); vec3 c = s < .5 ? mix(vec3(.04, .3, .5), vec3(.25, .9, .8), smoothstep(.45, .6, ns(q * 26.))) : s < 1.5 ? mix(vec3(.1, .8, .9), vec3(1., .45, .15), step(0., q.x)) : vec3(.35, .5, 1.) * (.5 + .8 * abs(n.x)); light = c * scan * (.35 + .65 * open); return vec3(0); }`,
  })
}
/** A chair of the crew: a click sends it round. */
export function chair(foot: V, yaw: number, size: number): Creature {
  let [a, v] = [0, 0]
  return figure({
    kind: 'chair', size, sound: 'whoosh', middle: [0, 0.5, 0], joints: 5, pad: 0.2,
    life: living({
      foot: () => foot, busy: () => Math.abs(v) > 0.4,
      pose: () => [[0, 0.36, 0], spun([0.2, 0.36, 0], yaw + a), [0, 0.56, 0], [0, 0, 0], spun([-0.17, 0.85, 0], yaw + a)],
      // it runs out, and comes to rest looking at its desk again
      step: (dt) => { const off = ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI; v += (-v * 0.75 - (Math.abs(v) < 2.2 ? off * 5 + v * 1.6 : 0)) * dt; a += v * dt },
      touch: () => { if (Math.abs(v) < 2) v = 13 },
    }),
    body: `${LOCAL}
float cushion(vec3 q) { float d = box(q, vec3(.17, .035, .17), .03); vec3 b = q - vec3(-.17, .27, 0); b.x += b.z * b.z * -1.1 + b.y * .22; return min(d, box(b, vec3(.028, .23, .155), .026)) * .85; }
float body(vec3 p) { vec3 q = local(p, J[0], J[1], J[2]); float d = cushion(q); d = min(d, limb(p, vec3(0, .02, 0), J[0], .02, .02)); d = min(d, drum(p - vec3(0, .012, 0), .15, .012, .008)); vec3 e = vec3(q.x, q.y, abs(q.z)); return min(d, min(limb(e, vec3(-.1, .0, .185), vec3(-.1, .14, .195), .01, .01), limb(e, vec3(-.13, .145, .195), vec3(.09, .145, .195), .014, .014))); }`,
    paint: `vec3 paint(vec3 p, inout vec3 n, inout float shine, inout vec3 light) { vec3 q = local(p, J[0], J[1], J[2]); if (cushion(q) < .003) { shine = .12; float seam = min(abs(q.z), abs(abs(q.z) - .085)); return vec3(.42, .13, .045) * (.8 + .25 * ns(p * 90.)) * (seam < .003 ? .4 : 1.); } shine = .6; return vec3(.5, .52, .55); }`,
  })
}
/** The coin a mouse carries off: it drops it when it runs, and has another one next time. */
export function coin(mouse: Life, muzzle: () => V, size: number): Creature {
  let [at, v, turn, clock]: [V, number, number, number] = [[0, -9, 0], 0, 0, 0]
  let state: 'held' | 'falls' | 'lies' | 'none' = 'held'
  return figure({
    kind: 'coin', size, sound: 'coins', joints: 3, pad: 0.03,
    life: living({
      foot: () => at, busy: () => state === 'falls', away: () => state === 'none' || (state === 'held' && mouse.away()),
      pose: () => { const flat = state === 'held' ? 0.5 : state === 'lies' ? 0 : turn; return [[0, 0, 0], [0.03 * Math.cos(turn), 0, 0.03 * Math.sin(turn)], [-0.03 * Math.sin(flat) * Math.sin(turn), 0.03 * Math.cos(flat), 0.03 * Math.sin(flat) * Math.cos(turn)]] },
      step(dt) {
        clock += dt
        if (state === 'held') { at = muzzle(); if (mouse.flees() && !mouse.away()) [state, v, clock] = ['falls', 0.9, 0] }
        else if (state === 'falls') { v -= 9.8 * dt; turn += dt * 17; at = [at[0], at[1] + v * dt, at[2]]; if (at[1] < 0.02) { at = [at[0], 0.02, at[2]]; if (v > -0.7) [state, clock] = ['lies', 0]; else v *= -0.45 } }
        else if (state === 'lies' && clock > 9) state = 'none'
        else if (state === 'none' && mouse.away()) state = 'held'
      },
      // in its mouth, the click means the mouse
      touch: () => { if (state === 'held') mouse.touch(); else if (state === 'lies') [state, v, clock] = ['falls', 1.8, 0] },
    }),
    body: `${LOCAL}\nfloat body(vec3 p) { return drum(local(p, J[0], J[1], J[2]), .03, .004, .002); }`,
    paint: `vec3 paint(vec3 p, inout vec3 n, inout float shine, inout vec3 light) { shine = 1.; float r = length(p); return vec3(.85, .55, .14) * (r > .024 && r < .026 ? .5 : 1.); }`,
  })
}
