import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useState } from 'react'
import { create } from 'zustand'
import {
  AddEquation, BufferAttribute, BufferGeometry, CustomBlending, DepthTexture, DoubleSide, GLSL3, Group, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry, type IUniform, LinearFilter, LinearMipmapLinearFilter,
  Color, Matrix4, Mesh, NoColorSpace, OneFactor, OneMinusSrcColorFactor, OrthographicCamera, PerspectiveCamera, RawShaderMaterial, RedFormat, RepeatWrapping, Scene, type Texture, TextureLoader, UnsignedIntType, Vector2, Vector3, Vector4, WebGLRenderTarget, type WebGLRenderer,
} from 'three'
import { POKES } from '../arena/looks'
import { arenaUrl } from '../../../lib/looks'
import { askAdvice, foundMs } from '../../../lib/detailAdvice'
import { markQuads, ROOM_V, roomF, type SolidData, THIN } from './solid'

/**
 * Richer rooms: the light stays baked, and these add what a bake cannot show, because it depends on where you look from.
 * Only a room exported with SURFACE=1 has the textures for it (design/arenas/real.py). How much of it a computer gets
 * is found out by itself: a short test at first, then the pace the room really runs at.
 */
export const RICH = { surfaces: 'Surfaces that shine', mirror: 'Reflections', bloom: 'Glow', shafts: 'Light shafts and mist', grade: 'Color grading', plants: 'Grass' } as const
export type Rich = keyof typeof RICH
type On = Record<Rich, boolean>
export type Level = 'full' | 'light' | 'off'
const every = (on: boolean): On => ({ surfaces: on, mirror: on, bloom: on, shafts: on, grade: on, plants: on })
export const LEVELS: Record<Level, On> = { full: every(true), light: { ...every(true), mirror: false, shafts: false }, off: every(false) }
/** Nothing until the test is done; 'own': set by hand in the demo's trial panel, and left alone. */
export const useRich = create<On & { level: Level | 'own' | null }>(() => ({ ...LEVELS.off, level: null }))
export const setLevel = (level: Level) => useRich.setState({ ...LEVELS[level], level })

/** The level for a device that drew the test picture in `ms` (lib/detailAdvice.ts); undefined: it could not. */
export const levelFor = (ms: number | undefined): Level => (ms === undefined || ms > 14 ? 'off' : ms > 5 ? 'light' : 'full')

/** Watches the time between pictures; says when a level is too much: two seconds in a row under 22 a second. */
export function pacer() {
  let sum = 0
  let n = 0
  return (delta: number) => {
    // a pause is no slow picture: another tab, a room that stands still, a file that loads
    if (delta > 0.3) return (sum = n = 0), false
    sum += delta
    n++
    if (sum < 2) return false
    const slow = sum / n > 1 / 22
    sum = n = 0
    return slow
  }
}

/** the last line toward your seat where every room still has a whole floor: its mirror image begins here */
export const CUT = 6.7
type P3 = [number, number, number]
/** What a room needs beside its textures: where its great light comes from, its strength, the colors of shadow and light, the color of the mist, and where grass grows. */
interface Look { from: P3; sun: P3; /** where that light is seen in the sky */ disc: P3; mist: P3; sky: P3; shade: P3; light: P3; grows?: (x: number, z: number) => number }
const NIGHT: P3 = [0, 0, 0]
/** a room lit by its lamps alone: what hangs in its air, and the colors of its shadows and lights */
const indoors = (mist: P3, shade: P3, light: P3): Look => ({ from: [0, 10, -1], sun: NIGHT, disc: [0, 1, 0], mist: [mist[0] * 0.4, mist[1] * 0.4, mist[2] * 0.4], sky: [mist[0] * 0.25, mist[1] * 0.25, mist[2] * 0.25], shade, light })
const outdoors = (from: P3, sun: P3, mist: P3, sky: P3, shade: P3, light: P3, grows?: Look['grows'], disc = from): Look => ({ from, sun, disc, mist, sky, shade, light, grows })
const COOL: P3 = [0.92, 0.98, 1.1]
const WARM: P3 = [1.05, 1.0, 0.94]
/** Suns and moons stand where design/arenas has them, in this scene's axes: up is y, and z comes toward you. */
export const LOOKS: Record<string, Look> = {
  // no grass on the stage, the path, in the pond or under the tea house
  shrine: outdoors([-6, 13, -15], [0.65, 0.85, 1.3], [0.075, 0.1, 0.17], [0.018, 0.025, 0.055], [0.9, 0.97, 1.12], [1.06, 1.0, 0.94],
    (x, z) => (Math.abs(x) < 6.75 && z > -4.4 && z < 5.8) || (Math.abs(x) < 0.75 && z < -5) || (Math.abs(x) < 3.4 && z < -5 && z > -7.6) || ((x + 8.9) / 2.5) ** 2 + ((z - 0.7) / 4.8) ** 2 < 1 || (x > 6.9 && z > -4.6 && z < 3.4) ? 0 : 1, [-0.3, 0.3, -1]),
  // none on the slabs in the middle or in the pool
  grove: outdoors([-6, 14, -4], [0.65, 0.85, 0.65], [0.03, 0.07, 0.045], [0.005, 0.015, 0.01], [0.92, 1.02, 1.0], [1.03, 1.02, 0.94], (x, z) => (Math.hypot(x, z) < 6.2 || ((x + 7.3) / 2.7) ** 2 + ((z + 2.6) / 2.3) ** 2 < 1 ? 0 : 1)),
  graveyard: outdoors([-9, 15, -9], [0.6, 0.8, 1.2], [0.04, 0.06, 0.085], [0.008, 0.012, 0.022], [0.9, 0.98, 1.1], [1.02, 1.0, 0.96], (x, z) => (Math.abs(x) < 5.6 && z > -4.2 ? 0 : 1)),
  galleon: outdoors([-14, 17, -16], [0.9, 1.25, 1.85], [0.035, 0.055, 0.09], [0.01, 0.016, 0.033], [0.9, 0.97, 1.12], WARM),
  skytemple: outdoors([4.2, 9, -24], [1.5, 0.95, 0.5], [0.06, 0.045, 0.065], [0.09, 0.06, 0.08], [0.96, 0.95, 1.08], [1.06, 1.0, 0.92]),
  colosseum: outdoors([-20, 13, -6], [2.7, 1.6, 0.75], [0.12, 0.08, 0.05], [0.16, 0.12, 0.12], [0.97, 0.95, 1.06], [1.05, 1.0, 0.93]),
  stardeck: outdoors([-14, 13, -24], [0.5, 0.68, 0.85], [0.02, 0.05, 0.06], [0.004, 0.008, 0.016], [0.92, 1.0, 1.08], WARM),
  skyline: outdoors([-10, 18, -20], [0.4, 0.5, 0.8], [0.06, 0.035, 0.07], [0.035, 0.018, 0.035], [0.94, 0.95, 1.1], [1.05, 1.0, 0.97]),
  desert: outdoors([-9, 7.5, -7], [2.5, 1.5, 0.75], [0.13, 0.085, 0.055], [0.12, 0.09, 0.11], [0.97, 0.94, 1.08], [1.05, 1.0, 0.92]),
  blackspire: outdoors([3, 14, -20], [1.3, 0.42, 0.18], [0.035, 0.015, 0.011], [0.02, 0.007, 0.005], [0.96, 0.94, 1.06], [1.06, 0.98, 0.92]),
  sanctum: outdoors([-9, 12, -14], [0.22, 0.21, 0.34], [0.02, 0.015, 0.045], [0.008, 0.005, 0.02], [0.94, 0.95, 1.1], [1.03, 1.0, 1.0]),
  sunken: outdoors([-4, 16, -6], [0.55, 0.85, 0.9], [0.012, 0.06, 0.065], [0.006, 0.05, 0.06], [0.9, 1.02, 1.08], [1.0, 1.03, 1.0]),
  winterhold: outdoors([-8, 11, -13], [0.45, 0.6, 0.78], [0.06, 0.07, 0.09], [0.015, 0.018, 0.025], COOL, WARM),
  icehall: outdoors([-3, 14, -9], [0.16, 0.42, 0.42], [0.04, 0.09, 0.12], [0.012, 0.035, 0.05], [0.9, 1.0, 1.1], [0.99, 1.01, 1.03]),
  tavern: indoors([0.1, 0.065, 0.035], [0.97, 0.96, 1.05], WARM),
  manor: indoors([0.08, 0.055, 0.04], [0.95, 0.96, 1.08], WARM),
  library: indoors([0.07, 0.06, 0.045], [0.94, 0.98, 1.06], WARM),
  hoard: indoors([0.1, 0.07, 0.035], [0.96, 0.95, 1.06], [1.06, 1.01, 0.92]),
  foundry: indoors([0.07, 0.07, 0.08], [0.93, 0.98, 1.09], WARM),
  lavahall: indoors([0.12, 0.045, 0.02], [0.98, 0.93, 1.03], [1.06, 0.99, 0.92]),
}
const LAMPS = 8
const STEPS = 20

/** The spots grass stands on: [x, y, z, texture x, y, a random number] for each, on faces that lie low and look up. */
export function sow(mesh: BufferGeometry, lo: P3, size: P3, grows: (x: number, z: number) => number, many: number): Float32Array {
  const place = mesh.getAttribute('position').array
  const uv = mesh.getAttribute('uv').array
  const index = mesh.getIndex()!.array
  let seed = 7
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const at = (i: number): P3 => [0, 1, 2].map((k) => lo[k] + (place[i * 3 + k] / 65535) * size[k]) as P3
  const faces: [number, number][] = []
  let sum = 0
  for (let f = 0; f < index.length; f += 3) {
    const [a, b, c] = [at(index[f]), at(index[f + 1]), at(index[f + 2])]
    if (Math.max(a[1], b[1], c[1]) > 0.2 || Math.min(a[1], b[1], c[1]) < -0.2 || Math.abs(a[0]) > 16 || a[2] < -14) continue
    // twice the area seen from above; negative for a face that looks down
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
    if (up > 0.0005) faces.push([f, (sum += up)])
  }
  const out: number[] = []
  // tufts gather in patches; most tries fall between them
  const patch = (x: number, z: number) => Math.sin(x * 1.3 + 1.7 * Math.sin(z * 0.7)) * Math.sin(z * 1.1 + 1.9 * Math.sin(x * 0.6 + 2))
  for (let tries = 0; faces.length && out.length < many * 6 && tries < many * 12; tries++) {
    const r = random() * sum
    let [low, high] = [0, faces.length - 1]
    while (low < high) {
      const m = (low + high) >> 1
      if (faces[m][1] < r) low = m + 1
      else high = m
    }
    const f = faces[low][0]
    let [p, q] = [random(), random()]
    if (p + q > 1) [p, q] = [1 - p, 1 - q]
    const mix = (g: (i: number, k: number) => number, k: number) => g(index[f], k) * (1 - p - q) + g(index[f + 1], k) * p + g(index[f + 2], k) * q
    const [x, y, z] = [0, 1, 2].map((k) => lo[k] + (mix((i, j) => place[i * 3 + j], k) / 65535) * size[k])
    if (grows(x, z) * (0.25 + 1.1 * patch(x, z)) < random()) continue
    out.push(x, y, z, mix((i, j) => uv[i * 2 + j], 0) / 65535, mix((i, j) => uv[i * 2 + j], 1) / 65535, random())
  }
  return new Float32Array(out)
}

/** five blades from one root, each a bent strip that ends in a point: [side, height, blade] */
function tuft() {
  const p: number[] = []
  const index: number[] = []
  for (let b = 0; b < 5; b++) {
    const n = p.length / 3
    p.push(-1, 0, b, 1, 0, b, -0.8, 0.4, b, 0.8, 0.4, b, -0.45, 0.75, b, 0.45, 0.75, b, 0, 1, b)
    index.push(...[0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6].map((i) => i + n))
  }
  const g = new InstancedBufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3))
  g.setIndex(index)
  return g
}

const GRADE = `vec3 graded(vec3 d) { if (grade < .5) return d; float l = dot(d, vec3(.3, .59, .11)); vec3 s = d * d * (3. - 2. * d); d = mix(d, s, .32) * mix(shade, warm, smoothstep(.05, .6, l)); l = dot(d, vec3(.3, .59, .11)); return clamp(mix(vec3(l), d, 1.14), 0., 1.); }`

const GRASS_V = `precision highp float; uniform mat4 modelViewMatrix, projectionMatrix; uniform float t; uniform vec3 table; uniform sampler2D A, B; in vec3 position, root; in vec2 spot; in float seed; out vec3 light; out float up, tone_;
float hh(float n) { return fract(sin(n * 91.7) * 4375.5); }
void main() { float b = position.z, r = seed * 40. + b * 7.3, a = hh(r) * 6.283, h = (.13 + .2 * hh(r + 1.)) * (.7 + .6 * seed), lean = .25 + .75 * hh(r + 2.);
  vec2 way = vec2(cos(a), sin(a)); float bend = position.y * position.y * h; vec3 p = root; p.xz += way * (.05 * hh(r + 3.) + lean * bend) + vec2(-way.y, way.x) * position.x * .011;
  p.y += h * position.y * (1. - .25 * lean * position.y); p.xz += vec2(.6, .25) * bend * (.5 * sin(t * 1.1 + root.x * .8 + root.z * .5) + .22 * sin(t * 2.7 + root.x * 2.1 + r));
  light = pow(textureLod(A, spot, 3.).rgb, vec3(2.2)) * 4. + pow(textureLod(B, spot, 3.).rgb, vec3(2.2)) * 4.; up = position.y; tone_ = hh(r + 5.);
  if (abs(root.x) < table.x + .15 && root.z > table.y - .1) p = root; // none under the cards
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`
const GRASS_F = `precision highp float; uniform float dim, grade; uniform vec3 shade, warm; in vec3 light; in float up, tone_; out vec4 o; ${GRADE}
vec3 tone(vec3 x) { return pow(clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }
void main() { float l = dot(light, vec3(.3, .5, .2)); vec3 lit = mix(light, vec3(l), .35) * mix(vec3(.55, .95, .4), vec3(.95, 1., .45), tone_) * (.25 + 1.7 * up); o = vec4(graded(tone(lit * 1.6) * dim), 1.); }`

/** What a rich room's shader has beside the plain one. PASS 0 is the room itself, 1 what a floor mirrors, 2 only what glows. */
const HEAD = `in vec3 eye; uniform sampler2D N3, M3, D3, seen; uniform vec2 grain; uniform float surfaces, mirror, grade, petals; uniform vec4 lampAt[${LAMPS}]; uniform vec3 lampOf[${LAMPS}], sunTo, sunOf, shade, warm, sky; uniform vec2 screen;
${GRADE}
// how much of a light from l comes back to v from a surface that faces n
vec3 shine(vec3 n, vec3 v, vec3 l, float a, vec3 f0) { vec3 h = normalize(v + l); float nl = max(dot(n, l), 0.), nv = max(dot(n, v), .08), nh = max(dot(n, h), 0.), d = nh * nh * (a * a - 1.) + 1., k = a * .5;
  return a * a / (3.1416 * d * d) * .25 / ((nl * (1. - k) + k) * (nv * (1. - k) + k)) * nl * (f0 + (1. - f0) * pow(1. - max(dot(v, h), 0.), 5.)); }`
const LIGHT = `#if PASS == 0
  // still water in a light wind: four small waves, as the way their surface faces
  vec2 lap = vec2(0); for (int i = 0; i < 4; i++) { float q = float(i), w = 6. + q * 5.; vec2 way = vec2(cos(q * 2.4 + .6), sin(q * 2.4 + .6)); lap += way * cos(dot(at.xz, way) * w + t * (1.3 + q * .6) + 1.6 * ns(at.xz * .8 + q)) * (.055 - q * .008); }
  for (int i = 0; i < ${POKES}; i++) if (felt[i] == 1.) { vec2 d = at.xz - poke[i].xz; float l = length(d); lap += d / (l + .01) * rings(l, poke[i].w) * .3; } // a click makes rings
#endif
  vec3 mat_ = texture(M3, u).rgb;
#if PASS == 0
  // the bake holds a whole room in one picture: what it blurs of the floor comes from a picture of its own, turned as Blender lays it
  if (grain.x > 0.) { vec2 q = vec2(1. + was.z * grain.x, was.x * grain.x); vec3 fine = texture(D3, q).rgb, dull = textureLod(D3, q, grain.y).rgb; float on = step(abs(was.y), .012) * step(.8, texture(N3, u).y); /* only how bright, not which color: in dark wood one color channel is near nothing, and its ratio would speckle the floor green or blue */ const vec3 eyes = vec3(.3, .59, .11); c *= mix(1., clamp(pow(dot(fine, eyes) / max(dot(dull, eyes), .02), 2.2), .35, 2.2), on); }
#endif
#if PASS == 1
  if (at.y < .03) discard;
#elif PASS == 0
  { vec3 n = normalize(texture(N3, u).xyz * 2. - 1.), v = normalize(eye - at); float rough = clamp(mat_.r, .07, 1.), al = rough * rough, m = ss(.3, .7, mat_.g);
    if (dot(n, v) < 0.) n = normalize(n - v * dot(n, v) * 1.02);
    vec3 f0 = mix(vec3(.04), c / max(.04, max(c.r, max(c.g, c.b))), m); float lies = ss(.8, .95, n.y) * ss(.16, .06, abs(at.y)), wet = lies * ss(.16, .08, mat_.r);
    if (wet > .5) n = normalize(vec3(-lap.x, 1., -lap.y));
    if (surfaces > .5) { // the bake knows where a light does not reach
      float open = ss(.004, .12, dot(a, vec3(.3, .5, .2))), near = ss(.004, .12, dot(b, vec3(.3, .5, .2))); vec3 s = shine(n, v, sunTo, al, f0) * sunOf * open;
      for (int i = 0; i < ${LAMPS}; i++) { vec3 d = lampAt[i].xyz - at; float r = dot(d, d); if (r < 60.) s += shine(n, v, d / sqrt(r), al, f0) * lampOf[i] / (r + .15) * (lampAt[i].w > .5 ? k * near : open); }
      c += min(s, vec3(3.));
      // thin petals let the great light through from behind; lit paper is brightest where it is looked at straight
      float petal = petals * ss(1.12, 1.4, c.r / max(c.g, .001)) * ss(1., 1.25, c.b / max(c.g, .001)) * ss(1.2, 2.2, at.y);
      c += petal * c * sunOf * 2.2 * pow(max(dot(-v, sunTo), 0.), 3.); c *= mix(1., .72 + .42 * abs(dot(n, v)), ss(.05, .2, mat_.b)); }
    if (mirror > .5 && lies > 0. && rough < .75) { // a polished floor, still water
      vec2 q = n.xz * .05; if (wet > .5) q = lap * vec2(.09, .2);
      vec2 g = gl_FragCoord.xy / screen + q; float lod = rough * 5.2, far_ = rough * .05; vec4 r = vec4(0);
      for (int i = 0; i < 4; i++) { float j = (float(i) + h1(gl_FragCoord.xy)) / 4. - .5; r += textureLod(seen, g + vec2(j * far_ * .35, j * far_ * 2.4), lod); } r /= 4.;
      float f = (.05 + .95 * pow(1. - max(dot(normalize(mix(n, vec3(0, 1, 0), .7)), v), 0.), 3.2)) * mix(1., .55, ss(.1, .6, rough)); c = mix(c, r.rgb + sky * (1. - r.a), f * lies); }
  }
#endif`
const END = `
#if PASS == 0
  o = vec4(graded(tone(c) * dim), there);
#elif PASS == 1
  o = vec4(min(c, vec3(8.)), 1.);
#else
  o = vec4(min(c, vec3(6.)) * ss(.05, .5, mat_.b * 4.) + .25 * max(min(c, vec3(4.)) - 1.3, 0.), 1.);
#endif`

const FULL_V = 'in vec3 position; out vec2 uv; void main() { uv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }'
const FULL_F = 'precision highp float; in vec2 uv; out vec4 o; '
const DOWN_F = `${FULL_F} uniform sampler2D map; void main() { vec2 p = 1. / vec2(textureSize(map, 0)); o = texture(map, uv) * .5 + .125 * (texture(map, uv + p) + texture(map, uv - p) + texture(map, uv + vec2(p.x, -p.y)) + texture(map, uv + vec2(-p.x, p.y))); }`
const TENT = 'vec4 tent(sampler2D m, vec2 u) { vec2 p = 1. / vec2(textureSize(m, 0)); vec4 s = texture(m, u) * 4.; for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) if (i != 0 || j != 0) s += texture(m, u + p * vec2(i, j)) * (i == 0 || j == 0 ? 2. : 1.); return s / 16.; }'
const UP_F = `${FULL_F} uniform sampler2D map, more; ${TENT} void main() { o = texture(map, uv) + tent(more, uv); }`
/** Light in the air, a quarter of the picture's size: along each line of sight, how much of it the great light reaches, and each lamp's own halo. */
const AIR_F = `${FULL_F} uniform sampler2D depth, sunMap; uniform mat4 back, toSun; uniform vec3 eye, disc, sunOf, mist, table; uniform vec4 lampAt[${LAMPS}]; uniform vec3 lampOf[${LAMPS}]; uniform float t, reach, unit;
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
void main() { float d = texture(depth, uv).r; vec4 p = back * vec4(vec3(uv, d) * 2. - 1., 1.); p.xyz /= p.w; vec3 way = p.xyz - eye; float far = min(length(way), 36.); way = normalize(way); if (way.y < 0.) far = min(far, -eye.y / way.y); // the ground ends it where the picture of depth has none
  float a = max(dot(way, normalize(disc)), 0.), phase = .22 + .9 * pow(a, 5.) + .9 * pow(a, 30.), step_ = far / ${STEPS}., from = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); vec3 sum = vec3(0);
  for (int i = 0; i < ${STEPS}; i++) { vec3 q = eye + way * (float(i) + from) * step_; if (q.z > ${CUT.toFixed(1)}) q.z = 2. * ${CUT.toFixed(1)} - q.z;
    float thick = exp(-max(0., q.y) * .3) * (.4 + 1.1 * ns(q.xz * .4 + vec2(t * .05, q.y * .5))); // thin over the table, where one reads
    thick *= mix(.25, 1., smoothstep(table.x - 1., table.x + 1.5, abs(q.x)) + (1. - smoothstep(table.y - 1.5, table.y, q.z)));
    vec3 s = (toSun * vec4(q, 1.)).xyz * .5 + .5; float lit = s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1. ? 1. : step(s.z - .004, texture(sunMap, s.xy).r);
    sum += min(thick, 1.5) * (mist * .05 + sunOf * phase * lit * .25) * step_; }
  for (int i = 0; i < ${LAMPS}; i++) { if (lampAt[i].w < .5) continue; vec3 l = lampAt[i].xyz - eye; float b = dot(l, way), h = sqrt(max(dot(l, l) - b * b, .02)); sum += lampOf[i] * min(1., 3.2 / max(lampOf[i].r, .001)) /* a great fire's air is no thicker than a lantern's */ * .035 * smoothstep(.5, .62, length(l) * unit / reach) /* a lantern too near is not drawn, see CLEAR_VIEW */ * (atan((far - b) / h) + atan(b / h)) / h; }
  o = vec4(sum * .09, 1.); }`
const MIX_F = `${FULL_F} uniform sampler2D glow, air; uniform float bloom, shafts; ${TENT} void main() { vec3 c = vec3(0); if (bloom > .5) c += tent(glow, uv).rgb * .16; if (shafts > .5) c += tent(air, uv).rgb; o = vec4(pow(1. - exp(-c), vec3(.85)), 1.); }`

type Uniforms = Record<string, IUniform>
const raw = (uniforms: Uniforms, vertexShader: string, fragmentShader: string, more = {}) => new RawShaderMaterial({ glslVersion: GLSL3, uniforms, vertexShader, fragmentShader, ...more })
const picture = (more = {}) => new WebGLRenderTarget(8, 8, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, ...more })

/** what gives light by itself, and so glows and shows in a polished floor */
const BRIGHT = new Set(['fire', 'flame', 'arc', 'lava', 'crystal', 'pulse', 'flash', 'jelly'])

function build(room: SolidData, look: Look, [N, M, D]: Texture[], shared: Uniforms, marks: RawShaderMaterial) {
  const { head, mesh } = room
  const lamps = [...head.lamps!].sort((a, b) => b[3] + b[4] + b[5] - a[3] - a[4] - a[5]).slice(0, LAMPS)
  const at = Array.from({ length: LAMPS }, (_, i) => lamps[i]).map((l) => (l ? new Vector4(l[0], l[2], -l[1], l[6]) : new Vector4(0, -99, 0, 0)))
  // watts of a lamp to what it sends one way
  const of = Array.from({ length: LAMPS }, (_, i) => lamps[i]).map((l) => (l ? new Vector3(l[3], l[4], l[5]).multiplyScalar(1 / (4 * Math.PI)) : new Vector3()))
  const v = (p: P3) => ({ value: new Vector3(...p) })
  const mirrored = picture({ depthBuffer: true, minFilter: LinearMipmapLinearFilter, generateMipmaps: true })
  const glow = picture({ depthBuffer: true, depthTexture: new DepthTexture(8, 8, UnsignedIntType) })
  const air = picture()
  const sun = new WebGLRenderTarget(2048, 2048, { format: RedFormat, depthTexture: new DepthTexture(2048, 2048, UnsignedIntType) })
  const downs = [0, 1, 2, 3, 4].map(() => picture())
  const ups = [0, 1, 2, 3].map(() => picture())
  const u: Uniforms = {
    ...shared, N3: { value: N }, M3: { value: M }, D3: { value: D ?? N }, grain: { value: new Vector2(...(D && head.grain ? head.grain : [0, 0])) }, seen: { value: mirrored.texture }, surfaces: { value: 0 }, mirror: { value: 0 }, grade: { value: 0 }, bloom: { value: 0 }, shafts: { value: 0 },
    lampAt: { value: at }, lampOf: { value: of }, sunTo: { value: new Vector3(...look.from).normalize() }, sunOf: v(look.sun), petals: { value: look === LOOKS.shrine ? 1 : 0 }, shade: v(look.shade), warm: v(look.light), sky: v(look.sky), screen: { value: new Vector2() },
    eye: { value: new Vector3() }, disc: v(look.disc), mist: v(look.mist), back: { value: new Matrix4() }, toSun: { value: new Matrix4() }, depth: { value: glow.depthTexture }, sunMap: { value: sun.depthTexture }, air: { value: air.texture }, glow: { value: ups[0].texture },
  }
  const walls = (pass: number) => raw(u, ROOM_V, roomF(HEAD, LIGHT, END), { defines: { RICH: 1, PASS: pass }, ...(pass ? {} : THIN) })
  const [main, mirror, bright] = [walls(0), walls(1), walls(2)]
  const blocks = raw(shared, ROOM_V, 'precision highp float; in vec3 was; out vec4 o; void main() { if (was.y > 14.) discard; o = vec4(1.); }', { side: DoubleSide })
  const step = { map: { value: null as Texture | null }, more: { value: null as Texture | null } }
  const [down, up, haze] = [raw(step, FULL_V, DOWN_F, { depthTest: false }), raw(step, FULL_V, UP_F, { depthTest: false }), raw(u, FULL_V, AIR_F, { depthTest: false })]
  // over the room and under the cards: the light of a lantern lies in the air behind them, and no card's text gets any of it
  const over = raw(u, FULL_V, MIX_F, { depthTest: false, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcColorFactor })
  const grass = raw(u, GRASS_V, GRASS_F, { side: DoubleSide })
  const sheet = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
  const tufts = tuft()
  const spots = look.grows ? sow(mesh, head.lo, head.size, look.grows, 6500) : new Float32Array()
  const pick = (from: number, n: number) => new InstancedBufferAttribute(Float32Array.from({ length: (spots.length / 6) * n }, (_, i) => spots[Math.floor(i / n) * 6 + from + (i % n)]), n)
  tufts.setAttribute('root', pick(0, 3)).setAttribute('spot', pick(3, 2)).setAttribute('seed', pick(5, 1))
  tufts.instanceCount = spots.length / 6

  // the room once more, for the pictures the main one needs
  const scene = new Scene()
  const root = new Group()
  scene.add(root)
  // without the half behind your seat: it shows only at the lower edge, where nothing glows and no floor mirrors it
  const half = new Mesh(mesh, main)
  half.frustumCulled = false
  root.add(half)
  const fires = new Mesh(markQuads(head.marks, (k) => BRIGHT.has(k)), marks)
  fires.frustumCulled = false
  fires.renderOrder = 1
  root.add(fires)
  const flat = new Scene()
  const paper = new Mesh(sheet, down)
  paper.frustumCulled = false
  flat.add(paper)
  const still = new OrthographicCamera()
  let sunDrawn = false
  const size = new Vector2()

  const frame = (gl: WebGLRenderer, camera: PerspectiveCamera, position: P3, scale: number, on: Record<Rich, boolean>) => {
    for (const k of ['surfaces', 'mirror', 'grade', 'bloom', 'shafts'] as const) u[k].value = on[k] ? 1 : 0
    gl.getDrawingBufferSize(size)
    ;(u.screen.value as Vector2).copy(size)
    if (!on.mirror && !on.bloom && !on.shafts) return
    const [was, clear, alpha] = [gl.getRenderTarget(), gl.getClearColor(new Color()), gl.getClearAlpha()]
    gl.setClearColor(0, 0)
    const draw = (material: RawShaderMaterial, to: WebGLRenderTarget, w: number, h: number) => {
      to.setSize(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)))
      gl.setRenderTarget(to)
      half.material = material
      gl.render(scene, camera)
    }
    const sheetTo = (material: RawShaderMaterial, to: WebGLRenderTarget, w: number, h: number, map?: Texture, more?: Texture) => {
      to.setSize(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)))
      step.map.value = map ?? null
      step.more.value = more ?? null
      paper.material = material
      gl.setRenderTarget(to)
      gl.render(flat, still)
    }
    if (on.shafts && !sunDrawn) {
      // what stands in the great light's way never moves, so it is drawn once, with the room in its own measure
      sunDrawn = true
      const eye = new OrthographicCamera(-20, 20, 20, -20, 1, 80)
      eye.position.set(...look.from).normalize().multiplyScalar(40)
      eye.lookAt(0, 0, 0)
      eye.updateMatrixWorld()
      root.position.set(0, 0, 0)
      root.scale.setScalar(1)
      half.material = blocks
      fires.visible = false
      const reach = shared.reach.value
      shared.reach.value = 0
      gl.setRenderTarget(sun)
      gl.render(scene, eye)
      fires.visible = true
      shared.reach.value = reach
      ;(u.toSun.value as Matrix4).multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse)
    }
    root.position.set(...position)
    if (on.mirror) {
      // upside down under its own floor: what is seen there is what the floor mirrors at the same place of the picture
      root.scale.set(scale, -scale, scale)
      draw(mirror, mirrored, size.x / 2, size.y / 2)
    }
    root.scale.setScalar(scale)
    if (on.bloom || on.shafts) draw(bright, glow, size.x / 4, size.y / 4)
    if (on.shafts) {
      const back = u.back.value as Matrix4
      back.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(root.matrixWorld).invert()
      ;(u.eye.value as Vector3).copy(camera.position).sub(root.position).divideScalar(scale)
      sheetTo(haze, air, size.x / 4, size.y / 4)
    }
    if (on.bloom) {
      let from = glow
      downs.forEach((d, i) => (sheetTo(down, d, size.x / 8 / 2 ** i, size.y / 8 / 2 ** i, from.texture), (from = d)))
      for (let i = 3; i >= 0; i--) (sheetTo(up, ups[i], size.x / 8 / 2 ** i, size.y / 8 / 2 ** i, downs[i].texture, from.texture), (from = ups[i]))
    }
    gl.setRenderTarget(was)
    gl.setClearColor(clear, alpha)
  }
  const free = () => {
    for (const x of [mirrored, glow, air, sun, ...downs, ...ups, main, mirror, bright, blocks, down, up, haze, over, grass, sheet, tufts, fires.geometry]) x.dispose()
  }
  return { walls: main, over, sheet, grass, tufts, frame, free }
}

/** The richer look of a room, null while every part of it is off or where a room has no textures for it. */
export function useRichRoom(room: SolidData, arena: string, uniforms: Uniforms, marks: RawShaderMaterial, position: P3, scale: number) {
  const on = useRich()
  const invalidate = useThree((s) => s.invalidate)
  const look = LOOKS[arena]
  const wanted = !!look && !!room.head.lamps && (Object.keys(RICH) as Rich[]).some((k) => on[k])
  useEffect(() => {
    if (useRich.getState().level === null) void askAdvice().then(() => useRich.getState().level === null && setLevel(levelFor(foundMs())))
  }, [])
  const tooMuch = useMemo(pacer, [])
  const [got, setGot] = useState<{ of: SolidData; maps: Texture[] } | null>(null)
  useEffect(() => {
    if (!wanted) return
    let gone = false
    const file = arenaUrl(arena).replace('.webp', '')
    const maps = Promise.all(['3n', '3m', ...(room.head.grain ? ['3d'] : [])].map(async (f) => {
      const t = await new TextureLoader().loadAsync(`${file}-${f}.webp`)
      t.colorSpace = NoColorSpace
      t.minFilter = LinearMipmapLinearFilter
      t.anisotropy = 8
      if (f === '3d') t.wrapS = t.wrapT = RepeatWrapping
      return t
    }))
    void maps.then((m) => gone || setGot({ of: room, maps: m }), () => {})
    return () => {
      gone = true
      void maps.then((m) => m.forEach((t) => t.dispose()), () => {})
    }
  }, [wanted, arena, room])
  const made = useMemo(() => (wanted && got?.of === room ? build(room, look, got.maps, uniforms, marks) : null), [wanted, got, room, look, uniforms, marks])
  useEffect(() => () => made?.free(), [made])
  useEffect(() => invalidate(), [on, made, invalidate])
  useFrame(({ gl, camera }, delta) => {
    if (!made) return
    if ((on.level === 'full' || on.level === 'light') && tooMuch(delta)) return setLevel(on.level === 'full' ? 'light' : 'off')
    made.frame(gl, camera as PerspectiveCamera, position, scale, on)
  })
  return made && { ...made, on }
}
