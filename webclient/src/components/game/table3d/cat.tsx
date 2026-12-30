import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CustomBlending, DoubleSide, GLSL3, type IUniform, type Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, RawShaderMaterial, Vector3, Vector4 } from 'three'
import { type Haunt, JOINTS, type Joint, jointNo, makeCat } from './catlife'
import type { Thing } from './poke'

/*
 * A cat in a 3D room (what it does: catlife.ts). Its body is felt along the line of sight, limb by limb, melted into one:
 * it has no seams in any pose. Lit by the lamps the room was baked with, and hidden by furniture like anything else.
 */
const SIZE = 1.75
/** [from, to, how thick at each end, how far it melts into the rest] */
const LIMBS: [Joint, Joint, number, number, number][] = [
  ['hip', 'back', 0.062, 0.064, 0.03], ['back', 'chest', 0.064, 0.062, 0.03], ['chest', 'neck', 0.054, 0.04, 0.03], ['neck', 'head', 0.04, 0.048, 0.02],
  ['head', 'muzzle', 0.049, 0.023, 0.014], ['earL', 'tipL', 0.021, 0.004, 0.006], ['earR', 'tipR', 0.021, 0.004, 0.006],
  ['tail0', 'tail1', 0.021, 0.018, 0.02], ['tail1', 'tail2', 0.018, 0.017, 0.012], ['tail2', 'tail3', 0.017, 0.016, 0.012], ['tail3', 'tail4', 0.016, 0.011, 0.012],
  ...(['L', 'R'] as const).flatMap((s): [Joint, Joint, number, number, number][] => [
    [`shoulder${s}`, `elbow${s}`, 0.034, 0.022, 0.02], [`elbow${s}`, `wrist${s}`, 0.021, 0.014, 0.01], [`wrist${s}`, `paw${s}`, 0.014, 0.017, 0.008],
    [`thigh${s}`, `knee${s}`, 0.046, 0.032, 0.025], [`knee${s}`, `hock${s}`, 0.029, 0.014, 0.012], [`hock${s}`, `toe${s}`, 0.013, 0.016, 0.008],
  ]),
]
const LAMPS = 10
const J = (n: Joint) => `J[${jointNo(n)}]`

const BODY = `precision highp float; uniform vec3 J[${JOINTS}], foot;
float limb(vec3 p, vec3 a, vec3 b, float r, float q) { vec3 d = b - a; float h = clamp(dot(p - a, d) / max(dot(d, d), 1e-6), 0., 1.); return length(p - a - d * h) - mix(r, q, h); }
float melt(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float body(vec3 p) { float d = 9.;
${LIMBS.map(([a, b, r, q, k]) => `  d = melt(d, limb(p, ${J(a)}, ${J(b)}, ${r.toFixed(4)}, ${q.toFixed(4)}), ${k.toFixed(4)});`).join('\n')}
  return d; }`

const VERTEX = `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition, foot, J[${JOINTS}]; uniform float size, lies; in vec3 position; out vec3 at, eye; flat out float deep;
void main() { mat4 back = inverse(modelMatrix); eye = ((back * vec4(cameraPosition, 1.)).xyz - foot) / size;
  // no larger than the body is from here: every pixel beside it is felt for in vain
  vec3 to = lies > .5 ? vec3(0, 1, 0) : normalize(eye - vec3(0, .15, 0)), side = lies > .5 ? vec3(1, 0, 0) : normalize(cross(vec3(0, 1, 0), to + vec3(0, 0, 1e-4))), up = cross(to, side), lo = vec3(9.), hi = vec3(-9.);
  for (int i = 0; i < ${JOINTS}; i++) { vec3 q = vec3(dot(J[i], side), dot(J[i], up), dot(J[i], to)); lo = min(lo, q); hi = max(hi, q); }
  lo -= .075; hi += .075; deep = hi.z - lo.z; vec2 k = mix(lo.xy, hi.xy, position.xy + .5);
  // a little wider, for what stands before the middle looks larger
  k = mix((lo.xy + hi.xy) * .5, k, lies > .5 ? 1.12 : 1.04);
  at = side * k.x + up * k.y + to * (lies > .5 ? .012 : hi.z); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(at * size + foot, 1.); }`

const FRAGMENT = `${BODY}
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float size, dim, open, t; uniform vec4 lampAt[${LAMPS}]; uniform vec3 lampOf[${LAMPS}], ambient, coat[3]; in vec3 at, eye; flat in float deep; out vec4 o;
float h1(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float ns(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1, 0, 0)), f.x), mix(h1(i + vec3(0, 1, 0)), h1(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h1(i + vec3(0, 0, 1)), h1(i + vec3(1, 0, 1)), f.x), mix(h1(i + vec3(0, 1, 1)), h1(i + 1.), f.x), f.y), f.z); }
vec3 tone(vec3 x) { return pow(clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }
// which limb a point belongs to, and how far along it
vec2 whose(vec3 p) { float near = 9.; vec2 w = vec2(0); float d; vec3 e; float h;
${LIMBS.map(([a, b, r, q], i) => `  e = ${J(b)} - ${J(a)}; h = clamp(dot(p - ${J(a)}, e) / max(dot(e, e), 1e-6), 0., 1.); d = length(p - ${J(a)} - e * h) - mix(${r.toFixed(4)}, ${q.toFixed(4)}, h); if (d < near) { near = d; w = vec2(${i}., h); }`).join('\n')}
  return w; }
void main() { vec3 rd = normalize(at - eye), p = at; float z = 0., near = 9., nearZ = 0., px = length(dFdx(at)) + 1e-5; bool hit = false;
  for (int i = 0; i < 40; i++) { p = at + rd * z; float d = body(p); if (d < near) { near = d; nearZ = z; } if (d < .0012) { hit = true; break; } z += d * .92; if (z > deep * 1.15) break; }
  // hairs stand out of its outline
  float hair = .0035 * ns((at + rd * nearZ) * 260.), edge = 1. - smoothstep(0., max(px * 1.1, .0015) + hair, near); if (!hit && edge < .03) discard; if (!hit) p = at + rd * nearZ;
  vec2 h = vec2(.0025, -.0025); vec3 n = normalize(h.xyy * body(p + h.xyy) + h.yyx * body(p + h.yyx) + h.yxy * body(p + h.yxy) + h.xxx * body(p + h.xxx));
  vec2 w = whose(p); float k = w.x, u = w.y;
  vec3 ahead = normalize(${J('muzzle')} - ${J('head')}), side = normalize(${J('earR')} - ${J('earL')}), up = cross(side, ahead); vec3 f = p - ${J('head')}; vec3 q = vec3(dot(f, ahead), dot(f, up), dot(f, side));
  // stripes run around it: over the back, along the legs, in rings on the tail, an M on the brow
  float wild = ns(p * 34.) - .5, s = 0.; bool head = k > 2.5 && k < 6.5;
  if (k < 2.5) s = sin((k + u) * 17. + wild * 3.5) * smoothstep(-.4, .5, n.y + .35);
  else if (head) s = q.y > .012 && q.x > -.02 ? sin(abs(q.z) * 330. + wild) * smoothstep(.012, .028, q.y) : sin(q.x * 150. + wild * 2.) * smoothstep(.02, .034, abs(q.z)) * .7;
  else if (k < 10.5) s = sin((k + u) * 9.5 + wild * 1.5);
  else s = sin((mod(k - 11., 3.) + u) * 12. + wild * 2.5) * .7;
  vec3 c = mix(coat[0], coat[1], smoothstep(.05, .75, s)); if (k > 9.5 && k < 10.5) c = mix(c, coat[1] * .8, smoothstep(.45, .8, u));
  float pale = 0.; if (k > 10.5) { float part = mod(k - 11., 3.); pale = part > 1.5 ? smoothstep(.1, .5, u) : 0.; } if (k < 2.5) pale = smoothstep(-.35, -.8, n.y); if (k > 1.5 && k < 3.5) pale = max(pale, smoothstep(.25, .75, dot(n, ahead)) * smoothstep(.2, -.35, n.y)); if (head) pale = max(smoothstep(.030, .042, q.x) * smoothstep(.008, -.004, q.y), smoothstep(-.018, -.03, q.y) * smoothstep(-.03, .012, q.x));
  c = mix(c, coat[2], pale);
  if (k > 4.5 && k < 6.5) c = mix(c, vec3(.5, .22, .17), smoothstep(.35, .75, dot(n, ahead)) * .8); // inside the ears
  // hair by hair: light and dark strands that lie along the limb
  float strand = ns(p * vec3(300., 420., 300.)) * .55 + ns(p * vec3(120., 190., 120.)) * .45; c *= .68 + .64 * strand; n = normalize(n + .5 * (vec3(ns(p * 210.), ns(p * 210. + 7.), ns(p * 210. + 13.)) - .5));
  float close = body(p + n * .03) / .03, low = smoothstep(-.02, .14, p.y); vec3 lit = ambient * (.45 + .55 * n.y * .5 + .28) * mix(.45, 1., low); vec3 where = p * size + foot;
  float rim = pow(1. - max(0., dot(n, -rd)), 3.);
  for (int i = 0; i < ${LAMPS}; i++) { vec3 l = lampAt[i].xyz - where; float d2 = dot(l, l); l /= sqrt(d2); float flick = 1. + lampAt[i].w * .08 * sin(t * 9. + sin(t * 5.3) * 2.); float wrap = max(0., (dot(n, l) + .25) / 1.25); lit += lampOf[i] * flick / (d2 + .9) * (wrap + .7 * rim * max(0., dot(rd, l) + .35)); }
  c *= lit * mix(.35, 1., clamp(close, 0., 1.));
  // its face
  float nose = length((q - vec3(.0605, -.006, 0.)) / vec3(1., .75, 1.)); c = mix(c, vec3(.42, .13, .12) * lit, head ? smoothstep(.0085, .006, nose) : 0.);
  if (head && q.x > .015) { vec2 e = vec2(abs(q.z) - .0215, q.y - .0095); float slit = length(e * vec2(1., 1. / max(open, .16))); float eyeOn = smoothstep(.0098, .0082, slit); vec3 iris = mix(vec3(.62, .6, .1), vec3(.2, .34, .06), smoothstep(.003, .009, length(e))); iris *= smoothstep(.0012, .0026, abs(e.x) + max(0., abs(e.y) - .006) * 2.); iris = open < .2 ? vec3(.03, .015, .01) : iris * (dot(lit, vec3(.4)) + .12) * 1.6 + step(length(e - vec2(.002, .003)), .0014) * .8; c = mix(c, vec3(.03, .015, .01), smoothstep(.0125, .0095, slit)); c = mix(c, iris, eyeOn); }
  float al = hit ? 1. : edge; o = vec4(tone(c) * dim, 1.) * al;
  vec4 clip = projectionMatrix * viewMatrix * modelMatrix * vec4(p * size + foot, 1.); gl_FragDepth = clamp(clip.z / clip.w * .5 + .5, 0., 1.); }`

/** the dark under it, where no lamp reaches */
const SHADOW = `${BODY}
uniform float dim; in vec3 at, eye; out vec4 o; void main() { float d = max(0., body(vec3(at.x, .02, at.z))), a = max(0., .74 * exp(-d * 26.) - .1); o = vec4(0., 0., 0., min(a, .8)); }`

/** a coat: its ground, its stripes, and what is pale */
const GINGER = [[0.46, 0.2, 0.065], [0.2, 0.065, 0.018], [0.72, 0.56, 0.42]]

/** The rooms with a cat, and its round there; every place in the room's own axes. */
export const HAUNTS: Record<string, Haunt & { coat: number[][] }> = {
  library: {
    coat: GINGER,
    // from the hearth past the armchair along the shelves to the desk, and back a little nearer the table
    round: [[7.1, -0.15], [6.65, -1.1], [6.5, -2.5], [5.6, -3.85], [3.6, -4.4], [1.2, -4.5], [-0.8, -4.5], [-3, -4.4], [-5.2, -4.3], [-6.4, -3.7], [-7.05, -2.95], [-6.95, -2.2], [-6.35, -2.1], [-5.6, -3.5], [-3, -4], [0, -4.05], [3.6, -4], [5.4, -3.5], [6.3, -2.4], [6.85, -1.25], [7.5, -0.75], [7.65, -0.1], [7.4, 0.45], [7.05, 0.35]],
    stops: [
      { at: [-4.3, -4.36], does: [['sit', 9], ['wash', 8], ['sit', 5]] },
      { at: [-7.05, -2.95], does: [['sit', 12]] },
      { at: [7.1, -0.15], does: [['sit', 4], ['wash', 6], ['lie', 4], ['sleep', 75], ['lie', 2], ['sit', 4]] },
    ],
  },
}

export function RoomCat({ arena, uniforms, lamps, pets, live }: { arena: string; /** the room's own: its clock, how dim it is, how far the table is */ uniforms: Record<string, IUniform>; lamps: number[][]; /** what else answers a click */ pets: Thing[]; live: boolean }) {
  const { coat, ...haunt } = HAUNTS[arena]
  const made = useMemo(() => {
    const cat = makeCat(haunt, SIZE)
    const near = [...lamps].sort((a, b) => b[3] + b[4] + b[5] - a[3] - a[4] - a[5]).slice(0, LAMPS)
    const own = {
      J: { value: new Float32Array(JOINTS * 3) }, foot: { value: new Vector3() }, size: { value: SIZE }, open: { value: 1 }, t: uniforms.t, dim: uniforms.dim, ambient: { value: new Vector3(0.09, 0.08, 0.1) }, coat: { value: coat.map((c) => new Vector3(...c)) },
      lampAt: { value: Array.from({ length: LAMPS }, (_, i) => (near[i] ? new Vector4(near[i][0], near[i][2], -near[i][1], near[i][6]) : new Vector4(0, -99, 0, 0))) },
      lampOf: { value: Array.from({ length: LAMPS }, (_, i) => (near[i] ? new Vector3(near[i][3], near[i][4], near[i][5]).multiplyScalar(1 / (4 * Math.PI)) : new Vector3())) },
    }
    const blend = { glslVersion: GLSL3, vertexShader: VERTEX, side: DoubleSide, transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor } as const
    const thing: Thing = { kind: 'cat', seed: -99, at: new Vector3(), ball: 0.24 * SIZE, touched: () => cat.touch() }
    return { cat, own, thing, sheet: new PlaneGeometry(1, 1), look: new RawShaderMaterial({ ...blend, fragmentShader: FRAGMENT, uniforms: { ...own, lies: { value: 0 } } }), shade: new RawShaderMaterial({ ...blend, fragmentShader: SHADOW, depthWrite: false, uniforms: { ...own, lies: { value: 1 } } }) }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the haunt belongs to the arena
  }, [arena, lamps, uniforms])
  useEffect(() => {
    pets.push(made.thing)
    if (import.meta.env.DEV || '__catTest' in window) Object.assign(window, { __cat: made.cat })
    return () => {
      pets.splice(pets.indexOf(made.thing), 1)
      made.sheet.dispose()
      made.look.dispose()
      made.shade.dispose()
    }
  }, [made, pets])
  const body = useRef<Mesh>(null)
  const shade = useRef<Mesh>(null)
  const spot = useMemo(() => new Vector3(), [])
  useFrame(({ camera }, delta) => {
    const { cat, own, thing } = made
    if (live) cat.tell(delta)
    own.foot.value.set(...cat.joints(own.J.value).foot)
    own.open.value = cat.eyes()
    thing.at.copy(own.foot.value).setY(0.18 * SIZE)
    // like the furniture, it is not there when it would stand between you and the table
    const deep = body.current ? -spot.copy(thing.at).applyMatrix4(body.current.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z : 0
    for (const m of [body.current, shade.current]) if (m) m.visible = deep > uniforms.reach.value * 0.53
  })
  return (
    <>
      <mesh ref={shade} geometry={made.sheet} material={made.shade} frustumCulled={false} renderOrder={-2} raycast={() => null} />
      <mesh ref={body} geometry={made.sheet} material={made.look} frustumCulled={false} renderOrder={0} raycast={() => null} />
    </>
  )
}
