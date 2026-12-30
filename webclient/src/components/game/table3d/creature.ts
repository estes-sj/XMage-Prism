import type { Touch } from '../../../lib/sound/touch'
import { JOINTS, type Joint, jointNo, type V } from './bones'
import { makeCat } from './catlife'
import { FIGURES } from './figures'
import { HAUNTS } from './haunts'
import { KIN, type Kin } from './kin'

/*
 * What lives in the rooms, for the 3D table (pet.tsx) and the flat board (arena/pets.ts) alike. Its body is felt along the line of sight,
 * limb by limb, melted into one: it has no seams in any pose. Lit by the lamps the room was baked with, and hidden by furniture like anything else.
 */
export interface Life {
  /** moves it on by so many seconds */
  tell: (dt: number) => void
  /** each joint in the room's axes around `foot`, a meter of the animal a meter long */
  joints: (out: Float32Array) => { foot: V }
  /** a click */
  touch: () => void
  eyes: () => number
  away: () => boolean
  /** running from a click */
  flees: () => boolean
  doing: () => string
  skip: () => void
}
export interface Creature { kind: string; size: number; sound: Touch; coat: number[][]; starts?: boolean; /** where a click means it, from its foot, before its size */ middle?: V; joints: number; life: Life; vertex: string; look: string; shade: string }

/** the middle of what a click on it meets */
export const middleOf = ({ size, middle: m = [0, 0.18, 0] }: Creature, foot: V): V => [foot[0] + m[0] * size, foot[1] + m[1] * size, foot[2] + m[2] * size]

export const LAMPS = 10
/** what black and white mean in the pictures of how far away things are, see design/arenas/far.py */
const [NEAR, SPAN] = [10, 16]
/** On the flat board the room is a picture: a second one tells how far away everything in it is, and what stands nearer hides the animal. */
export const SEEN = `uniform mat4 viewMatrix, projectionMatrix;
#ifdef FLAT
uniform sampler2D hides; uniform vec2 fit;
float seen(vec3 w) { vec4 v = viewMatrix * vec4(w, 1.), q = projectionMatrix * v; vec2 n = q.xy / q.w * fit * .5; float d = texture(hides, vec2(.5 + n.x, .5 - n.y)).r; return d > 0. ? smoothstep(-.16, -.08, ${NEAR.toFixed(1)} + d * ${SPAN.toFixed(1)} + v.z) : 1.; }
#else
float seen(vec3 w) { return 1.; }
#endif`
const J = (n: Joint) => `J[${jointNo(n)}]`

const bodyOf = ({ limbs }: Kin) => `precision highp float; uniform vec3 J[${JOINTS}], foot;
float limb(vec3 p, vec3 a, vec3 b, float r, float q) { vec3 d = b - a; float h = clamp(dot(p - a, d) / max(dot(d, d), 1e-6), 0., 1.); return length(p - a - d * h) - mix(r, q, h); }
float melt(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float body(vec3 p) { float d = 9.;
${limbs.map(([a, b, r, q, k]) => `  d = melt(d, limb(p, ${J(a)}, ${J(b)}, ${r.toFixed(4)}, ${q.toFixed(4)}), ${k.toFixed(4)});`).join('\n')}
  return d; }`

export const JOINT_VERTEX = (joints: number, pad = 0.075) => `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition, foot, J[${joints}]; uniform float size, lies; in vec3 position; out vec3 at, eye; flat out float deep;
void main() { mat4 back = inverse(modelMatrix); eye = ((back * vec4(cameraPosition, 1.)).xyz - foot) / size;
  // no larger than the body is from here: every pixel beside it is felt for in vain
  vec3 to = lies > .5 ? vec3(0, 1, 0) : normalize(eye - vec3(0, .15, 0)), side = lies > .5 ? vec3(1, 0, 0) : normalize(cross(vec3(0, 1, 0), to + vec3(0, 0, 1e-4))), up = cross(to, side), lo = vec3(9.), hi = vec3(-9.);
  for (int i = 0; i < ${joints}; i++) { vec3 q = vec3(dot(J[i], side), dot(J[i], up), dot(J[i], to)); lo = min(lo, q); hi = max(hi, q); }
  lo -= ${pad.toFixed(3)}; hi += ${pad.toFixed(3)}; deep = hi.z - lo.z; vec2 k = mix(lo.xy, hi.xy, position.xy + .5);
  // a little wider, for what stands before the middle looks larger
  k = mix((lo.xy + hi.xy) * .5, k, lies > .5 ? 1.12 : 1.04);
  at = side * k.x + up * k.y + to * (lies > .5 ? .012 : hi.z); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(at * size + foot, 1.); }`

const MARKS = { tabby: 0, fox: 1, plain: 2, scales: 3, embers: 4 }
const fragmentOf = (kin: Kin) => `${bodyOf(kin)}
${SEEN}
#define MARKS ${MARKS[kin.marks]}
#define NOSE ${kin.nose.toFixed(4)}
#define BEADS ${kin.beads ? 1 : 0}
uniform mat4 modelMatrix; uniform float size, dim, open, t, glow; uniform vec4 lampAt[${LAMPS}]; uniform vec3 lampOf[${LAMPS}], ambient, coat[3]; in vec3 at, eye; flat in float deep; out vec4 o;
float h1(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float ns(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1, 0, 0)), f.x), mix(h1(i + vec3(0, 1, 0)), h1(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h1(i + vec3(0, 0, 1)), h1(i + vec3(1, 0, 1)), f.x), mix(h1(i + vec3(0, 1, 1)), h1(i + 1.), f.x), f.y), f.z); }
vec3 tone(vec3 x) { return pow(clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }
// which limb a point belongs to, and how far along it
vec2 whose(vec3 p) { float near = 9.; vec2 w = vec2(0); float d; vec3 e; float h;
${kin.limbs.map(([a, b, r, q], i) => `  e = ${J(b)} - ${J(a)}; h = clamp(dot(p - ${J(a)}, e) / max(dot(e, e), 1e-6), 0., 1.); d = length(p - ${J(a)} - e * h) - mix(${r.toFixed(4)}, ${q.toFixed(4)}, h); if (d < near) { near = d; w = vec2(${i}., h); }`).join('\n')}
  return w; }
void main() { vec3 rd = normalize(at - eye), p = at; float z = 0., near = 9., nearZ = 0., px = length(dFdx(at)) + 1e-5; bool hit = false;
  for (int i = 0; i < 40; i++) { p = at + rd * z; float d = body(p); if (d < near) { near = d; nearZ = z; } if (d < .0012) { hit = true; break; } z += d * .92; if (z > deep * 1.15) break; }
  // hairs stand out of its outline
  float hair = MARKS > 2 ? 0. : .0035 * ns((at + rd * nearZ) * 260.), edge = 1. - smoothstep(0., max(px * 1.1, .0015) + hair, near); if (!hit && edge < .03) discard; if (!hit) p = at + rd * nearZ;
  vec2 h = vec2(.0025, -.0025); vec3 n = normalize(h.xyy * body(p + h.xyy) + h.yyx * body(p + h.yyx) + h.yxy * body(p + h.yxy) + h.xxx * body(p + h.xxx));
  vec2 w = whose(p); float k = w.x, u = w.y;
  vec3 ahead = normalize(${J('muzzle')} - ${J('head')}), side = normalize(${J('earR')} - ${J('earL')}), up = cross(side, ahead); vec3 f = p - ${J('head')}; vec3 q = vec3(dot(f, ahead), dot(f, up), dot(f, side));
  // stripes run around it: over the back, along the legs, in rings on the tail, an M on the brow
  float wild = ns(p * 34.) - .5, s = 0.; bool head = k > 2.5 && k < 6.5;
  if (k < 2.5) s = sin((k + u) * 17. + wild * 3.5) * smoothstep(-.4, .5, n.y + .35);
  else if (head) s = q.y > .012 && q.x > -.02 ? sin(abs(q.z) * 330. + wild) * smoothstep(.012, .028, q.y) : sin(q.x * 150. + wild * 2.) * smoothstep(.02, .034, abs(q.z)) * .7;
  else if (k < 10.5) s = sin((k + u) * 9.5 + wild * 1.5);
  else s = sin((mod(k - 11., 3.) + u) * 12. + wild * 2.5) * .7;
  float ember = 0.;
#if MARKS == 1
  s = k > 10.5 ? (mod(k - 11., 3.) + u - .75) * 1.6 : k > 4.5 && k < 6.5 ? u * 1.6 - .7 : 0.; if (k > 6.5 && k < 9.5) s = wild * .5;
#elif MARKS == 2
  s = smoothstep(.2, .9, n.y) * .5 + wild * .4; if (k > 6.5 && k < 10.5) s = -1.;
#elif MARKS > 2
  // scales in rows, and a band across the back now and then
  vec3 g = p * 150.; float scale = abs(sin(g.x + g.z) * sin(g.x - g.z) * sin(g.y * 1.3 + .6)); s = (k < 11. ? sin((k + u) * 7. + wild * 2.) : sin(u * 8. + wild)) * smoothstep(-.1, .5, n.y);
#endif
#if MARKS == 4
  ember = smoothstep(.1, .95, s + wild * 1.3); s = 0.;
#endif
  vec3 c = mix(coat[0], coat[1], smoothstep(.05, .75, s));
#if MARKS == 0
  if (k > 9.5 && k < 10.5) c = mix(c, coat[1] * .8, smoothstep(.45, .8, u));
#endif
  float pale = 0.; if (k > 10.5) { float part = mod(k - 11., 3.); pale = MARKS == 0 && part > 1.5 ? smoothstep(.1, .5, u) : 0.; } if (k < 2.5) pale = smoothstep(-.35, -.8, n.y); if (k > 1.5 && k < 3.5) pale = max(pale, smoothstep(.25, .75, dot(n, ahead)) * smoothstep(.2, -.35, n.y)); if (head) pale = max(smoothstep(.030, .042, q.x) * smoothstep(.008, -.004, q.y), smoothstep(-.018, -.03, q.y) * smoothstep(-.03, .012, q.x));
#if MARKS == 1
  if (k > 9.5 && k < 10.5) pale = smoothstep(.35, .6, u + wild * .4); if (k > 3.5 && k < 4.5) pale = max(pale, smoothstep(.004, -.008, q.y) * smoothstep(-.01, .02, q.x));
#elif MARKS == 2
  if ((k > 6.5 && k < 10.5) || (k > 10.5 && mod(k - 11., 3.) > 1.5)) pale = 1.;
#endif
  c = mix(c, coat[2], pale);
#if MARKS < 3
  if (k > 4.5 && k < 6.5) c = mix(c, vec3(.5, .22, .17), smoothstep(.35, .75, dot(n, ahead)) * .8); // inside the ears
  // hair by hair: light and dark strands that lie along the limb
  float strand = ns(p * vec3(300., 420., 300.)) * .55 + ns(p * vec3(120., 190., 120.)) * .45; c *= .68 + .64 * strand; n = normalize(n + .5 * (vec3(ns(p * 210.), ns(p * 210. + 7.), ns(p * 210. + 13.)) - .5));
#else
  c *= .55 + .75 * smoothstep(.02, .3, scale); n = normalize(n + .25 * (vec3(ns(p * 190.), ns(p * 190. + 7.), ns(p * 190. + 13.)) - .5));
#endif
  float close = body(p + n * .03) / .03, low = smoothstep(-.02, .14, p.y); vec3 lit = ambient * (.45 + .55 * n.y * .5 + .28) * mix(.45, 1., low); vec3 where = p * size + foot;
  float rim = pow(1. - max(0., dot(n, -rd)), 3.);
  for (int i = 0; i < ${LAMPS}; i++) { vec3 l = lampAt[i].xyz - where; float d2 = dot(l, l); l /= sqrt(d2); float flick = 1. + lampAt[i].w * .08 * sin(t * 9. + sin(t * 5.3) * 2.); float wrap = max(0., (dot(n, l) + .25) / 1.25); lit += lampOf[i] * flick / (d2 + .9) * (wrap + .7 * rim * max(0., dot(rd, l) + .35)); }
  c *= lit * mix(.35, 1., clamp(close, 0., 1.));
  // its face
  float nose = length((q - vec3(NOSE, -.006, 0.)) / vec3(1., .75, 1.)); c = mix(c, (MARKS == 1 ? vec3(.02) : vec3(.42, .13, .12)) * lit, head && MARKS < 3 ? smoothstep(.0085, .006, nose) : 0.);
#if BEADS
  if (head) { vec2 e = vec2(q.x - .02, q.y - (MARKS > 2 ? .012 : .013)); float on = smoothstep(.0098, .0078, length(e)) * smoothstep(.012, .02, abs(q.z)); vec3 bead = MARKS == 3 ? mix(vec3(.6, .36, .06), vec3(.01), smoothstep(.005, .0035, length(e))) * (lit + .1) : MARKS == 4 ? vec3(1.6, .9, .2) : vec3(.012); bead += step(length(e - vec2(.002, .0035)), .0017) * .7; c = mix(c, bead, on * step(.2, open)); }
#else
  if (head && q.x > .015) { vec2 e = vec2(abs(q.z) - .0215, q.y - .0095); float slit = length(e * vec2(1., 1. / max(open, .16))); float eyeOn = smoothstep(.0098, .0082, slit); vec3 iris = mix(vec3(.62, .6, .1), vec3(.2, .34, .06), smoothstep(.003, .009, length(e))); iris *= smoothstep(.0012, .0026, abs(e.x) + max(0., abs(e.y) - .006) * 2.); iris = open < .2 ? vec3(.03, .015, .01) : iris * (dot(lit, vec3(.4)) + .12) * 1.6 + step(length(e - vec2(.002, .003)), .0014) * .8; c = mix(c, vec3(.03, .015, .01), smoothstep(.0125, .0095, slit)); c = mix(c, iris, eyeOn); }
#endif
#if MARKS == 4
  c += (ember * vec3(.95, .13, .008) + ember * ember * ember * vec3(.5, .2, .02)) * (.6 + .2 * sin(t * 1.3 + k) + glow * 1.8);
#endif
  float al = hit ? 1. : edge; o = vec4(tone(c) * dim, 1.) * al * seen(p * size + foot);
  vec4 clip = projectionMatrix * viewMatrix * modelMatrix * vec4(p * size + foot, 1.); gl_FragDepth = clamp(clip.z / clip.w * .5 + .5, 0., 1.); }`

/** the dark under it, where no lamp reaches */
const shadowOf = (kin: Kin) => `${bodyOf(kin)}
${SEEN}
uniform float dim, size; in vec3 at, eye; out vec4 o; void main() { float d = max(0., body(vec3(at.x, .02, at.z))), a = max(0., .74 * exp(-d * 26.) - .1); o = vec4(0., 0., 0., min(a, .8) * seen(at * size + foot)); }`

const part = (x: number) => x - Math.floor(x)
/** The lightning of arena/looks.ts, reckoned again here: 0 to 1. */
export function boltAt(t: number, flare = 0): number {
  const w = t * 0.09
  const f = part(w) / 0.09 - 2
  const [a, b] = [part(Math.floor(w) * 0.1031), part(77 * 0.1031)]
  const d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33)
  return Math.max(flare * 0.9, f >= 0 && part((a + b + 2 * d) * (a + d)) >= 0.4 ? Math.exp(-f * 9) : 0)
}

/** The lamps that matter most, as the shader wants them: where and whether alive, and their light. */
export function lampsFor(lamps: number[][]) {
  const near = [...lamps].sort((a, b) => b[3] + b[4] + b[5] - a[3] - a[4] - a[5]).slice(0, LAMPS)
  const all = Array.from({ length: LAMPS }, (_, i) => near[i])
  return { at: all.flatMap((l) => (l ? [l[0], l[2], -l[1], l[6]] : [0, -99, 0, 0])), of: all.flatMap((l) => (l ? [l[3], l[4], l[5]].map((v) => v / (4 * Math.PI)) : [0, 0, 0])) }
}
export const AMBIENT = [0.09, 0.08, 0.1] as const

/** Everything that lives in a room. */
export function creaturesOf(arena: string): Creature[] {
  const home = HAUNTS[arena]
  if (!home) return FIGURES[arena]?.() ?? []
  const kin: Kin = KIN[home.kin]
  const animal: Creature = { kind: home.kin, size: home.size, sound: home.sound, coat: home.coat, starts: home.starts, joints: JOINTS, life: makeCat(home, home.size, undefined, kin), vertex: JOINT_VERTEX(JOINTS), look: fragmentOf(kin), shade: shadowOf(kin) }
  return [animal, ...(FIGURES[arena]?.(animal) ?? [])]
}
