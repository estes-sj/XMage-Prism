import { FLAME } from '../fx/flames'
import { stirNow } from './stir'

/**
 * Draws a painted room that moves: its steady light and its flickering light are two pictures (design/arenas), added
 * here with the second one alive, so a fire lights the whole room as it burns. Flames, fans, arcs and lava are shaders
 * at the places the room lists.
 */
export type Mark = { kind: 'flame' | 'fire' | 'fan' | 'arc' | 'window' | 'pulse' | 'lava' | 'water' | 'shaft'; at: [number, number][]; color?: [number, number, number]; speed?: number }

const KINDS: Mark['kind'][] = ['flame', 'fire', 'fan', 'arc', 'window', 'pulse', 'lava', 'water', 'shaft']

const LIB = `#version 300 es
precision highp float; uniform float t; uniform sampler2D A, B; uniform float dim, flare, zap, low; uniform vec3 wash;
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float a = .5, v = 0.; for (int i = 0; i < 4; i++) { v += a * ns(p); p = mat2(.8, .6, -.6, .8) * p * 2.03 + 7.1; a *= .5; } return v; }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)) * 4.; }
vec3 tone(vec3 x) { return pow(clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }
${FLAME}
// an arc strikes for a third of a second, now and then; its light and its line ask the same clock
float strike(float seed) { float k = t * .55 + seed * 7.; float f = fract(k); return step(.45, h1(vec2(floor(k), seed))) * step(f, .3) * (.45 + .55 * h1(vec2(floor(t * 24.), seed))) * ss(.3, .16, f); }
float arc(float seed) { return max(strike(seed), zap * (.6 + .4 * h1(vec2(floor(t * 30.), seed)))); }
// how bright the fires burn: more after a big hit, less once players are out
#define LIVE ((1. + 1.1 * flare) * low)
float flick(vec2 p) { return .8 + .28 * ns(p * 3.5 + vec2(t * 1.9, 3.)) + .16 * ns(p * 5. + vec2(9., t * 5.3)); }
`
const ROOM_V = `#version 300 es
uniform vec4 fit; out vec2 uv; void main() { vec2 v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; uv = (v - .5) * fit.zw + .5 + fit.xy; gl_Position = vec4(v.x * 2. - 1., 1. - v.y * 2., 0, 1); }`
const ROOM_F = `${LIB} in vec2 uv; out vec4 o; uniform float arcs;
void main() { float k = arcs > .5 ? .55 + 1.5 * max(arc(1.), arc(2.)) + .5 * flare : flick(uv) * LIVE; vec3 a = lin(texture(A, uv).rgb), b = lin(texture(B, uv).rgb) * k; float w = max(wash.r, max(wash.g, wash.b)); vec3 c = a + b; c = mix(c, dot(c, vec3(.3, .5, .2)) * wash * 2.4, .72 * w);
  o = vec4(tone(c) * dim, 1); }`
const MARK_V = `#version 300 es
layout(location = 0) in vec3 p; layout(location = 1) in vec3 q; layout(location = 2) in vec4 a; layout(location = 3) in vec3 c;
uniform vec4 fit; out vec3 w; flat out vec4 s; flat out vec3 col; void main() { w = q; s = a; col = c; vec2 v = (p.xy - .5 - fit.xy) / fit.zw + .5; gl_Position = vec4(v.x * 2. - 1., 1. - v.y * 2., 0, 1); }`
// s: kind, seed, width over height, speed
const MARK_F = `${LIB} in vec3 w; flat in vec4 s; flat in vec3 col; out vec4 o;
void main() { vec2 u = w.xy / w.z; float r = s.y; int k = int(s.x + .5); vec3 c = vec3(0); float al = 0.;
  vec3 hot = col.r == 1. ? vec3(3.2, 1.9, .7) : col * 1.3; // a flame's own color
  if (k == 0) { // a candle flame: a teardrop that leans, blue at its foot, in a soft halo
    vec2 p = vec2((u.x - .5) * s.z, 1. - u.y) * 2.6 - vec2(0, .7); p.x += (ns(vec2(t * 1.7, r * 9.)) - .5) * .5 * ss(0., 1., p.y); float h = 1. + .22 * (ns(vec2(t * 4.1, r * 5.)) - .5);
    float y = p.y / h, wd = .2 * sqrt(max(0., y)) * (1. - y) * 2.1; float body = ss(wd + .05, wd - .06, abs(p.x)) * step(0., y) * step(y, 1.); c = mix(vec3(.25, .4, 1.1), hot, ss(.02, .3, y)) * body; c += hot * vec3(.31, .26, .23) * .34 * exp(-dot(p - vec2(0, .45), p - vec2(0, .45)) * 1.9) * (.8 + .4 * ns(vec2(t * 3., r)));
    c *= ss(0., .25, min(min(u.x, 1. - u.x), min(u.y, 1. - u.y)));
  } else if (k == 1) { // a wood fire, or the fire in a bowl
    // drawn on a wider and taller quad than its place, which leaves room for its light
    vec2 p = vec2((u.x - .5) * 2. * 1.5, (1. - u.y) * 1.45 - .12); float f = heat(p, s.z / 1.5 * 1.45, r); c = blazing(f, col.r == 1. ? vec3(-1) : col); al = .8 * ss(.05, .5, f); c += hot * vec3(.3, .2, .12) * .3 * exp(-dot(p * vec2(1.1, 1.7) - vec2(0, .5), p * vec2(1.1, 1.7) - vec2(0, .5)) * 1.8) * (.8 + .4 * ns(vec2(t * 3., r)));
    c *= ss(0., .2, min(min(u.x, 1. - u.x), min(u.y, 1. - u.y + .12)));
  } else if (k == 2) { // a fan behind its grille: curved blades that catch the light
    vec2 p = u * 2. - 1.; float d = length(p), a = atan(p.y, p.x) + t * s.w + d * .9; if (d > 1.) discard; float b = fract(a / 6.28318 * 14.); float lit = .25 + .75 * pow(b, 1.6); vec3 m = mix(vec3(.015), col, lit * ss(.16, .3, d)) ;
    m *= .55 + .45 * dot(normalize(p + .001), vec2(-.5, -.8)); m = mix(m, col * 1.7, ss(.2, .17, d) * (.5 + .5 * (1. - d / .2))); m *= ss(0., .04, abs(b - .5) < .5 ? min(b, 1. - b) : 0.) ; c = m; al = ss(1., .97, d);
  } else if (k == 3) { // an arc between two points
    float on = arc(1. + step(.5, r)); vec2 p = vec2(u.x, (u.y - .5) * 2.); float e = sin(3.14159 * p.x), sd = floor(t * 24.); float off = ((fbm(vec2(p.x * 5., sd * 1.7 + r * 30.)) - .5) * 1.1 + (ns(vec2(p.x * 26., sd)) - .5) * .16) * e; float d = abs(p.y - off) + .002;
    c = (vec3(.5, .75, 1.6) * .012 / d + vec3(2.5, 3., 4.) * ss(.035, .0, d)) * on * ss(0., .02, p.x) * ss(1., .98, p.x) * ss(1., .6, abs(p.y));
  } else if (k == 4) { // clouds pass the moon behind the panes
    float n = fbm(vec2(u.x * 2.2 - t * .035, u.y * 2.6) + r * 9.); vec2 m = (u - vec2(.62, .27)) * vec2(1., 1.45); float moon = ss(.115, .1, length(m)); c = col * (moon * 2.4 * (1. - .75 * ss(.45, .7, n)) + .55 * exp(-length(m) * 4.) + .35 * ss(.4, .75, n) * exp(-length(m) * 2.5));
  } else if (k == 5) { // something that glows and breathes
    vec2 p = u * 2. - 1.; float b = .55 + .45 * sin(t * s.w + r * 6.28); c = col * exp(-dot(p, p) * 3.2) * b * ss(1., .7, max(abs(p.x), abs(p.y)));
  } else if (k == 6) { // lava: dark crust that drifts on the glow
    vec2 q = vec2(u.x * s.z, u.y) * 5.; q.x -= t * s.w; float n = fbm(q + 1.5 * vec2(fbm(q * .7 + t * .05), fbm(q * .7 + 5.))); float g = pow(1. - abs(n * 2. - 1.), 5.); c = vec3(2.8, .62, .06) * g * (.8 + .4 * ns(q * .5 + t * .4)); float e = ss(0., .16, min(u.y, 1. - u.y)) * ss(0., .05, min(u.x, 1. - u.x)); c *= e;
  } else if (k == 7) { // light on moving water
    vec2 q = vec2(u.x * s.z, u.y * 1.6) * 3.2; float a = ns(q + vec2(t * .3, t * .17)), b = ns(q * 1.6 - vec2(t * .24, -t * .2) + 5.); float g = pow(1. - abs(a + b - 1.), 5.); c = col * g * .4; c *= ss(0., .2, min(u.y, 1. - u.y)) * ss(0., .12, min(u.x, 1. - u.x));
  } else { // shafts of light that slowly turn
    float n = ns(vec2(u.x * 7. + t * .05, t * .04 + r * 9.)) * ns(vec2(u.x * 17. - t * .04, 4. + r)); c = col * pow(n * 1.8, 2.) * ss(1., .1, u.y) * ss(0., .22, min(u.x, 1. - u.x));
  }
  if (k < 2 || k == 5) c *= LIVE;
  o = vec4((1. - exp(-c)) * dim, al); }`

/** how tall a candle's flame can be, in parts of the picture */
const BOWL = 0.03

/** the corners of each mark's quad, clockwise from the top left, in parts of the picture */
function quadOf(m: Mark, ratio: number): { q: [number, number][]; wide: number; fire?: boolean } {
  const [a, b, c] = m.at
  // a tall flame burns in a bowl, not on a candle
  const bowl = m.kind === 'flame' && a[1] - b[1] > BOWL
  if (m.kind === 'fire' || bowl) {
    const [x, y, w, h] = bowl ? [a[0], a[1], ((a[1] - b[1]) * 0.95) / ratio, a[1] - b[1]] : [(a[0] + b[0]) / 2, a[1], b[0] - a[0], a[1] - c[1]]
    const [l, top, foot] = [(w * 1.5) / 2, y - h * 1.33, y + h * 0.12]
    return { q: [[x - l, top], [x + l, top], [x + l, foot], [x - l, foot]], wide: (l * 2 * ratio) / (foot - top), fire: true }
  }
  if (m.kind === 'flame') {
    // the quad reaches past the flame, for its halo
    const h = Math.max(0.004, a[1] - b[1]) * 2.6
    const w = (h / ratio) * 1.3
    const y = a[1] + (0.7 / 2.6) * h
    return { q: [[a[0] - w / 2, y - h], [a[0] + w / 2, y - h], [a[0] + w / 2, y], [a[0] - w / 2, y]], wide: 1.3 }
  }
  if (m.kind === 'arc') {
    const [dx, dy] = [(b[0] - a[0]) * ratio, b[1] - a[1]]
    const [nx, ny] = [(dy * 0.4) / ratio, -dx * 0.4]
    return { q: [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], wide: 1 }
  }
  const [p, q, r, s] = m.at
  return { q: [s, r, q, p], wide: Math.hypot((q[0] - p[0]) * ratio, q[1] - p[1]) / Math.max(0.001, Math.hypot((s[0] - p[0]) * ratio, s[1] - p[1])) }
}

/** how much nearer each corner is, so a round fan stays round when seen from the side */
export function nearness([a, b, c, d]: [number, number][]): number[] {
  // from where the diagonals cross, how far each corner is against the one across
  const [ux, uy, vx, vy] = [c[0] - a[0], c[1] - a[1], d[0] - b[0], d[1] - b[1]]
  const det = ux * vy - uy * vx
  if (Math.abs(det) < 1e-9) return [1, 1, 1, 1]
  const k = ((b[0] - a[0]) * vy - (b[1] - a[1]) * vx) / det
  const m = ((b[0] - a[0]) * uy - (b[1] - a[1]) * ux) / det
  if (k <= 0 || k >= 1 || m <= 0 || m >= 1) return [1, 1, 1, 1]
  return [1 / (1 - k), 1 / (1 - m), 1 / k, 1 / m]
}

export interface Room { draw: (seconds: number, dim: number, /** what is left of the candles' light */ low?: number) => void; size: (w: number, h: number) => void; free: () => void }

export function makeRoom(canvas: HTMLCanvasElement, steady: HTMLImageElement, moving: HTMLImageElement, marks: Mark[]): Room | null {
  const g = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!g) return null
  const program = (v: string, f: string) => {
    const p = g.createProgram()
    for (const [kind, text] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]] as const) {
      const s = g.createShader(kind)!
      g.shaderSource(s, text)
      g.compileShader(s)
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s) ?? 'shader')
      g.attachShader(p, s)
    }
    g.linkProgram(p)
    return p
  }
  const room = program(ROOM_V, ROOM_F)
  const mark = program(MARK_V, MARK_F)
  ;[steady, moving].forEach((img, i) => {
    g.activeTexture(g.TEXTURE0 + i)
    g.bindTexture(g.TEXTURE_2D, g.createTexture())
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img)
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v)
  })
  const ratio = steady.naturalWidth / steady.naturalHeight
  const out: number[] = []
  marks.forEach((m, i) => {
    const { q, wide, fire } = quadOf(m, ratio)
    const near = nearness(q)
    const uv = [[0, 0], [1, 0], [1, 1], [0, 1]]
    for (const j of [0, 1, 2, 0, 2, 3]) out.push(q[j][0], q[j][1], 0, uv[j][0] * near[j], uv[j][1] * near[j], near[j], KINDS.indexOf(fire ? 'fire' : m.kind), (i * 0.618) % 1, wide, m.speed ?? 1, ...(m.color ?? [1, 1, 1]))
  })
  const vao = g.createVertexArray()
  g.bindVertexArray(vao)
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
  g.bufferData(g.ARRAY_BUFFER, new Float32Array(out), g.STATIC_DRAW)
  for (const [i, n, at] of [[0, 3, 0], [1, 3, 3], [2, 4, 6], [3, 3, 10]]) {
    g.enableVertexAttribArray(i)
    g.vertexAttribPointer(i, n, g.FLOAT, false, 52, at * 4)
  }
  const none = g.createVertexArray()
  const arcs = marks.some((m) => m.kind === 'arc') ? 1 : 0
  const fit = [0, 0, 1, 1]
  let last: [number, number, number] | null = null
  const made: Room = {
    size(w, h) {
      if (w === canvas.width && h === canvas.height && last) return
      canvas.width = w
      canvas.height = h
      g.viewport(0, 0, w, h)
      // like background-size: cover
      const k = w / h / ratio
      fit.splice(2, 2, Math.min(1, k), Math.min(1, 1 / k))
      // a new size empties the canvas: drawn again at once, or it would blink black
      if (last) made.draw(...last)
    },
    draw(seconds, dim, low = 1) {
      last = [seconds, dim, low]
      const { flare, zap, wash } = stirNow()
      for (const p of [room, mark]) {
        g.useProgram(p)
        g.uniform1f(g.getUniformLocation(p, 't'), seconds)
        g.uniform1f(g.getUniformLocation(p, 'dim'), dim)
        g.uniform1f(g.getUniformLocation(p, 'arcs'), arcs)
        g.uniform1f(g.getUniformLocation(p, 'flare'), flare)
        g.uniform1f(g.getUniformLocation(p, 'zap'), zap)
        g.uniform1f(g.getUniformLocation(p, 'low'), low)
        g.uniform3fv(g.getUniformLocation(p, 'wash'), wash)
        g.uniform4fv(g.getUniformLocation(p, 'fit'), fit)
        g.uniform1i(g.getUniformLocation(p, 'A'), 0)
        g.uniform1i(g.getUniformLocation(p, 'B'), 1)
        if (p === room) {
          g.disable(g.BLEND)
          g.bindVertexArray(none)
          g.drawArrays(g.TRIANGLES, 0, 3)
        } else {
          g.enable(g.BLEND)
          g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA)
          g.bindVertexArray(vao)
          g.drawArrays(g.TRIANGLES, 0, out.length / 13)
        }
      }
    },
    free: () => g.getExtension('WEBGL_lose_context')?.loseContext(),
  }
  return made
}
