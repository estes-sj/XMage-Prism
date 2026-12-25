/**
 * Fire for High detail: tongues with a clear edge that lean, split and tear off, from one shader. The rooms draw it in
 * place (arena/live.ts); effects get it as a picture on their own canvas. Without WebGL 2 the effects keep their puffs.
 */

/** needs `t` and a noise `ns(vec2)` of 0 to 1. p: x from -1 to 1 across the base, y from 0 at the base to 1; wide: width over height. Returns heat, 0 to 1. */
export const FLAME = `
float heat(vec2 p, float wide, float r) {
  float up = t * 1.55 + r * 17.; vec2 q = vec2(p.x * .5 * wide, p.y);
  q.x += (ns(vec2(q.x * 2.2 + r * 9., q.y * 1.7 - up)) - .5) * .5 * p.y + (ns(vec2(q.x * 7. - r * 5., q.y * 5. - up * 2.6)) - .5) * .13 * min(1., p.y * 3.);
  float n = max(1., floor(wide * 3.2 + .5)), v = 0., gap = wide * .8 / n;
  for (float i = 0.; i < 9.; i++) { if (i >= n) break;
    float a = fract(r * 7.3 + i * .618), c = (i - (n - 1.) * .5) * gap, side = abs(c) / (.5 * wide);
    float tall = (.98 - .55 * side * side) * (.62 + .2 * a + .42 * ns(vec2(t * (1.3 + a) + i * 5.7, r * 31.)));
    float y = q.y / tall, w = (n > 1. ? gap * 1.05 : wide * .36) * pow(max(0., 1. - y), .75) * (.62 + .55 * ss(0., .22, y));
    if (y < 1. && w > 0.) { float k = pow(max(0., 1. - abs(q.x - c) / (w + .001)), .9) * (1. - .4 * y); v = max(v, k) + .5 * min(v, k); } }
  // what tears off: dark gaps that climb through the upper half
  float tear = ns(vec2(q.x * 5.5 + r * 3., q.y * 3.4 - up * 1.9)) * .65 + ns(vec2(q.x * 13., q.y * 7. - up * 3.4)) * .35;
  v = v * 1.12 - ss(.3, .85, tear + p.y * .28 - .1) * (.5 + .95 * p.y);
  // strands that run up through the body
  v -= .5 * ss(.45, .9, ns(vec2(q.x * 11. + r * 7., q.y * 2.3 - up * 2.1))) * ss(0., .35, v);
  // near the base it burns thinner: what feeds it shows through
  v *= .62 + .38 * ss(0., .3, p.y);
  return clamp(v, 0., 1.) * ss(-.01, .05, p.y) * ss(1., .86, p.y) * ss(1., .9, abs(p.x));
}
// the color of a heat: red at the rim, orange, then yellow, hardly ever white; tint: another fire's color
vec3 blazing(float v, vec3 tint) { float e = ss(.02, .22, v); return tint.r < 0. ? vec3(2.6, .34, .03) * e + vec3(.9, .75, .06) * ss(.2, .7, v) + vec3(.4, 1.2, .7) * ss(.6, 1.05, v) : tint * e * (.45 + 1.1 * v) + vec3(.9) * ss(.6, 1., v); }
`

const VS = '#version 300 es\nout vec2 u; void main() { vec2 v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; u = v; gl_Position = vec4(v * 2. - 1., 0, 1); }'
const FS = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform float t, wide, seed, blast;
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float a = .5, v = 0.; for (int i = 0; i < 5; i++) { v += a * ns(p); p = mat2(.8, .6, -.6, .8) * p * 2.03 + 7.1; a *= .5; } return v; }
${FLAME}
void main() {
  if (blast < 0.) {
    // seen large, a flame is bright strands around darker, see-through gaps
    float v = heat(vec2(u.x * 2. - 1., u.y), wide, seed); vec2 q = vec2(u.x * wide * 5., u.y * 2.4 - t * 2.3) + seed * 31.; float n = 1. - abs(2. * fbm(q + .9 * vec2(fbm(q * .8 + 3.), 0)) - 1.);
    v *= .22 + 1.05 * pow(n, 2.2); vec3 c = (1. - exp(-blazing(v * 1.15, vec3(-1)))) * ss(.02, .34, v); o = vec4(c, max(c.r, max(c.g, c.b)) * .92); o.rgb = min(o.rgb, o.aaa); return; }
  // a burst: fire that boils outward, cools from its rim and leaves smoke
  vec2 p = u * 2. - 1.; float d = length(p), r = .28 + .6 * (1. - pow(1. - blast, 3.)); vec2 q = p * 2.6 / (r + .2) + seed * 40.;
  float n = fbm(q + 1.3 * vec2(fbm(q + blast * 1.5), fbm(q + 9. - blast)) - p * blast * 2.2);
  float body = ss(0., .3, r - d + (n - .5) * .62), vein = 1. - abs(2. * fbm(q * 1.7 + 2.2 * n + blast) - 1.), hot = clamp(body * (1.35 - 1.45 * blast) * (.12 + 1.15 * pow(vein, 2.4)) + body * (.55 - 1.6 * blast), 0., 1.);
  float smoke = body * ss(.12, .45, blast) * ss(1., .55, blast) * .75; vec3 c = (1. - exp(-blazing(hot, vec3(-1)))) * ss(.03, .3, hot); float a = max(smoke, max(c.r, c.g)); a *= ss(1., .85, d); c *= ss(1., .85, d);
  o = vec4(max(c, vec3(.13, .11, .1) * (.6 + .8 * n) * a), a);
}`

const SIDE = 320
let gl: WebGL2RenderingContext | null | undefined
let at: Record<string, WebGLUniformLocation | null> = {}

function start(): WebGL2RenderingContext | null {
  const canvas = Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE })
  const g = canvas.getContext('webgl2', { antialias: false, depth: false })
  if (!g) return null
  const p = g.createProgram()
  for (const [kind, text] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) {
    const s = g.createShader(kind)!
    g.shaderSource(s, text)
    g.compileShader(s)
    g.attachShader(p, s)
  }
  g.linkProgram(p)
  if (!g.getProgramParameter(p, g.LINK_STATUS)) return null
  g.useProgram(p)
  at = Object.fromEntries(['t', 'wide', 'seed', 'blast'].map((n) => [n, g.getUniformLocation(p, n)]))
  return g
}

function picture(t: number, wide: number, seed: number, blast: number): HTMLCanvasElement | null {
  if (gl === undefined) gl = typeof document === 'undefined' ? null : start()
  // a lost card is asked for again by the next fire
  if (gl?.isContextLost()) gl = undefined
  if (!gl) return null
  gl.uniform1f(at.t, t)
  gl.uniform1f(at.wide, wide)
  gl.uniform1f(at.seed, (seed * 0.618) % 1)
  gl.uniform1f(at.blast, blast)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  return gl.canvas as HTMLCanvasElement
}

type G = CanvasRenderingContext2D

/** flames `w` wide and `high` tall standing on a point, leaning by `turn`; false when this device cannot draw them */
export function flames(g: G, x: number, y: number, w: number, high: number, t: number, seed: number, a = 1, turn = 0): boolean {
  if (a <= 0 || w < 1 || high < 1) return true
  const p = picture(t, w / high, seed, -1)
  if (!p) return false
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.globalAlpha *= Math.min(1, a)
  g.drawImage(p, -w / 2, -high, w, high)
  g.restore()
  return true
}

/** a burst of fire `r` in radius, `u` from 0 to 1 of its way into smoke */
export function fireBurst(g: G, x: number, y: number, r: number, u: number, seed: number): boolean {
  if (u <= 0 || u >= 1) return true
  const p = picture(0, 1, seed, u)
  if (!p) return false
  g.drawImage(p, x - r, y - r, r * 2, r * 2)
  return true
}
