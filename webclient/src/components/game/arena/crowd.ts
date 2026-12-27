/*
 * The people of the Colosseum (design/arenas/colosseum.py: the oval, its rows and their steps). One figure of a few hundred
 * triangles, drawn once for every seat, both in the flat picture and in 3D. Each has a character of its own: some clap in their
 * seat, some jump up with both arms in the air, some pump a fist or wave, and none of them at the same moment.
 * Measures as in the scene: x to the right, y away from the players, z up; the figure itself looks along x.
 */
const RX = 9.4, RY = 7.7, CY = -0.6
const SIDES = 8

/** which part of a figure a point belongs to; a shader bends each around its joint. A toga, a wreath, a knot of hair and a crest are not for everybody. */
const LAP = 0, TRUNK = 1, TOGA = 1.25, SKULL = 2, HAIR = 3, WREATH = 3.1, KNOT = 3.2, CREST = 3.3, SLEEVE = 4, HAND = 5

export interface Figure { /** seated, standing (6 numbers each point), its way out (3), part and side (2) */ points: Float32Array; index: Uint16Array }
/** how many numbers a point of the figure has: seated 3, standing 3, normal 3, part, side */
export const STRIDE = 11

/** a figure made of rings: [forward, side, up, half width, half depth, tilt], the same rings again for one who stands */
export function figure(): Figure {
  const points: number[] = [], index: number[] = []
  type Ring = [number, number, number, number, number, number]
  const body = (seated: Ring[], standing: Ring[], part: number, side = 0) => {
    const first = points.length / STRIDE
    const place = ([f, s, u, w, d, tilt]: Ring, i: number) => {
      const a = (i / SIDES) * Math.PI * 2, deep = Math.cos(a) * d
      return [f + deep * Math.cos(tilt), s + Math.sin(a) * w, u + deep * Math.sin(tilt), Math.cos(a) * Math.cos(tilt), Math.sin(a), Math.cos(a) * Math.sin(tilt)]
    }
    seated.forEach((r, k) => {
      for (let i = 0; i < SIDES; i++) {
        const [a, b] = [place(r, i), place(standing[k], i)]
        // the last ring of a head looks up
        const up = k === seated.length - 1 && part !== LAP ? 1.5 : 0
        const n = [a[3], a[4], a[5] + up], l = Math.hypot(...n)
        points.push(a[0], a[1], a[2], b[0], b[1], b[2], n[0] / l, n[1] / l, n[2] / l, part, side)
        if (!k) continue
        const [p, q] = [first + (k - 1) * SIDES + i, first + (k - 1) * SIDES + ((i + 1) % SIDES)]
        index.push(p, q, q + SIDES, p, q + SIDES, p + SIDES)
      }
    })
    // closed at its end
    const last = first + (seated.length - 1) * SIDES
    for (let i = 2; i < SIDES; i++) index.push(last, last + i - 1, last + i)
  }
  const same = (rings: Ring[], part: number, side = 0) => body(rings, rings, part, side)
  // a long shirt over the knees; hips at 0.24 in a seat and at 0.66 on both feet
  body(
    [[0.3, 0, 0, 0.13, 0.09, 0], [0.3, 0, 0.14, 0.14, 0.1, 0.1], [0.29, 0, 0.25, 0.155, 0.1, 0.8], [0.14, 0, 0.27, 0.165, 0.11, 1.4], [0, 0, 0.26, 0.16, 0.13, 0.5]],
    [[0.02, 0, 0, 0.15, 0.12, 0], [0.02, 0, 0.18, 0.145, 0.115, 0], [0.02, 0, 0.36, 0.145, 0.115, 0], [0.01, 0, 0.52, 0.15, 0.12, 0], [0, 0, 0.66, 0.145, 0.115, 0]], LAP)
  // from here on upward from the hips
  same([[0, 0, -0.03, 0.15, 0.12, 0], [0.01, 0, 0.08, 0.135, 0.105, 0], [0.015, 0, 0.19, 0.16, 0.115, 0], [0, 0, 0.28, 0.185, 0.1, 0], [0, 0, 0.335, 0.13, 0.08, 0], [0, 0, 0.36, 0.055, 0.055, 0]], TRUNK)
  same([[0.005, 0, 0.33, 0.045, 0.048, 0], [0.012, 0, 0.4, 0.05, 0.055, 0], [0.028, 0, 0.44, 0.07, 0.08, 0], [0.03, 0, 0.52, 0.083, 0.095, 0], [0.02, 0, 0.59, 0.066, 0.08, 0], [0.01, 0, 0.63, 0.02, 0.025, 0]], SKULL)
  same([[0.112, 0, 0.462, 0.012, 0.012, 0], [0.13, 0, 0.475, 0.016, 0.018, 0], [0.12, 0, 0.525, 0.008, 0.01, 0]], SKULL) // a nose, so that one sees where he looks
  same([[-0.035, 0, 0.43, 0.072, 0.055, 0], [-0.03, 0, 0.5, 0.092, 0.078, 0], [-0.012, 0, 0.56, 0.09, 0.098, 0.25], [0, 0, 0.62, 0.066, 0.08, 0.15], [0, 0, 0.655, 0.02, 0.025, 0]], HAIR)
  // the fold of a toga from the right hip over the left shoulder, leaned to that side by the shader
  same([[0.005, 0, 0.03, 0.165, 0.128, 0], [0.012, 0, 0.055, 0.178, 0.142, 0], [0.014, 0, 0.13, 0.182, 0.145, 0], [0.008, 0, 0.155, 0.168, 0.13, 0]], TOGA)
  same([[0.01, 0, 0.545, 0.094, 0.104, 0.12], [0.01, 0, 0.553, 0.107, 0.118, 0.12], [0.01, 0, 0.574, 0.104, 0.115, 0.12], [0.01, 0, 0.58, 0.088, 0.1, 0.12]], WREATH)
  same([[-0.1, 0, 0.5, 0.02, 0.02, 0], [-0.125, 0, 0.515, 0.05, 0.045, 0], [-0.13, 0, 0.56, 0.05, 0.045, 0], [-0.115, 0, 0.59, 0.015, 0.015, 0]], KNOT)
  same([[-0.08, 0, 0.6, 0.016, 0.05, 0], [-0.03, 0, 0.66, 0.018, 0.11, 0], [-0.01, 0, 0.73, 0.018, 0.115, 0], [0, 0, 0.78, 0.012, 0.07, 0]], CREST)
  for (const s of [-1, 1]) {
    // an arm hangs down from its shoulder: a sleeve to the elbow, then skin to the fingers
    same([[0, 0, 0.035, 0.03, 0.03, 0], [0, 0, 0.01, 0.056, 0.058, 0], [0, 0, -0.08, 0.05, 0.052, 0], [0, 0, -0.175, 0.047, 0.047, 0], [0, 0, -0.2, 0.035, 0.035, 0]], SLEEVE, s)
    same([[0, 0, -0.15, 0.033, 0.033, 0], [0, 0, -0.24, 0.031, 0.032, 0], [0, 0, -0.33, 0.022, 0.024, 0], [0.004, 0, -0.365, 0.02, 0.038, 0], [0.008, 0, -0.41, 0.017, 0.038, 0], [0.012, 0, -0.45, 0.01, 0.02, 0]], HAND, s)
  }
  return { points: new Float32Array(points), index: new Uint16Array(index) }
}

/** a random number for a seat, the same every time */
const luck = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

/** Who sits where: x, y, z, where he looks, his luck, his size. `sides`: the rows also go straight on at both sides, as in 3D. */
export function seats(sides: boolean) {
  const out: number[] = []
  const sit = (x: number, y: number, z: number, n: number) => out.push(x, y, z, Math.atan2(CY - y, -x) + (luck(n + 0.3) - 0.5) * 0.5, luck(n + 0.6), 0.94 + 0.2 * luck(n + 0.9))
  let n = 0
  for (let row = 0; row < 8; row++) {
    const q = 0.98 + row * 0.72, z = 1.42 + row * 0.5, round = Math.floor((2 * Math.PI * (RX + q)) / 0.5)
    for (let i = 0; i < round; i++) {
      const a = ((i + (luck(++n) - 0.5) * 0.4) * 2 * Math.PI) / round
      // open toward the players, the emperor's box, aisles, and a free seat here and there
      if ((a > Math.PI * 1.16 && a < Math.PI * 1.84) || Math.abs(a - Math.PI / 2) < 0.36 || Math.abs(Math.sin(a * 6)) < 0.07 || luck(n + 0.1) < 0.1) continue
      sit((RX + q) * Math.cos(a), CY + (RY + q) * Math.sin(a), z, n)
    }
    if (sides) for (let y = CY - (RY + q) / 2 - 0.3; y > -7.35; y -= 0.5) for (const k of [-1, 1]) if (luck(++n) > 0.12) sit(k * (RX + q) * Math.cos(Math.PI / 6), y + (luck(n + 0.2) - 0.5) * 0.2, z, n)
  }
  return new Float32Array(out)
}

/** Bends a figure and seats it: `person` gives the point in the scene's measures, its light and its color. Needs t (seconds) and omen (how loud it is). */
export const CROWD = `in vec3 seated, standing, out_; in vec2 part; in vec4 seat; in vec2 look; out vec3 paint, lit;
uniform float t; uniform vec3 omen;
float hc(float n) { return fract(sin(n * 91.7 + 17.3) * 4375.85); }
void bow(inout vec2 p, float a) { float c = cos(a), s = sin(a); p = vec2(p.x * c - p.y * s, p.x * s + p.y * c); }
vec3 person() { float r = look.x * 97., h1_ = hc(r), h2_ = hc(r + 1.), h3_ = hc(r + 2.), h4_ = hc(r + 3.); bool sits = h2_ < .3;
  // everybody hears it at another moment, and sits down again at another one
  float loud = smoothstep(.06 + .5 * h1_, .32 + .55 * h1_, omen.x);
  // while it is quiet: now and then one of them claps, calls or stands up for a while
  float turn_ = t * .055 + h4_ * 7., when = fract(turn_), what = hc(r + floor(turn_) * 3.7), idle = what < .2 ? smoothstep(0., .06, when) * smoothstep(.42, .34, when) : 0.;
  // most wear white: a toga with a colored fold over the shoulder, or a plain tunic; a few are soldiers, some women, some have a wreath
  float rank = hc(r + 5.), extra = fract(part.x) > .05 && part.x > 1.1 ? 1. : 0.; bool toga = rank < .5, soldier = rank > .93, woman = !soldier && hc(r + 6.) < .34, wreath = !soldier && !woman && hc(r + 7.) < .3;
  float on = max(loud, idle), S = sits || (idle > loud && what > .07) ? 0. : on, pace = 1.7 + .7 * h3_, beat = t * pace + h4_;
  float act = loud > idle ? (sits ? 1. : h3_ * 4.) : what * 20.; // 0: both arms up, 1: claps, 2: a fist, 3: waves
  if (act < 1. && loud > idle && h4_ < .35) act = 1.5;
  float hop = act < 1. ? pow(abs(sin(beat * 3.14159)), .8) * .075 * S : .018 * abs(sin(beat * 3.14159)) * on, hips = mix(.26, .66, S) + hop, side = part.y;
  vec3 p, n = out_; if (part.x < .5) { p = mix(seated, standing, S); p.z += hop * smoothstep(0., .5, p.z); n = normalize(mix(out_, normalize(vec3(out_.x, out_.y, .001)), S)); }
  else { p = seated;
    if (extra > .5) { // whoever does not wear it has it folded away inside
      bool has = part.x < 2. ? toga || (woman && rank < .8) : part.x < 3.15 ? wreath : part.x < 3.25 ? woman : soldier;
      if (!has) p = vec3(0., 0., part.x < 2. ? .15 : .5); else if (part.x < 2.) p.z += (p.y + .02) * .85; }
    if (part.x > 3.5) { // an arm: how far the shoulder lifts it forward, how far the elbow bends, how far it stands out
      float clap = .5 + .5 * sin(beat * 6.28318 * 1.6), wave = sin(beat * 6.28318), up = 0., pump = pow(.5 + .5 * sin(beat * 6.28318), 2.);
      vec3 rest = vec3(.42 + .1 * h1_, 1.05 + .15 * h2_, .13 - .2 * h3_), to; bool one = side * (h1_ - .5) > 0.;
      if (act < 1.) to = vec3(2.75 + .12 * wave, .35 + .3 * pump, -.3 - .1 * wave * side); else if (act < 2.) to = vec3(.95 + .5 * h4_, 1.05, -.12 - .2 * clap); else if (act < 3.) to = one ? vec3(1.5 + 1.25 * pump, 1.7 - 1.4 * pump, -.12) : vec3(.5, 1.2, .1); else to = one ? vec3(2.7, .45, -.05 + .4 * wave) : rest;
      vec3 a = mix(rest, to, on); if (part.x > 4.5) { p.z += .175; bow(p.xz, a.y); p.z -= .175; bow(n.xz, a.y); }
      bow(p.xz, a.x); bow(n.xz, a.x); bow(p.yz, a.z * side); bow(n.yz, a.z * side); p += vec3(0., .172 * side, .285);
    } else if (part.x > 1.5) { float turn = (hc(floor(t * .23 + h1_ * 5.) + r) - .5) * 1.1 * (1. - loud), next = (hc(floor(t * .23 + h1_ * 5.) + 1. + r) - .5) * 1.1 * (1. - loud), a = mix(turn, next, smoothstep(.8, 1., fract(t * .23 + h1_ * 5.))); bow(p.xy, a); bow(n.xy, a); float nod = .12 - .25 * loud; p.z -= .36; bow(p.xz, -nod); p.z += .36; }
    float lean = (-.13 + .1 * h1_) * (1. - S) + .05 * sin(beat * 3.14159) * on, roll = .035 * sin(t * (.5 + .4 * h2_) + r) + .07 * sin(beat * 3.14159) * S;
    bow(p.xz, lean); bow(n.xz, lean); bow(p.yz, roll); bow(n.yz, roll); p.z += hips; }
  float tall = p.z; p *= look.y; bow(p.xy, seat.w); bow(n.xy, seat.w); n = normalize(n);
  vec3 white = mix(vec3(.62, .57, .48), vec3(.5, .43, .32), h3_), dyed = h1_ < .25 ? vec3(.33, .13, .07) : h1_ < .6 ? vec3(.44, .28, .1) : h1_ < .68 ? vec3(.3, .04, .045) : h1_ < .85 ? vec3(.12, .15, .22) : vec3(.2, .22, .11);
  vec3 cloth = soldier ? vec3(.36, .03, .025) : toga || h2_ < .55 ? white : dyed, fold = woman ? dyed : rank < .14 ? vec3(.22, .035, .2) : rank < .28 ? vec3(.36, .035, .035) : white * .82;
  vec3 skin = h3_ < .35 ? vec3(.44, .25, .155) : h3_ < .6 ? vec3(.29, .155, .09) : h3_ < .82 ? vec3(.53, .33, .22) : vec3(.15, .08, .05), hair = h4_ < .45 ? vec3(.025, .017, .012) : h4_ < .75 ? vec3(.09, .045, .022) : h4_ < .9 ? vec3(.2, .13, .07) : vec3(.32, .3, .28);
  if (extra > .5) paint = part.x < 2. ? fold : part.x < 3.15 ? vec3(.17, .22, .06) : part.x < 3.25 ? hair : vec3(.42, .03, .025);
  else paint = soldier && part.x > 2.5 && part.x < 3.5 ? vec3(.46, .29, .11) : part.x < 1.5 || (part.x > 3.5 && part.x < 4.5) ? cloth * (part.x < .5 ? .8 : 1.) : part.x > 2.5 && part.x < 3.5 ? hair : skin;
  // the last sun from the left, the evening sky from above; between the rows it is dark
  float shade = mix(.3, 1., smoothstep(-.02, .5, tall)); lit = vec3(1., .6, .28) * 1.75 * max(0., dot(n, normalize(vec3(-20., 6., 13.)))) * smoothstep(.12, .6, tall) + vec3(.42, .36, .42) * (.62 + .38 * n.z) * shade;
  return seat.xyz + p; }
`
