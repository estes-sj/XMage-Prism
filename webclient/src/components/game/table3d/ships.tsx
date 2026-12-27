import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, ConeGeometry, CylinderGeometry, DoubleSide, GLSL3, Group, type IUniform, Mesh, RawShaderMaterial, RingGeometry, SphereGeometry, Vector3 } from 'three'
import { onWake } from '../arena/stir'

/*
 * What passes the windows of the star deck: a banded world with rings, freighters and couriers on their way, and now and then two
 * small ships that chase or two large ones that trade fire. All of them are designs of our own. They keep well away from the glass,
 * and the room's frames hide them like anything else. Room units; a ship's own nose points along z.
 */
type V3 = [number, number, number]
const TEAL: V3 = [0.25, 0.95, 0.9], AMBER: V3 = [1, 0.6, 0.22]
const HULL: V3 = [0.56, 0.57, 0.56], DARK: V3 = [0.12, 0.14, 0.17], BRASS: V3 = [0.62, 0.42, 0.2]

/** collects painted parts into one mesh; `lit` 1 shines by itself, 2 is a hull with lit windows */
function yard() {
  const at: number[] = [], paint: number[] = [], lit: number[] = []
  const add = (g: BufferGeometry, color: V3, glow = 0) => {
    const p = (g.index ? g.toNonIndexed() : g).getAttribute('position')
    for (let i = 0; i < p.count; i++) at.push(p.getX(i), p.getY(i), p.getZ(i)), paint.push(...color), lit.push(glow)
    g.dispose()
  }
  const box = (w: number, h: number, l: number, [x, y, z]: V3, color: V3, glow = 0) => add(new BoxGeometry(w, h, l).translate(x, y, z), color, glow)
  /** a tube along the ship from `z`, `from` wide at its back and `to` at its front */
  const hull = (from: number, to: number, l: number, [x, y, z]: V3, color: V3, glow = 0, sides = 10, flat = 1) =>
    add(new CylinderGeometry(to, from, l, sides).rotateX(Math.PI / 2).scale(1, flat, 1).translate(x, y, z + l / 2), color, glow)
  /** a thin plate between four corners, on both sides of the ship */
  const plate = (q: V3[], thick: number, color: V3, glow = 0) => {
    for (const s of [1, -1]) {
      const v: number[] = [], up = q.map(([x, y, z]) => [x * s, y + thick / 2, z]), low = q.map(([x, y, z]) => [x * s, y - thick / 2, z])
      const face = (a: number[], b: number[], c: number[], d: number[]) => v.push(...a, ...b, ...c, ...a, ...c, ...d)
      face(up[0], up[1], up[2], up[3])
      face(low[3], low[2], low[1], low[0])
      for (let i = 0; i < 4; i++) face(low[i], low[(i + 1) % 4], up[(i + 1) % 4], up[i])
      add(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(v), 3)), color, glow)
    }
  }
  const done = () => {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
    g.setAttribute('paint', new BufferAttribute(new Float32Array(paint), 3))
    g.setAttribute('lit', new BufferAttribute(new Float32Array(lit), 1))
    return g
  }
  return { box, hull, plate, add, done }
}

/** a freighter: a long spine with drums of cargo around it, a lantern-lit bridge in front */
function freighter() {
  const y = yard()
  y.box(0.3, 0.3, 8, [0, 0, 0], DARK)
  const drums: V3[] = [[0.42, 0.2, 0.12], [0.2, 0.34, 0.36], [0.5, 0.42, 0.28], [0.3, 0.33, 0.36]]
  for (let row = 0; row < 5; row++)
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4
      y.hull(0.4, 0.4, 1.02, [Math.cos(a) * 0.62, Math.sin(a) * 0.62, -2.9 + row * 1.16], drums[(row * 3 + k * k) % 4], 0, 12)
    }
  for (let row = 0; row < 6; row++) y.box(2, 0.1, 0.09, [0, 0, -2.96 + row * 1.16], BRASS), y.box(0.1, 2, 0.09, [0, 0, -2.96 + row * 1.16], BRASS)
  y.hull(0.8, 0.95, 0.5, [0, 0, 3], HULL, 2, 8)
  y.hull(0.95, 0.35, 1.5, [0, 0, 3.5], HULL, 2, 8)
  y.box(0.5, 0.34, 0.7, [0, 0.86, 3.5], HULL, 2)
  y.box(1.7, 1.2, 0.9, [0, 0, -3.7], HULL, 2)
  for (const x of [-0.55, 0, 0.55]) y.hull(0.32, 0.22, 0.5, [x, 0, -4.6], DARK), y.hull(0.24, 0.24, 0.06, [x, 0, -4.64], AMBER, 1)
  return y.done()
}

/** a courier: a slim body between two wings that droop like a ray's, brass along their edges */
function courier() {
  const y = yard()
  y.hull(0.34, 0.5, 1.7, [0, 0, -1.9], HULL, 2, 12, 0.7)
  y.hull(0.5, 0.42, 1.6, [0, 0, -0.2], HULL, 2, 12, 0.7)
  y.hull(0.42, 0.05, 1.5, [0, 0, 1.4], HULL, 0, 12, 0.7)
  y.plate([[0.3, 0, 1.2], [1.5, 0.12, 0.3], [1.5, 0.12, -1.5], [0.3, 0, -1.5]], 0.14, HULL)
  y.plate([[1.5, 0.12, 0.3], [2.7, -0.22, -0.9], [2.7, -0.22, -1.7], [1.5, 0.12, -1.5]], 0.1, [0.3, 0.38, 0.42])
  y.plate([[2.7, -0.22, -0.9], [3.2, -0.62, -1.9], [3.2, -0.62, -2.3], [2.7, -0.22, -1.7]], 0.07, HULL)
  y.plate([[0.3, 0.02, 1.26], [1.5, 0.14, 0.36], [1.5, 0.14, 0.26], [0.3, 0.02, 1.16]], 0.17, BRASS)
  y.plate([[0.5, 0.05, -1.5], [1.4, 0.12, -1.5], [1.4, 0.12, -1.58], [0.5, 0.05, -1.58]], 0.09, TEAL, 1)
  y.box(0.07, 0.75, 0.8, [0, 0.55, -1.5], BRASS)
  y.box(0.26, 0.1, 0.55, [0, 0.33, 0.7], TEAL, 1)
  y.hull(0.26, 0.26, 0.08, [0, 0, -1.96], TEAL, 1)
  return y.done()
}

/** a small fast one: a dart with blades that sweep forward and a keel below */
function dart(glow: V3, coat: V3) {
  const y = yard()
  y.hull(0.2, 0.26, 0.8, [0, 0, -0.9], coat, 0, 6)
  y.hull(0.26, 0.02, 1.4, [0, 0, -0.1], coat, 0, 6)
  y.plate([[0.18, 0, 0], [1.15, 0.2, 0.75], [1.2, 0.2, 0.5], [0.18, 0, -0.75]], 0.06, coat)
  y.plate([[1.1, 0.2, 0.9], [1.24, 0.2, 0.9], [1.24, 0.2, -0.1], [1.1, 0.2, -0.1]], 0.1, DARK)
  y.box(0.05, 0.6, 0.5, [0, -0.36, -0.55], DARK)
  y.box(0.14, 0.08, 0.34, [0, 0.21, 0.2], glow, 1)
  y.hull(0.17, 0.17, 0.06, [0, 0, -0.95], glow, 1)
  return y.done()
}

const rnd = (n: number, k: number) => { const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s) }
const ease = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k) }
export type Pass = 'freighter' | 'courier' | 'chase' | 'duel'
/** every `EACH` seconds something may pass; most of the time the windows are empty */
const EACH = 30
const LASTS: Record<Pass, number> = { freighter: 24, courier: 13, chase: 13, duel: 19 }
const ROUND: (Pass | null)[] = ['freighter', 'chase', 'courier', null, 'duel', 'courier', null, 'chase']

/** what passes at a time of the clock, and how long it has been there; a great hit at the table sends a chase at once (`called`) */
export function passNow(t: number, called = -1e9): { kind: Pass; e: number; n: number } | null {
  if (t >= called && t < called + LASTS.chase) return { kind: 'chase', e: t - called, n: Math.floor(called) }
  const n = Math.floor(t / EACH), e = t - n * EACH, kind = ROUND[n % ROUND.length]
  // one that was on its way does not come back in the middle of the picture after a called chase
  return kind && e < LASTS[kind] && n * EACH > called ? { kind, e, n } : null
}

/** whether this one goes below the deck, where the glass in the floor shows it from above */
export const goesUnder = (n: number) => rnd(n, 2) < 0.6
/** along one side below the glass in the floor (`u` 0 to 1), then up in front of the window */
const under = (out: Vector3, x: number, u: number) => {
  const z = 44 - 122 * u
  return out.set(x, -17 + 27 * ease((-z - 8) / 46), z)
}

/** where a ship is: `who` 0 leads, 1 follows or comes the other way. The deck's middle is near [0, 0, 0], the glass ten away. */
export function wayOf(kind: Pass, who: number, e: number, n: number, out = new Vector3()): Vector3 {
  const s = rnd(n, 1) < 0.5 ? 1 : -1, r = rnd(n, 3), low = goesUnder(n)
  if (kind === 'freighter') {
    const u = e / LASTS.freighter
    if (low) return under(out, s * 12.5, u)
    return out.set(s * (76 - 152 * u), 5 + 8 * u + 3 * r, -46 - 8 * r - 6 * Math.sin(u * Math.PI))
  }
  if (kind === 'courier') {
    const u = e / LASTS.courier
    if (low) return under(out, s * (12 + 2 * Math.sin(u * 5)), u)
    return out.set(s * (56 - 112 * u), 4 + 11 * u * u + 4 * r, -30 + 9 * Math.cos(u * Math.PI))
  }
  if (kind === 'chase') {
    const u = (e - who * 0.95) / (LASTS.chase - 1.5), w = 1 + 0.35 * who
    if (low) {
      under(out, s * 12 + 2.2 * Math.sin(u * 11 * w + r * 6), u)
      out.y += 1.6 * Math.sin(u * 14 * w + r * 3)
      return out
    }
    return out.set(s * (54 - 108 * u) + 2 * Math.sin(u * 9 + who), 6 + 4 * u + 3.2 * Math.sin(u * 11 * w + r * 6), -29 - 7 * Math.sin(u * Math.PI) + 3 * Math.cos(u * 13 + who * 2))
  }
  const u = e / LASTS.duel, side = who ? -1 : 1
  // below, one on each side of the deck: they fire across under the table
  if (low) return out.set(side * s * 12, -17 + side, side * (52 - 104 * u))
  return out.set(s * side * (62 - 124 * u), 6 + 4 * u + side * 1.2, -44 - side * 7 + 5 * Math.sin(u * Math.PI))
}

export type Shot = { from: number; at: number; hit: boolean; warm: boolean }
const FLIGHT = 0.42
/** the shots of a fight: who fires, when, and whether it lands on a shield. Short bursts, with rests between them. */
export function shotsOf(kind: Pass, n: number): Shot[] {
  if (kind !== 'chase' && kind !== 'duel') return []
  const out: Shot[] = [], [first, last, gap] = kind === 'chase' ? [3.2, 9.4, 1.9] : [6.2, 12.6, 1.5]
  for (let b = 0; first + b * gap < last; b++) {
    const from = kind === 'chase' ? 1 : b % 2
    for (let i = 0; i < 3; i++) out.push({ from, at: first + b * gap + i * 0.17, hit: i === 2 && rnd(n + b, 5) > 0.35, warm: from === 1 })
  }
  return out
}

const VERTEX = `precision highp float; uniform mat4 modelMatrix, modelViewMatrix, projectionMatrix; in vec3 position, paint; in float lit; out vec3 own, on, c; flat out float glow;
void main() { own = position; c = paint; glow = lit; on = mat3(modelMatrix) * position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`
// a far sun from the upper left, a little teal from the gas behind, plates and rows of windows
const FRAGMENT = `precision highp float; in vec3 own, on, c; flat in float glow; out vec4 o; uniform float dim, seen;
float h1(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
void main() { if (glow > .5 && glow < 1.5) { o = vec4(mix(c, vec3(1), .35) * dim, seen); return; }
  vec3 n = normalize(cross(dFdx(on), dFdy(on))); float sun = max(0., dot(n, normalize(vec3(-.45, .8, .5)))), back = max(0., dot(n, normalize(vec3(.6, -.3, -.6))));
  vec3 e = abs(fract(own * vec3(3.1, 3.1, 2.3) + .5 * step(.5, fract(own.z * 1.15))) - .5); float seam = smoothstep(.5, .46, max(e.x, e.z)); vec3 k = c * (.9 + .18 * h1(floor(own * vec3(6.2, 6.2, 4.6)) + 7.)) * (.62 + .38 * seam) * (vec3(.13, .16, .2) + vec3(1.15, 1.06, .95) * sun + vec3(.05, .28, .32) * back);
  if (glow > 1.5) { vec3 q = own * vec3(9., 9., 8.); vec3 f = abs(fract(q) - .5); k += vec3(1., .78, .45) * step(.72, h1(floor(q) + 3.)) * step(max(f.y, f.z), .24) * .8; }
  o = vec4(pow(k, vec3(.8)) * dim, seen); }`
const GLOW_F = `precision highp float; in vec3 own, on, c; flat in float glow; out vec4 o; uniform float dim, seen; uniform vec3 color; uniform float shape;
void main() { float a = shape < .5 ? 1. - smoothstep(.0, 1., length(own.xy)) * .5 : shape < 1.5 ? pow(1. - clamp(-own.z, 0., 1.), 2.) * .4 : .07 + .5 * smoothstep(.35, 1., own.z); o = vec4(mix(color, vec3(1), shape < .5 ? .5 : .12) * a * dim, 1.) * seen; }`
const WORLD_F = `precision highp float; in vec3 own, on, c; flat in float glow; out vec4 o; uniform float dim, seen, ring;
float h(float x) { return fract(sin(x * 91.7) * 43758.5); } float ns(float x) { float i = floor(x), f = fract(x); return mix(h(i), h(i + 1.), f * f * (3. - 2. * f)); }
void main() { vec3 sun = normalize(vec3(-.6, .55, .6)), k; float a = 1.;
  if (ring > .5) { float r = length(own.xy); a = (.25 + .75 * ns(r * 26.)) * smoothstep(1.3, 1.36, r) * smoothstep(1.95, 1.85, r) * (1. - .85 * smoothstep(.05, .0, abs(r - 1.66))) * .62; k = mix(vec3(.62, .5, .36), vec3(.45, .55, .55), ns(r * 9.)); }
  else { vec3 n = normalize(on); float y = own.y + .02 * sin(own.x * 7. + own.y * 20.) + .012 * sin(own.x * 17.), b = ns(y * 9. + 3.) * .6 + ns(y * 27.) * .4; k = mix(vec3(.05, .17, .2), vec3(.62, .5, .33), smoothstep(.3, .72, b)); float l = max(0., dot(n, sun)); k *= .015 + 1.05 * pow(l, .8); k += vec3(.1, .4, .42) * pow(1. - abs(n.z), 3.) * l * .6; }
  o = vec4(pow(k, vec3(.85)) * dim, a); }`

const SHOTS = 6
const [at, next, there, gun] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()]

export function Ships({ uniforms, live }: { /** the room's own: how dim it is */ uniforms: Record<string, IUniform>; live: boolean }) {
  const made = useMemo(() => {
    const own = (fragment: string, more: Record<string, IUniform>, glows = false) => new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERTEX, fragmentShader: fragment, side: DoubleSide, transparent: glows, depthWrite: !glows, ...(glows ? { blending: AdditiveBlending } : {}), uniforms: { dim: uniforms.dim, seen: { value: 1 }, ...more } })
    const body = own(FRAGMENT, {}), all = new Group()
    const thing = (g: BufferGeometry, look: RawShaderMaterial, order: number) => {
      const m = new Mesh(g, look)
      m.renderOrder = order
      m.frustumCulled = false
      m.raycast = () => {}
      m.visible = false
      all.add(m)
      return m
    }
    // before the sky (-2), which then fills only what is still free; what glows comes after it
    const ships = { freighter: thing(freighter(), body, -2.5), courier: thing(courier(), body, -2.5), other: thing(courier(), body, -2.5), chased: thing(dart(TEAL, [0.42, 0.47, 0.5]), body, -2.5), hunter: thing(dart(AMBER, [0.36, 0.13, 0.09]), body, -2.5) }
    const glow = (color: V3, shape: number) => own(GLOW_F, { color: { value: new Vector3(...color) }, shape: { value: shape } }, true)
    const bolt = new CylinderGeometry(1, 1, 1, 6).rotateX(Math.PI / 2), shell = new SphereGeometry(1, 20, 14), trail = new ConeGeometry(1, 1, 10, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -0.5).scale(1, 1, 1)
    const bolts = Array.from({ length: SHOTS }, (_, i) => thing(bolt, glow(i % 2 ? AMBER : TEAL, 0), -1.5))
    const shields = [TEAL, AMBER].map((c) => thing(shell, glow(c, 2), -1.5))
    const trails = [TEAL, AMBER].map((c) => thing(trail, glow(c, 1), -1.5))
    const world = thing(new SphereGeometry(1, 48, 32), own(WORLD_F, { ring: { value: 0 } }), -2.4)
    const rings = thing(new RingGeometry(1.3, 1.95, 96), own(WORLD_F, { ring: { value: 1 } }, true), -1.8)
    ;(rings.material as RawShaderMaterial).blending = 1
    world.position.set(-52, 4, -130)
    world.scale.setScalar(24)
    world.rotation.set(0.2, 0, 0.3)
    rings.position.copy(world.position)
    rings.scale.setScalar(24)
    rings.rotation.set(1.25, 0.3, 0)
    world.visible = rings.visible = true
    return { all, ships, bolts, shields, trails }
  }, [uniforms])
  useEffect(() => () => made.all.traverse((o) => { if (o instanceof Mesh) o.geometry.dispose(), (o.material as RawShaderMaterial).dispose() }), [made])
  const called = useMemo(() => ({ at: -1e9 }), [])
  useEffect(() => onWake(() => { const t = performance.now() / 1000; if (!passNow(t, called.at)) called.at = t }), [called])
  useFrame(() => {
    const { ships, bolts, shields, trails } = made
    const t = performance.now() / 1000, pass = live ? passNow(t, called.at) : null
    for (const m of [...Object.values(ships), ...bolts, ...shields, ...trails]) m.visible = false
    if (!pass) return
    const { kind, e, n } = pass
    const crew = kind === 'freighter' ? [ships.freighter] : kind === 'courier' ? [ships.courier] : kind === 'chase' ? [ships.chased, ships.hunter] : [ships.courier, ships.other]
    crew.forEach((m, who) => {
      wayOf(kind, who, e, n, at)
      wayOf(kind, who, e + 0.15, n, next)
      wayOf(kind, who, e + 0.45, n, there)
      m.visible = true
      m.position.copy(at)
      m.lookAt(m.parent!.localToWorld(gun.copy(next)))
      // it leans into its turns; the hunted one also rolls
      const bend = there.sub(next).sub(next.clone().sub(at).multiplyScalar(2)), lean = Math.max(-1, Math.min(1, bend.dot(gun.set(1, 0, 0).applyQuaternion(m.quaternion)) * (kind === 'chase' ? 5 : 1.5)))
      m.rotateZ(-lean + (kind === 'chase' && !who ? Math.PI * 2 * ease((e - 6.6) / 1.1) : 0))
      // below the deck a whole ship has to fit into the glass
      const far = !goesUnder(n) ? 1 : kind === 'chase' ? 0.9 : 0.68
      m.scale.setScalar((kind === 'chase' ? 1.5 : kind === 'duel' ? 1.35 : 1.2) * far)
      if (kind === 'freighter') return
      const tail = trails[kind === 'chase' ? who : 0]
      if (kind === 'duel' && who) return
      tail.visible = true
      tail.position.copy(at)
      tail.quaternion.copy(m.quaternion)
      tail.translateZ((kind === 'chase' ? -1.4 : -2.4) * far)
      tail.scale.set(0.2 * far, 0.2 * far, (kind === 'chase' ? 4.5 : 3.2) * far)
    })
    let used = 0
    for (const shot of shotsOf(kind, n)) {
      const u = (e - shot.at) / FLIGHT, to = 1 - shot.from
      if (u < 0 || u > 2.4) continue
      wayOf(kind, shot.from, shot.at, n, gun)
      wayOf(kind, to, shot.at + FLIGHT, n, there)
      // one that misses goes past, and on
      if (!shot.hit) there.y += rnd(shot.at, 7) < 0.5 ? 1.7 : -1.7
      if (u < (shot.hit ? 1 : 1.9)) {
        const b = bolts.find((m, i) => !m.visible && i % 2 === (shot.warm ? 1 : 0))
        if (b && used++ < SHOTS) {
          b.visible = true
          b.position.lerpVectors(gun, there, u)
          b.lookAt(b.parent!.localToWorld(there.clone().sub(gun).add(b.position)))
          b.scale.set(...(goesUnder(n) ? [0.1, 0.1, 1.8] : [0.075, 0.075, 2]) as V3)
        }
      } else if (shot.hit) {
        const s = shields[to]
        s.visible = true
        s.position.copy(crew[to].position)
        s.lookAt(s.parent!.localToWorld(gun.clone()))
        const wide = (kind === 'chase' ? 2.2 : 4.4) * (goesUnder(n) ? 0.8 : 1)
        s.scale.set(wide, wide * 0.7, wide)
        ;(s.material as RawShaderMaterial).uniforms.seen.value = (2.4 - u) / 1.4
      }
    }
  })
  return <primitive object={made.all} />
}
