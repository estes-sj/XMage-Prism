import { CROWD, figure, seats, STRIDE } from './crowd'
import { playingNow } from '../../../lib/sound/bard'
import { KINDS, LIB, markShader } from './looks'
import { armNow, frameAt } from './smith'
import { stirNow } from './stir'

/**
 * Draws a painted room that moves: its steady light and its flickering light are two pictures (design/arenas), added
 * here with the second one alive, so a fire lights the whole room as it burns. Flames, fans, arcs and lava are shaders
 * at the places the room lists.
 */
export type Mark = { kind: 'crowd' | 'gate' | 'bloom' | 'koi' | 'petals' | 'flame' | 'fire' | 'fan' | 'arc' | 'window' | 'pulse' | 'lava' | 'water' | 'shaft' | 'spout' | 'bubbles' | 'jelly' | 'ships' | 'ghost' | 'bats' | 'rumble' | 'sway' | 'bard' | 'smoke' | 'dragon' | 'hand' | 'blow' | 'swing' | 'smith' | 'crystal' | 'under' | 'beast' | 'gust' | 'books' | 'storm' | 'flash' | 'snow' | 'ship' | 'steam' | 'stag' | 'nap' | 'turn' | 'curl'; at: [number, number][]; /** of a crowd: the camera of the picture, and how near and how far its distances go */ view?: number[]; deep?: [number, number]; color?: [number, number, number]; speed?: number; /** how thick a tentacle is at its root */ thick?: number; /** a page turns over */ page?: number; /** one single thing goes around */ thing?: number; /** of a part that swings: where its picture lies, and how high it is held there */ crop?: number[]; raised?: number; /** of the smith: how many pictures of him lie side by side and one below the other, when in a blow each is, his poses, and where his joints are */ grid?: [number, number]; times?: number[]; poses?: number[][]; rig?: number[] }

/** how many places of the picture itself can move: air over a fire, plants in a current, ground that shakes */
const ZONES = 32

const ROOM_V = `#version 300 es
uniform vec4 fit; out vec2 uv; void main() { vec2 v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; uv = (v - .5) * fit.zw + .5 + fit.xy; gl_Position = vec4(v.x * 2. - 1., 1. - v.y * 2., 0, 1); }`
const ROOM_F = `${LIB} in vec2 uv; out vec4 o; uniform float arcs;
uniform vec4 Z[${ZONES}]; uniform vec3 K[${ZONES}]; uniform int zones; uniform vec3 song;
// Z: the middle of its foot, half its width, its height; K: 0 air over a fire, 1 sways, 2 shakes, 3 the bard, 4 his hand, 5 a sleeper's head, 6 its eye, 7 a sleeper's flank; seed; speed
void main() { vec2 p = uv; float near = 0., shut = 0., eye = 0.;
  for (int i = 0; i < zones; i++) { vec2 d = (uv - Z[i].xy) / Z[i].zw; float up = -d.y, r = K[i].y; if (abs(d.x) > 3. || up < -1.5 || up > 3.) continue;
    if (K[i].x < .5) { near += exp(-dot(d * vec2(.9, .8), d * vec2(.9, .8))) * (ns(vec2(t * 6.5, r * 40.)) + .5 * ns(vec2(t * 15., r * 9.)) - .75); float w = exp(-d.x * d.x * 2.) * ss(.5, 1., up) * ss(3., 1.3, up); p.x += (ns(vec2(uv.x * 90., uv.y * 70. + t * 2.6)) - .5) * .0036 * w; }
    else if (K[i].x < 1.5) { float w = ss(1.1, .6, abs(d.x)) * ss(0., .1, up) * ss(1.25, .95, up); p.x -= sin(t * K[i].z + up * 2.2 + r * 6.3 + uv.x * 30.) * up * up * Z[i].z * .22 * w * (1. + .9 * omen.x); }
    else if (K[i].x > 6.5) { float w = ss(1.15, .4, length(vec2(d.x, up - .4))); p.y += Z[i].w * .045 * breath() * w * max(0., up); p.x -= d.x * Z[i].z * .02 * breath() * w; }
    else if (K[i].x > 5.5) { if (length(d) < 1.) { eye = 1.; shut = ss(-.12, .12, up - 2. * lids() + 1.); } }
    else if (K[i].x > 4.5) { float w = ss(1.5, .7, abs(d.x)) * ss(-.25, .2, up) * ss(1.5, .8, up); p.y += Z[i].w * w * (.022 * breath() + .05 * omen.x); p.x -= d.x * Z[i].z * .012 * w * breath(); }
    else if (K[i].x > 3.5) p.y -= cos(song.z * 3.14159) * Z[i].w * .13 * ss(1.25, .8, length(d)) * song.x;
    else if (K[i].x > 2.5) { float w = ss(1.2, .7, abs(d.x) * (1. + .9 * ss(.6, .9, up))) * ss(0., .12, up) * ss(1.4, 1.1, up) * song.x, b = song.y * 1.5708; p.x -= sin(b) * up * up * Z[i].z * .04 * w; p.y += (.5 - .5 * cos(b * 4.)) * Z[i].w * .012 * w * ss(.75, 1.05, up); }
    else { float w = ss(1.15, .5, length(d * vec2(1., 1.) + vec2(0, .5))) * quake(r); p += (vec2(h1(vec2(floor(t * 28.), r)), h1(vec2(r, floor(t * 28.)))) - .5) * vec2(.004, .006) * w; p.y += Z[i].w * .1 * w * (.6 + .4 * sin(t * 9.)); } }
  float k = arcs > .5 ? .55 + 1.5 * max(arc(1.), arc(2.)) + .5 * flare : (flick(uv) + .55 * near) * LIVE; vec3 a = lin(texture(A, p).rgb), b = lin(texture(B, p).rgb) * max(.2, k); b = mix(b * (1. + 1.2 * omen.x * eye), vec3(.1, .011, .008), shut * ss(.12, .4, b.r - 1.6 * b.b)); float w = max(wash.r, max(wash.g, wash.b)); vec3 c = a + b; c = mix(c, dot(c, vec3(.3, .5, .2)) * wash * 2.4, .72 * w);
  o = vec4(tone(c) * dim, 1); }`
const MARK_V = `#version 300 es
layout(location = 0) in vec3 p; layout(location = 1) in vec3 q; layout(location = 2) in vec4 a; layout(location = 3) in vec3 c;
uniform vec4 fit; out vec3 w; out vec2 pic; flat out vec4 s; flat out vec3 col; void main() { w = q; pic = p.xy; s = a; col = c; vec2 v = (p.xy - .5 - fit.xy) / fit.zw + .5; gl_Position = vec4(v.x * 2. - 1., 1. - v.y * 2., 0, 1); }`
// a part of the picture that turns around a joint; x and z are what a step to the side and one up are in the picture
const ARM_V = `#version 300 es
uniform vec4 fit, crop; uniform vec2 at, x, z, smith; out vec2 uv;
void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); uv = q; mat2 A = mat2(x - at, z - at); vec2 p = inverse(A) * (mix(crop.xy, crop.zw, q) - at); float c = cos(smith.x), s = sin(smith.x); p = at + A * vec2(p.x * c - p.y * s, p.x * s + p.y * c);
  vec2 v = (p - .5 - fit.xy) / fit.zw + .5; gl_Position = vec4(v.x * 2. - 1., 1. - v.y * 2., 0, 1); }`
const ARM_F = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D C; uniform float dim, flare; void main() { o = texture(C, uv); o.rgb *= dim * (1. + .3 * flare); }`

// the smith: one picture of him for each of his poses, and between two of them a little of both
const POSE_V = `#version 300 es
uniform vec4 fit, crop; out vec2 uv; void main() { uv = vec2(gl_VertexID & 1, gl_VertexID >> 1); vec2 v = (mix(crop.xy, crop.zw, uv) - .5 - fit.xy) / fit.zw + .5; gl_Position = vec4(v.x * 2. - 1., 1. - v.y * 2., 0, 1); }`
const POSE_F = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D C; uniform float dim, flare; uniform vec2 smith, grid;
vec4 one(float n) { n = mod(n, grid.x * grid.y); return texture(C, (vec2(mod(n, grid.x), floor(n / grid.x)) + clamp(uv, .004, .996)) / grid); }
void main() { o = mix(one(floor(smith.x)), one(floor(smith.x) + 1.), fract(smith.x)); o.rgb *= dim * (1. + .3 * flare); }`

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

/** the people of a crowd, behind whatever stands before them in the picture: D tells how far away everything is */
const PEOPLE_V = `#version 300 es
precision highp float; ${CROWD}
uniform vec4 fit; uniform mat4 view; uniform vec2 deep; out vec3 pic; void main() { vec4 c = view * vec4(person(), 1.); vec2 p = vec2(c.x, -c.y) / c.w * .5 + .5; pic = vec3(p, (c.w - deep.x) / (deep.y - deep.x)); vec2 v = (p - .5 - fit.xy) / fit.zw + .5; gl_Position = vec4(v.x * 2. - 1., 1. - v.y * 2., pic.z * 2. - 1., 1); }`
const PEOPLE_F = `#version 300 es
precision highp float; in vec3 pic, paint, lit; out vec4 o; uniform sampler2D D; uniform float dim, flare; uniform vec3 wash;
void main() { if (pic.z > texture(D, pic.xy).r + .014) discard; vec3 c = paint * lit * (1. + .4 * flare); float w = max(wash.r, max(wash.g, wash.b)); c = mix(c, dot(c, vec3(.3, .5, .2)) * wash * 2.4, .72 * w);
  c = clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.); o = vec4(pow(c, vec3(1. / 2.2)) * dim, 1); }`

/** puts everybody in their seat */
function seat(g: WebGL2RenderingContext, p: WebGLProgram, m: Mark) {
  const { points, index } = figure(), who = seats(false), vao = g.createVertexArray()
  g.bindVertexArray(vao)
  const fill = (data: Float32Array, numbers: number, each: number, parts: [string, number, number][]) => {
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
    g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW)
    for (const [name, size, at] of parts) {
      const i = g.getAttribLocation(p, name)
      if (i < 0) continue
      g.enableVertexAttribArray(i)
      g.vertexAttribPointer(i, size, g.FLOAT, false, numbers * 4, at * 4)
      g.vertexAttribDivisor(i, each)
    }
  }
  fill(points, STRIDE, 0, [['seated', 3, 0], ['standing', 3, 3], ['out_', 3, 6], ['part', 2, 9]])
  fill(who, 6, 1, [['seat', 4, 0], ['look', 2, 4]])
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer())
  g.bufferData(g.ELEMENT_ARRAY_BUFFER, index, g.STATIC_DRAW)
  g.useProgram(p)
  g.uniformMatrix4fv(g.getUniformLocation(p, 'view'), false, m.view!)
  g.uniform2fv(g.getUniformLocation(p, 'deep'), m.deep!)
  g.uniform1i(g.getUniformLocation(p, 'D'), 3)
  return { vao, corners: index.length, count: who.length / 6 }
}

export interface Room { draw: (seconds: number, dim: number, /** what is left of the candles' light */ low?: number) => void; size: (w: number, h: number) => void; free: () => void }

export async function makeRoom(canvas: HTMLCanvasElement, steady: HTMLImageElement, moving: HTMLImageElement, marks: Mark[], arm?: HTMLImageElement, deep?: HTMLImageElement): Promise<Room | null> {
  const crowd = deep && marks.find((m) => m.kind === 'crowd' && m.view)
  const g = canvas.getContext('webgl2', { alpha: false, antialias: !!crowd, powerPreference: 'low-power' })
  if (!g) return null
  const program = (v: string, f: string) => {
    const p = g.createProgram()
    for (const [kind, text] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]] as const) {
      const s = g.createShader(kind)!
      g.shaderSource(s, text)
      g.compileShader(s)
      g.attachShader(p, s)
    }
    g.linkProgram(p)
    return p
  }
  const room = program(ROOM_V, ROOM_F)
  const mark = program(MARK_V, markShader(marks))
  const swing = arm && marks.find((m) => m.kind === 'swing' || m.kind === 'smith')
  const turn = swing ? (swing.grid ? program(POSE_V, POSE_F) : program(ARM_V, ARM_F)) : null
  // some cards take a while to build these: the page goes on meanwhile, and the still picture shows
  const built = g.getExtension('KHR_parallel_shader_compile')
  const people = crowd ? program(PEOPLE_V, PEOPLE_F) : null
  for (const p of [room, mark, turn, people]) {
    if (!p) continue
    while (built && !g.isContextLost() && !g.getProgramParameter(p, built.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 30))
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(`room: ${g.getProgramInfoLog(p)} ${g.getAttachedShaders(p)?.map((s) => g.getShaderInfoLog(s))}`)
  }
  ;[steady, moving].forEach((img, i) => {
    g.activeTexture(g.TEXTURE0 + i)
    g.bindTexture(g.TEXTURE_2D, g.createTexture())
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img)
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v)
  })
  if (arm) {
    g.activeTexture(g.TEXTURE2)
    g.bindTexture(g.TEXTURE_2D, g.createTexture())
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, arm)
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v)
  }
  if (deep) {
    g.activeTexture(g.TEXTURE3)
    g.bindTexture(g.TEXTURE_2D, g.createTexture())
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, deep)
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v)
  }
  const ratio = steady.naturalWidth / steady.naturalHeight
  const out: number[] = []
  const zones: number[][] = []
  marks.forEach((m, i) => {
    const seed = (i * 0.618) % 1
    if (m.kind === 'bard') {
      // his seat, his head, the hand that plucks
      const [seat, head, hand] = m.at
      const tall = seat[1] - head[1]
      zones.push([seat[0], seat[1], (tall * 0.75) / ratio, tall, 3, seed, 1], [hand[0], hand[1], (tall * 0.16) / ratio, tall * 0.16, 4, seed, 1])
      return
    }
    // these two move in 3D only
    if (m.kind === 'swing' || m.kind === 'smith' || m.kind === 'turn' || m.kind === 'curl' || m.kind === 'crowd') return
    if (m.kind === 'nap') {
      // the foot and the top of its back, and one end of it
      const [foot, top, end] = m.at
      zones.push([foot[0], foot[1], Math.abs(end[0] - foot[0]), foot[1] - top[1], 7, seed, 1])
      return
    }
    if (m.kind === 'dragon') {
      // the foot and the top of its head, a cheek, both eyes and how big one is
      const [foot, top, cheek, left, right, lid] = m.at
      const half = Math.abs(lid[1] - left[1])
      zones.push([foot[0], foot[1], Math.abs(cheek[0] - foot[0]), foot[1] - top[1], 5, seed, 1], ...[left, right].map((e) => [e[0], e[1], half / ratio, half, 6, seed, 1]))
      return
    }
    if (m.kind === 'sway' || m.kind === 'rumble') {
      const [a, b, , d] = m.at
      // a cloth hangs: its foot is at the top and it moves below
      const rise = a[1] - d[1], tall = (rise < 0 ? -1 : 1) * Math.max(0.01, Math.abs(rise))
      zones.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, tall * (m.kind === 'rumble' ? 0.5 : 1), m.kind === 'sway' ? 1 : 2, seed, m.speed ?? 1])
      if (m.kind !== 'rumble') return
    }
    const { q, wide, fire } = quadOf(m, ratio)
    if (fire) zones.push([(q[2][0] + q[3][0]) / 2, q[2][1], ((q[2][0] - q[3][0]) / 2) * 1.2, q[2][1] - q[0][1], 0, seed, 1])
    const near = nearness(q)
    const uv = [[0, 0], [1, 0], [1, 1], [0, 1]]
    for (const j of [0, 1, 2, 0, 2, 3]) out.push(q[j][0], q[j][1], 0, uv[j][0] * near[j], uv[j][1] * near[j], near[j], KINDS.indexOf(fire ? 'fire' : m.kind), seed, wide, m.speed ?? 1, ...(m.color ?? [1, 1, 1]))
  })
  const vao = g.createVertexArray()
  g.bindVertexArray(vao)
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
  g.bufferData(g.ARRAY_BUFFER, new Float32Array(out), g.STATIC_DRAW)
  for (const [i, n, at] of [[0, 3, 0], [1, 3, 3], [2, 4, 6], [3, 3, 10]]) {
    g.enableVertexAttribArray(i)
    g.vertexAttribPointer(i, n, g.FLOAT, false, 52, at * 4)
  }
  const seated = people && seat(g, people, crowd!)
  zones.length = Math.min(zones.length, ZONES)
  g.useProgram(room)
  g.uniform1i(g.getUniformLocation(room, 'zones'), zones.length)
  if (zones.length) {
    g.uniform4fv(g.getUniformLocation(room, 'Z'), zones.flatMap((z) => z.slice(0, 4)))
    g.uniform3fv(g.getUniformLocation(room, 'K'), zones.flatMap((z) => z.slice(4)))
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
      const { flare, zap, wash, omen, spell } = stirNow()
      const arm = armNow(swing?.speed, seconds, omen[0])
      if (swing?.times) arm[0] = frameAt(swing.times, arm[0])
      for (const p of [room, people, turn, mark]) {
        if (!p) continue
        g.useProgram(p)
        g.uniform1f(g.getUniformLocation(p, 't'), seconds)
        g.uniform1f(g.getUniformLocation(p, 'dim'), dim)
        g.uniform1f(g.getUniformLocation(p, 'arcs'), arcs)
        g.uniform1f(g.getUniformLocation(p, 'flare'), flare)
        g.uniform1f(g.getUniformLocation(p, 'zap'), zap)
        g.uniform1f(g.getUniformLocation(p, 'low'), low)
        g.uniform3fv(g.getUniformLocation(p, 'wash'), wash)
        g.uniform3fv(g.getUniformLocation(p, 'omen'), omen)
        g.uniform1fv(g.getUniformLocation(p, 'spell'), spell)
        g.uniform3fv(g.getUniformLocation(p, 'song'), playingNow(seconds))
        g.uniform2fv(g.getUniformLocation(p, 'smith'), arm)
        g.uniform4fv(g.getUniformLocation(p, 'fit'), fit)
        g.uniform1i(g.getUniformLocation(p, 'A'), 0)
        g.uniform1i(g.getUniformLocation(p, 'B'), 1)
        if (p === room) {
          g.disable(g.BLEND)
          g.bindVertexArray(none)
          g.drawArrays(g.TRIANGLES, 0, 3)
        } else if (p === people) {
          g.enable(g.DEPTH_TEST)
          g.clear(g.DEPTH_BUFFER_BIT)
          g.bindVertexArray(seated!.vao)
          g.drawElementsInstanced(g.TRIANGLES, seated!.corners, g.UNSIGNED_SHORT, 0, seated!.count)
          g.disable(g.DEPTH_TEST)
        } else if (p === turn) {
          g.enable(g.BLEND)
          g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA)
          g.bindVertexArray(none)
          g.uniform4fv(g.getUniformLocation(p, 'crop'), swing!.crop!)
          if (swing!.grid) g.uniform2fv(g.getUniformLocation(p, 'grid'), swing!.grid)
          for (const [i, n] of ['at', 'x', 'z'].entries()) g.uniform2fv(g.getUniformLocation(p, n), swing!.at[i])
          g.uniform1i(g.getUniformLocation(p, 'C'), 2)
          g.drawArrays(g.TRIANGLE_STRIP, 0, 4)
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
