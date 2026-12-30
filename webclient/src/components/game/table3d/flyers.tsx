import { useEffect, useMemo } from 'react'
import { BufferAttribute, BufferGeometry, ConeGeometry, DoubleSide, GLSL3, type IUniform, RawShaderMaterial, SphereGeometry } from 'three'

/*
 * What flies through a 3D room has a body, so it looks right from the side and from above: bats in the graveyard, and the
 * library's books on their way back to the shelves. They circle around the table, not over it.
 * A creature's own axes: x along its right wing (-1 to 1), y up, z back.
 */
export type Flyer = 'bats' | 'books'
const COUNT = { bats: 8, books: 5 }
const WRIST = 0.38
const mix = (a: number, b: number, k: number) => a + (b - a) * k

const book = (kind: Flyer) => kind === 'books'
/** a number of its own for each flyer, 0 to 1 */
const own = (n: number) => (n * 0.618 + 0.13) % 1
/** Where each of them is, in the room's axes, as VERTEX has it: `t` with the seconds they hurried ahead, `high` how far they were scared up. */
export function flying(kind: Flyer, t: number, high = 0): [number, number, number][] {
  return Array.from({ length: COUNT[kind] }, (_, n) => {
    const r = own(n)
    const a = t * (book(kind) ? 0.13 : 0.3) + n * (book(kind) ? 1.257 : 0.52) + r * 0.4
    const w = 1 + 0.07 * Math.sin(a * 2.7 + r * 40) + 0.05 * Math.sin(a * 4.3 + n)
    return [Math.cos(a) * 8.5 * w, 2.5 + 0.6 * Math.sin(a * 3.1 + r * 20) + 0.5 * r + high, 0.7 + Math.sin(a) * 6.2 * w]
  })
}

/** A bat's wing at `s` of its length: its front edge, and the back edge with an arch from finger to finger. */
export function wingAt(s: number): [number, number] {
  const front = s < WRIST ? mix(-0.1, -0.34, s / WRIST) : mix(-0.34, 0.14, ((s - WRIST) / (1 - WRIST)) ** 1.35)
  const ends = [[0, 0.3], [0.3, 0.4], [0.56, 0.42], [0.8, 0.34], [1, 0.14]]
  const i = Math.max(0, ends.findIndex(([at]) => s <= at) - 1)
  const k = (s - ends[i][0]) / (ends[i + 1][0] - ends[i][0])
  return [front, Math.max(front, mix(ends[i][1], ends[i + 1][1], k) - 0.46 * k * (1 - k) * (1 - 0.45 * s))]
}

/** Every flyer in one mesh. `part`: 0 body, 1 wing or cover, 2 pages; `who`: its number and a random one. */
export function flock(kind: Flyer) {
  const at: number[] = [], part: number[] = [], who: number[] = []
  const strip = (n: number, of: number, edge: (s: number) => [number, number], lift = 0, reach = 1) => {
    for (const side of [-1, 1])
      for (let i = 0; i < n; i++)
        for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
          const s = (i + a) / n
          at.push(side * s * reach, lift, edge(s)[b])
          part.push(of)
        }
  }
  const solid = (g: BufferGeometry) => {
    const p = g.toNonIndexed().getAttribute('position')
    for (let i = 0; i < p.count; i++) at.push(p.getX(i), p.getY(i), p.getZ(i)), part.push(0)
    g.dispose()
  }
  for (let n = 0; n < COUNT[kind]; n++) {
    const from = part.length
    if (kind === 'bats') {
      strip(20, 1, wingAt)
      solid(new SphereGeometry(1, 10, 8).scale(0.1, 0.09, 0.24).translate(0, 0, 0.04))
      solid(new SphereGeometry(1, 10, 8).scale(0.085, 0.08, 0.1).translate(0, 0.02, -0.24))
      for (const x of [-0.05, 0.05]) solid(new ConeGeometry(0.035, 0.12, 6).translate(x, 0.12, -0.25))
    } else {
      strip(6, 1, () => [-0.62, 0.62])
      strip(6, 2, () => [-0.56, 0.56], 0.05, 0.92)
    }
    for (let i = from; i < part.length; i++) who.push(n, own(n))
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
  g.setAttribute('part', new BufferAttribute(new Float32Array(part), 1))
  g.setAttribute('who', new BufferAttribute(new Float32Array(who), 2))
  return g
}

const VERTEX = `precision highp float; uniform mat4 modelViewMatrix, projectionMatrix; uniform float t, reach, book; uniform vec4 fled; // the seconds they hurried ahead, how high they were scared, who was clicked and how far it has rolled over
in vec3 position; in float part; in vec2 who; out vec3 own, seen; flat out float of; flat out float r;
// around the table: its sides, the far wall, and behind your seat
vec3 path(float at) { float a = at * (book > .5 ? .13 : .3) + who.x * (book > .5 ? 1.257 : .52) + who.y * .4, w = 1. + .07 * sin(a * 2.7 + who.y * 40.) + .05 * sin(a * 4.3 + who.x);
  return vec3(cos(a) * 8.5 * w, 2.5 + .6 * sin(a * 3.1 + who.y * 20.) + .5 * who.y + fled.y, .7 + sin(a) * 6.2 * w); }
void main() { own = position; of = part; r = who.y;
  float now = t + fled.x; vec3 P = path(now), next = path(now + .12), then = path(now + .24), f = normalize(next - P), up = normalize(vec3(0, 1, 0) + (then - 2. * next + P) * (book > .5 ? 30. : 22.)), side = normalize(cross(f, up)); up = cross(side, f);
  if (abs(who.x - fled.z) < .5) { float c = cos(fled.w), s = sin(fled.w); vec3 was = side; side = side * c + up * s; up = up * c - was * s; }
  float beat = now * (book > .5 ? 5. + 2. * r : 15. + 5. * r) + r * 40., s = abs(position.x); vec3 p = position;
  if (part > .5) {
    float rest = book > .5 ? 1. : .35 + .65 * smoothstep(-.5, .1, sin(t * .9 + r * 30.)); // a bat glides now and then
    float a = (book > .5 ? .35 + .55 * sin(beat) : .12 + .8 * sin(beat) * rest), bend = book > .5 ? 0. : (.5 * sin(beat - 1.1) - .2) * rest, fold = 1. - (book > .5 ? 0. : .2 * max(0., cos(beat)) * rest);
    float in_ = min(s, ${WRIST}), out_ = s - in_; vec2 q = vec2(cos(a), sin(a)) * in_ + vec2(cos(a + bend), sin(a + bend)) * out_; p = vec3(sign(position.x) * (q.x * fold + position.y * -sin(a)), q.y + position.y * cos(a), position.z); }
  float size = book > .5 ? .42 : .62 + .2 * r; P.y -= (book > .5 ? .05 : .07) * sin(beat);
  vec4 v = modelViewMatrix * vec4(P + (side * p.x + up * p.y - f * p.z) * size, 1.); seen = v.xyz; gl_Position = projectionMatrix * v;
  // one that is much nearer than the table would only hide it
  if (-(modelViewMatrix * vec4(P, 1.)).z < reach * .56) gl_Position = vec4(2., 2., 2., 1.); }`

const FRAGMENT = `precision highp float; uniform mat4 viewMatrix; uniform float dim, book; in vec3 own, seen; flat in float of; flat in float r; out vec4 o;
float line(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
void main() { vec3 n = normalize(cross(dFdx(seen), dFdy(seen))), moon = mat3(viewMatrix) * normalize(vec3(-.5, 1., -.5)); float light = .35 + .65 * abs(dot(n, moon)); vec3 c;
  if (book > .5) { vec2 q = vec2(abs(own.x), own.z);
    if (of > 1.5) { c = vec3(.8, .7, .52); float row = smoothstep(.25, .1, abs(fract(q.y * 11.) - .5)) * step(.12, q.x) * step(q.x, .8) * step(abs(q.y), .46); c *= 1. - .45 * row; c *= .55 + .45 * smoothstep(0., .16, q.x); }
    else { c = r < .33 ? vec3(.34, .07, .05) : r < .66 ? vec3(.06, .16, .22) : vec3(.12, .2, .08); float gold = smoothstep(.035, .015, abs(max(q.x, abs(q.y) * 1.5) - .84)); c = mix(c, vec3(.75, .52, .2), gold); }
  } else if (of > .5) { vec2 q = vec2(abs(own.x), own.z), w = vec2(${WRIST}, -.34); float bone = min(line(q, vec2(0, -.1), w), min(min(line(q, w, vec2(.3, .4)), line(q, w, vec2(.56, .42))), min(line(q, w, vec2(.8, .34)), line(q, w, vec2(1., .14)))));
    c = mix(vec3(.045, .036, .05), vec3(.075, .058, .064), smoothstep(.03, .008, bone)); c *= .8 + .4 * smoothstep(.0, .2, bone);
  } else c = vec3(.075, .058, .06) * (.8 + .4 * fract(sin(dot(floor(own.xz * 60.), vec2(12.9, 78.2))) * 43758.5));
  c *= light * 1.5; o = vec4(pow(clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.), vec3(1. / 2.2)) * dim, 1.); }`

export function Flyers({ kind, uniforms }: { kind: Flyer; /** the room's own: its clock, how dim it is, how far the table is */ uniforms: Record<string, IUniform> }) {
  const made = useMemo(
    () => ({
      flock: flock(kind),
      look: new RawShaderMaterial({ glslVersion: GLSL3, side: DoubleSide, vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { t: uniforms.t, dim: uniforms.dim, reach: uniforms.reach, fled: uniforms.fled, book: { value: kind === 'books' ? 1 : 0 } } }),
    }),
    [kind, uniforms],
  )
  useEffect(() => () => (made.flock.dispose(), made.look.dispose()), [made])
  return <mesh geometry={made.flock} material={made.look} frustumCulled={false} raycast={() => null} />
}
