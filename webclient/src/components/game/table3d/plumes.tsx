import { useEffect, useMemo } from 'react'
import { BufferAttribute, BufferGeometry, GLSL3, type IUniform, RawShaderMaterial, SphereGeometry } from 'three'
import type { SolidMark } from './solid'

/*
 * Lava that wells up out of a pool in a 3D room, as a body: a thick gout that swells, stands, and sinks back, with a few heavy
 * drops around it. It looks right from the side and from above; the flat picture has its own (arena/looks.ts, spout).
 */
const [AROUND, HIGH, DROPS] = [28, 26, 6]

/** Every plume in one mesh. `position`: around (x, z of a circle) and up (y) for the gout, a ball for a drop; `part`: 0 or the drop's number. */
export function gouts(marks: SolidMark[]) {
  const at: number[] = [], part: number[] = [], foot: number[] = [], who: number[] = []
  const ball = new SphereGeometry(1, 10, 8).toNonIndexed().getAttribute('position')
  marks.filter((m) => m.kind === 'spout').forEach((m, n) => {
    const from = part.length
    for (let i = 0; i < AROUND; i++)
      for (let j = 0; j < HIGH; j++)
        for (const [a, b] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) {
          const turn = ((i + a) / AROUND) * Math.PI * 2
          at.push(Math.cos(turn), (j + b) / HIGH, Math.sin(turn))
          part.push(0)
        }
    for (let d = 1; d <= DROPS; d++) for (let i = 0; i < ball.count; i++) at.push(ball.getX(i), ball.getY(i), ball.getZ(i)), part.push(d)
    const [a, b] = m.at
    for (let i = from; i < part.length; i++) foot.push((a[0] + b[0]) / 2, a[2], -a[1]), who.push((n * 0.618 + 0.21) % 1, m.speed ?? 1)
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
  g.setAttribute('part', new BufferAttribute(new Float32Array(part), 1))
  g.setAttribute('foot', new BufferAttribute(new Float32Array(foot), 3))
  g.setAttribute('who', new BufferAttribute(new Float32Array(who), 2))
  return g
}

const NOISE = `float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float h3(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0, 1);
  return mix(mix(mix(h3(i), h3(i + e.yxx), f.x), mix(h3(i + e.xyx), h3(i + e.yyx), f.x), f.y), mix(mix(h3(i + e.xxy), h3(i + e.yxy), f.x), mix(h3(i + e.xyy), h3(i + 1.), f.x), f.y), f.z); }`
const VERTEX = `precision highp float; uniform mat4 modelViewMatrix, projectionMatrix; uniform mat3 normalMatrix; uniform float t, reach; uniform vec4 poke[4];
in vec3 position, foot; in float part; in vec2 who; out vec3 on, n, seen; out float up; flat out float age;
${NOISE}
float tall, swell, seed;
vec3 gout(vec2 way, float s) { float lump = n3(vec3(way * 1.4, s * 2.6 - t * 1.1) + seed * 17.) - .5, thin = n3(vec3(way * .5, s * 2. - t * .8) + seed * 31.);
  float r = (.42 * pow(1. - s, 5.) + .2 + .15 * smoothstep(.45, .85, s)) * (.8 + .4 * thin + 1.1 * lump * (.4 + s)) * sqrt(max(0., 1. - pow(max(0., s - .72) / .28, 2.))) * swell;
  vec2 lean = (vec2(h1(vec2(seed, 1.)), h1(vec2(seed, 2.))) - .5) * .7 * s * s * tall * .5;
  return vec3(way.x * r + lean.x, s * (tall + .32 * swell) - .06, way.y * r + lean.y); }
void main() { float w = t * .15 * who.y + who.x * 7., e = fract(w) / .5; seed = h1(vec2(floor(w), who.x));
  if (e > 1.) for (int i = 0; i < 4; i++) if (poke[i].w < 3.2 && distance(foot, poke[i].xyz) < .8) e = poke[i].w / 3.2; age = e; // a click sends one up up = position.y; on = n = seen = vec3(0);
  if (e > 1. || -(modelViewMatrix * vec4(foot, 1.)).z < reach * .5) { gl_Position = vec4(2., 2., 2., 1.); return; }
  tall = (1.35 + .8 * seed) * smoothstep(.06, .36, e) * (1. - smoothstep(.44, .9, e)); swell = smoothstep(0., .16, e) * (1. - smoothstep(.8, 1., e)); vec3 p;
  if (part < .5) { vec2 a = position.xz, b = normalize(a + vec2(-a.y, a.x) * .08); float s = position.y; p = gout(a, s);
    vec3 du = gout(b, s) - p, dv = s > .95 ? p - gout(a, s - .03) : gout(a, s + .03) - p; n = cross(dv, du); n = length(n) < 1e-6 ? vec3(0, 1, 0) : normalize(n); }
  else { // a heavy drop in its own low arc
    float b = h1(vec2(seed, part)), c = h1(vec2(part, seed + 3.)), T = (e - .2 - .035 * part) * 2.; vec3 V = vec3(cos(part * 2.4 + seed * 6.), 0., sin(part * 2.4 + seed * 6.)) * (.5 + .6 * b); V.y = 3.6 + 1.6 * c;
    vec3 at = V * T - vec3(0, 6.6 * T * T, 0); if (T < 0. || at.y < -.12) { gl_Position = vec4(2., 2., 2., 1.); return; } p = at + position * vec3(1., 1.18, 1.) * (.06 + .09 * b * c + .02 * b); n = position; up = .5; }
  on = p * 1.6 + vec3(seed * 40., -t * .9, 0.); vec4 v = modelViewMatrix * vec4(foot + p, 1.); n = normalMatrix * n; seen = v.xyz; gl_Position = projectionMatrix * v; }`
const FRAGMENT = `precision highp float; uniform float dim; in vec3 on, n, seen; in float up; flat in float age; out vec4 o;
${NOISE}
float fbm(vec3 p) { return .55 * n3(p) + .3 * n3(p * 2.1 + 5.) + .15 * n3(p * 4.3 + 9.); }
// white-hot where it is thick, dark crust where it cools
void main() { float face = abs(dot(normalize(n), normalize(-seen))), skin = fbm(on * vec3(2.6, 1.5, 2.6) + 1.5 * fbm(on * 1.6));
  float hot = clamp(.16 + .42 * face - .34 * age + 2.5 * (skin - .5), 0., 1.2) * mix(.45, 1., smoothstep(0., .2, up));
  vec3 c = mix(vec3(.09, .012, .006), vec3(1.05, .1, .008), smoothstep(.02, .36, hot)); c = mix(c, vec3(2.4, .55, .05), smoothstep(.36, .75, hot)); c = mix(c, vec3(3.4, 1.5, .34), smoothstep(.8, 1.15, hot));
  c *= .55 + .45 * face; o = vec4(pow(clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.), vec3(1. / 2.2)) * dim, 1.); }`

export function Plumes({ marks, uniforms }: { marks: SolidMark[]; /** the room's own: its clock, how dim it is, how far the table is */ uniforms: Record<string, IUniform> }) {
  const made = useMemo(
    () => ({ body: gouts(marks), look: new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { t: uniforms.t, dim: uniforms.dim, reach: uniforms.reach, poke: uniforms.poke } }) }),
    [marks, uniforms],
  )
  useEffect(() => () => (made.body.dispose(), made.look.dispose()), [made])
  return <mesh geometry={made.body} material={made.look} frustumCulled={false} raycast={() => null} />
}
