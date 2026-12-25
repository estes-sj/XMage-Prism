import { running } from './runner'

/**
 * The high-detail light layer: a second canvas over the effects canvas, drawn by the graphics card. It reads whatever
 * light the effects draw and makes it glow, leave trails and, for fire and metal, throw a few sparks. It knows no effect by itself, so new ones
 * get it for free. It only ever adds light: the page under it cannot be read or bent.
 */

type Tone = { g: number; turb: number; v: number; life: [number, number]; trail: number; rise: number; /** how readily its light throws sparks: only fire and struck metal really do */ sparks: number }
const TONES = {
  fire: { g: -150, turb: 60, v: 90, life: [0.4, 1.3], trail: 0.45, rise: 46, sparks: 0.3 },
  magic: { g: -22, turb: 46, v: 46, life: [0.6, 1.7], trail: 0.75, rise: 12, sparks: 0.03 },
  holy: { g: -70, turb: 20, v: 34, life: [0.7, 1.9], trail: 0.75, rise: 26, sparks: 0.04 },
  ice: { g: 70, turb: 24, v: 56, life: [0.6, 1.6], trail: 0.65, rise: -10, sparks: 0.04 },
  dark: { g: -36, turb: 80, v: 30, life: [0.7, 1.8], trail: 0.9, rise: 20, sparks: 0.03 },
  metal: { g: 520, turb: 6, v: 260, life: [0.3, 0.9], trail: 0.18, rise: 0, sparks: 0.4 },
  wild: { g: 34, turb: 70, v: 60, life: [0.7, 1.8], trail: 0.65, rise: 6, sparks: 0.04 },
} satisfies Record<string, Tone>

// by the name of the beat; what is not listed is magic
const BY_NAME: [RegExp, keyof typeof TONES][] = [
  [/fire|cast R|goblin|dragon|low life|life down|goad|commander damage|\bring\b|speed|ember|burn/, 'fire'],
  [/hit|attack|block|fight|equip|crew|machine|hold|combat|slam|final|initiative|clasp|crack/, 'metal'],
  [/light|cast W|angel|wings|blessing|life up|monarch|glint|chapter|level|blink|prevent|solved|command|gleam/, 'holy'],
  [/ice|flood|cast U|sea|spirit|scry|asleep|stun|phase|night|hand/, 'ice'],
  [/shadow|void|cast B|undead|eldrazi|death|sacrifice|mill|discard|grave|ninja|out /, 'dark'],
  [/thorns|cast G|beast|elf|wild|size up|proliferate|explore|regenerate|convoke|poison|rad/, 'wild'],
]
const LARGE = /^(wipe|arrives|charge|ultimate|storm|hit big|fight|wheel|cascade|crown|out|ending|combat again|blessing|extra turn|ring|emblem|final blow)/
export const toneOf = (name: string) => BY_NAME.find(([re]) => re.test(name))?.[1] ?? 'magic'

interface Light { x: number; y: number; rgb: [number, number, number]; at: number }
const lights: Light[] = []
let wake: (() => void) | null = null
/** a light of our own, for moments that draw none on the canvas (a counter, mana, a drawn card) */
export function lightAt(x: number, y: number, rgb: [number, number, number], delay = 0) {
  if (!wake) return
  lights.push({ x, y, rgb, at: performance.now() + delay })
  if (lights.length > 6) lights.shift()
  wake()
}

/** what the performance meter shows */
export const stats = { fps: 0, slowest: 0, gpu: 0, quality: 1, state: 'ready' as 'ready' | 'too slow' | 'not supported', card: '', size: '' }

const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform float t, dt; uniform vec2 WH;
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
float lum(vec3 c) { return max(c.r, max(c.g, c.b)); }
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
`
const VS = `#version 300 es
out vec2 v; void main() { v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(v * 2. - 1., 0, 1); }`
const COPY = `${HEAD} in vec2 v; out vec4 o; uniform sampler2D A; void main() { o = texture(A, vec2(v.x, 1. - v.y)); }`
// the light in the effects canvas: a broad area that is opaque, or bright all over, is a card's picture, not light
const LIGHT = `uniform sampler2D A; uniform float live, lod; uniform vec4 K[6], KC[6];
vec3 em(vec2 u) { vec4 s = textureLod(A, u, 0.); vec4 m = textureLod(A, u, lod); float pic = max(ss(.85, 1., s.a) * ss(.5, .85, m.a), ss(.25, .5, m.a) * ss(.1, .24, lum(m.rgb))); vec3 e = pow(max(s.rgb - .03, 0.), vec3(2.2)) * (1. - .97 * pic) * live;
  vec2 p = vec2(u.x, 1. - u.y) * WH; for (int i = 0; i < 6; i++) if (K[i].z > 0.) { float d = length(p - K[i].xy), x = (d - K[i].w) / 3.; e += KC[i].rgb * K[i].z * (exp(-x * x) + .8 * exp(-d * d / 200.)); } return e; }
`
const TRAIL = `${HEAD}${LIGHT} in vec2 v; out vec4 o; uniform sampler2D C; uniform float tau, rise, turb;
void main() { vec2 p = vec2(v.x, 1. - v.y) * WH; vec2 w = vec2(ns(p * .021 + vec2(0, t * .9)) - .5, ns(p * .021 + vec2(7, t * .8)) - .5) * turb * 1.6; w += (vec2(ns(p * .06 + vec2(3, t * 1.3)), ns(p * .06 + vec2(11, t * 1.2))) - .5) * turb * .9; vec2 q = (p - (w + vec2(0, -rise)) * dt) / WH; vec3 old = texture(C, vec2(q.x, 1. - q.y)).rgb * exp(-dt / tau); o = vec4(max(old, em(v)), 1); }`
const SIM = `${HEAD}${LIGHT} in vec2 v; layout(location = 0) out vec4 o; layout(location = 1) out vec4 o2; uniform sampler2D SP, SQ; uniform float rate, turb, gv, sp, l0, l1;
void main() { ivec2 i = ivec2(gl_FragCoord.xy); vec4 p = texelFetch(SP, i, 0), q = texelFetch(SQ, i, 0);
  if (q.a <= 0.) { o = vec4(0); o2 = vec4(0); if (rate <= 0.) return; vec2 at = vec2(0); float best = 0.; vec3 c = vec3(0);
    for (int k = 0; k < 10; k++) { vec2 z = h2(vec2(i) * 1.37 + float(k) * 17.3 + fract(t * 7.77) * 91.); vec3 e = em(z); float l = lum(e); if (l > best) { best = l; at = z; c = e; } }
    vec2 r = h2(vec2(i) + fract(t * 3.1) * 57.), r2 = h2(vec2(i.yx) + fract(t * 5.3) * 33.);
    if (best > .05 && r.x < rate * dt * 60. * sqrt(best)) { c /= best; float a = r.y * 6.2832; o = vec4(at.x, 1. - at.y, vec2(cos(a), sin(a)) * sp * (.25 + r2.x * r2.x * 1.6)); o2 = vec4(mix(c * c, c, .35) * (2. + 3. * r2.x), mix(l0, l1, r2.y)); } return; }
  vec2 x = p.xy * WH; vec2 w = vec2(ns(x * .017 + vec2(t * .7, 3.)) - .5, ns(x * .017 + vec2(9., t * .7)) - .5) * turb * 14.; vec2 u = (p.zw + (w + vec2(0, gv)) * dt) * exp(-dt * 1.3); o = vec4((x + u * dt) / WH, u); o2 = vec4(q.rgb, q.a - dt); }`
const GN = 32
const GM = 20
const VSPARK = `${HEAD} uniform sampler2D SP, SQ; out vec2 v; out vec3 col;
void main() { ivec2 i = ivec2(gl_InstanceID % ${GN}, gl_InstanceID / ${GN}); vec4 p = texelFetch(SP, i, 0), q = texelFetch(SQ, i, 0); vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; v = k; if (q.a <= 0.) { gl_Position = vec4(3, 3, 0, 1); col = vec3(0); return; }
  vec2 r = h2(vec2(i)); float sz = mix(.7, 1.7, r.x * r.x), len = length(p.zw); vec2 u = len > 1. ? p.zw / len : vec2(1, 0), s = p.xy * WH + (u * k.x * (1. + len * .03 / sz) + vec2(-u.y, u.x) * k.y) * sz;
  gl_Position = vec4(s.x / WH.x * 2. - 1., 1. - s.y / WH.y * 2., 0, 1); col = q.rgb * ss(0., .35, q.a) * (.6 + .4 * sin(q.a * 40. * r.y)); }`
const FSPARK = `${HEAD} in vec2 v; in vec3 col; out vec4 o; void main() { float r = length(v); o = vec4(col * exp(-r * r * 5.) * ss(1., .7, r), 0); }`
const SCENE = `${HEAD}${LIGHT} in vec2 v; out vec4 o; uniform sampler2D C; uniform float boost;
void main() { vec3 e = em(v), tr = texture(C, v).rgb; float l = lum(e); vec3 pure = e / max(l, .001); pure = mix(pure * pure, pure, .4); float n = ns(v * WH * .022 + vec2(0, t * .8)); vec3 left = max(tr - e, 0.);
  o = vec4(pure * (.6 * l + 3.4 * l * l) * boost + left * (.35 + 1.7 * n * n) * 1.6 * boost, 1); }`
const DOWN = `${HEAD} in vec2 v; out vec4 o; uniform sampler2D A; uniform vec2 d; void main() { vec3 c = vec3(0); for (int i = 0; i < 4; i++) c += min(texture(A, v + (vec2(i & 1, i >> 1) - .5) * d * 2.).rgb, 24.); o = vec4(c * .25, 1); }`
const UP = `${HEAD} in vec2 v; out vec4 o; uniform sampler2D A, C; uniform vec2 d; void main() { vec3 c = vec3(0); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) c += texture(A, v + vec2(i, j) * d).rgb * float((2 - abs(i)) * (2 - abs(j))); o = vec4(c / 16. * .9 + texture(C, v).rgb, 1); }`
// light is added to the page: colour with next to no alpha
const LAST = `${HEAD} in vec2 v; out vec4 o; uniform sampler2D A, C; void main() { vec3 c = texture(A, v).rgb + texture(C, v).rgb * .16; float L = lum(c); c = mix(c, vec3(L), .7 * ss(3., 16., L)); c = pow(1. - exp(-c * 1.1), vec3(1. / 1.6)); c = max(c + (h1(gl_FragCoord.xy + t) - .5) / 255. * step(.002, L), 0.); o = vec4(c, .2 * lum(c)); }`

interface Target { f: WebGLFramebuffer; t: WebGLTexture[]; w: number; h: number }
type Values = Record<string, number | number[] | Float32Array | WebGLTexture>

/** Draws the layer on `out` from the effects canvas `src`. Null where the browser cannot. Returns a stop. */
export function startGlow(out: HTMLCanvasElement, src: HTMLCanvasElement): (() => void) | null {
  const g = out.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' })
  Object.assign(stats, { fps: 0, slowest: 0, gpu: 0, quality: 1, state: 'ready' })
  if (!g || !g.getExtension('EXT_color_buffer_float')) {
    stats.state = 'not supported'
    return null
  }
  g.getExtension('OES_texture_float_linear')
  const info = g.getExtension('WEBGL_debug_renderer_info')
  stats.card = String(g.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : g.RENDERER))
  const timer = g.getExtension('EXT_disjoint_timer_query_webgl2') as { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null

  const programs = new Map<string, { id: WebGLProgram; u: Map<string, { l: WebGLUniformLocation; k: number }> }>()
  const program = (vs: string, fs: string) => {
    const had = programs.get(fs)
    if (had) return had
    const id = g.createProgram()
    for (const [kind, text] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]] as const) {
      const s = g.createShader(kind)!
      g.shaderSource(s, text)
      g.compileShader(s)
      g.attachShader(id, s)
    }
    g.linkProgram(id)
    if (!g.getProgramParameter(id, g.LINK_STATUS)) throw new Error(`light layer: ${g.getProgramInfoLog(id)} ${g.getAttachedShaders(id)!.map((s) => g.getShaderInfoLog(s)).join(' ')}`)
    const u = new Map<string, { l: WebGLUniformLocation; k: number }>()
    for (let i = 0; i < g.getProgramParameter(id, g.ACTIVE_UNIFORMS); i++) {
      const a = g.getActiveUniform(id, i)!
      u.set(a.name.replace('[0]', ''), { l: g.getUniformLocation(id, a.name)!, k: a.type })
    }
    const p = { id, u }
    programs.set(fs, p)
    return p
  }
  const bind = (vs: string, fs: string, values: Values) => {
    const p = program(vs, fs)
    g.useProgram(p.id)
    let unit = 0
    for (const [name, x] of Object.entries(values)) {
      const u = p.u.get(name)
      if (!u) continue
      if (u.k === g.SAMPLER_2D) {
        g.activeTexture(g.TEXTURE0 + unit)
        g.bindTexture(g.TEXTURE_2D, x as WebGLTexture)
        g.uniform1i(u.l, unit++)
      } else if (u.k === g.FLOAT) g.uniform1f(u.l, x as number)
      else if (u.k === g.FLOAT_VEC2) g.uniform2fv(u.l, x as number[])
      else g.uniform4fv(u.l, x as Float32Array)
    }
  }
  const pass = (fs: string, to: Target | null, values: Values) => {
    bind(VS, fs, values)
    g.bindFramebuffer(g.FRAMEBUFFER, to?.f ?? null)
    g.viewport(0, 0, to?.w ?? out.width, to?.h ?? out.height)
    g.drawArrays(g.TRIANGLES, 0, 3)
  }
  const texture = (filter: number) => {
    const t = g.createTexture()
    g.bindTexture(g.TEXTURE_2D, t)
    for (const [k, x] of [[g.TEXTURE_MIN_FILTER, filter], [g.TEXTURE_MAG_FILTER, filter], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, x)
    return t
  }
  const clear = (x: Target) => (g.bindFramebuffer(g.FRAMEBUFFER, x.f), g.clearColor(0, 0, 0, 0), g.clear(g.COLOR_BUFFER_BIT))
  const target = (w: number, h: number, exact = false, count = 1): Target => {
    const f = g.createFramebuffer()
    const t = Array.from({ length: count }, () => {
      const x = texture(exact ? g.NEAREST : g.LINEAR)
      g.texImage2D(g.TEXTURE_2D, 0, exact ? g.RGBA32F : g.RGBA16F, w, h, 0, g.RGBA, exact ? g.FLOAT : g.HALF_FLOAT, null)
      return x
    })
    g.bindFramebuffer(g.FRAMEBUFFER, f)
    t.forEach((x, i) => g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, x, 0))
    g.drawBuffers(t.map((_, i) => g.COLOR_ATTACHMENT0 + i))
    const x = { f, t, w, h }
    clear(x)
    return x
  }

  // built now, not in the middle of the first effect
  for (const fs of [COPY, TRAIL, SIM, SCENE, DOWN, UP, LAST]) program(VS, fs)
  program(VSPARK, FSPARK)
  const source = texture(g.LINEAR)
  const vao = g.createVertexArray()
  let sim = [target(GN, GM, true, 2), target(GN, GM, true, 2)]
  let made: { copy: Target; trail: Target[]; scene: Target; down: Target[]; up: Target[] } | null = null
  const drop = () => {
    if (made) for (const x of [made.copy, ...made.trail, made.scene, ...made.down, ...made.up]) (x.t.forEach((t) => g.deleteTexture(t)), g.deleteFramebuffer(x.f))
    made = null
  }
  let size = ''
  const fit = () => {
    const k = Math.min(devicePixelRatio || 1, 1.5) * stats.quality
    const [w, h] = [Math.round(innerWidth * k), Math.round(innerHeight * k)]
    if (`${w}x${h}` === size) return
    stats.size = size = `${w}x${h}`
    out.width = w
    out.height = h
    drop()
    const at = (n: number) => target(Math.max(2, w >> n), Math.max(2, h >> n))
    made = { copy: at(1), trail: [at(1), at(1)], scene: at(0), down: [1, 2, 3, 4, 5, 6].map(at), up: [1, 2, 3, 4, 5].map(at) }
  }

  let frame = 0
  let last = 0
  let busyUntil = 0
  let gone = false
  let queries: WebGLQuery[] = []
  const times: number[] = []
  let slow = 0
  const stop = () => {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    last = 0
    times.length = slow = 0
    // nothing is left on the screen
    g.bindFramebuffer(g.FRAMEBUFFER, null)
    g.clearColor(0, 0, 0, 0)
    g.clear(g.COLOR_BUFFER_BIT)
  }
  /** how the last second went, and a coarser picture when it went badly */
  const measure = (took: number) => {
    if (took > 250) return
    times.push(took)
    if (times.length > 60) times.shift()
    stats.fps = 1000 / (times.reduce((a, b) => a + b, 0) / times.length)
    stats.slowest = Math.max(...times)
    // shortcut: 24 ms is a guess at what looks slow, set it from real devices
    slow = Math.max(0, slow + (took > 24 ? took : -took))
    if (slow < 600) return
    slow = 0
    if (stats.quality > 0.4) stats.quality = stats.quality > 0.8 ? 0.7 : 0.4
    else if (stats.fps < 25) stats.state = 'too slow'
  }
  const gpuTime = () => {
    if (!timer) return
    const q = queries[0]
    if (!q || !g.getQueryParameter(q, g.QUERY_RESULT_AVAILABLE)) return
    if (!g.getParameter(timer.GPU_DISJOINT_EXT)) stats.gpu = stats.gpu * 0.9 + (g.getQueryParameter(q, g.QUERY_RESULT) as number) / 1e7
    g.deleteQuery(q)
    queries = queries.slice(1)
  }
  const draw = (now: number) => {
    frame = 0
    if (gone || stats.state !== 'ready') return stop()
    const live = running.live.filter((l) => now >= l.start)
    while (lights.length && now - lights[0].at > 800) lights.shift()
    if (running.live.length || lights.length) busyUntil = now + 2000
    if (now > busyUntil) return stop()
    if (last) measure(now - last)
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    fit()
    if (!made) return
    gpuTime()
    const query = timer && queries.length < 4 ? g.createQuery() : null
    if (query) g.beginQuery(timer!.TIME_ELAPSED_EXT, query)
    const newest = live.at(-1)?.beat.name ?? ''
    const tone: Tone = TONES[toneOf(newest)]
    const large = LARGE.test(newest)
    const K = new Float32Array(24)
    const KC = new Float32Array(24)
    lights.forEach((l, i) => {
      const u = (now - l.at) / 800
      if (u <= 0 || u >= 1) return
      K.set([l.x, l.y, (1 - u) ** 2, 6 + 50 * (1 - (1 - u) ** 3)], i * 4)
      KC.set(l.rgb, i * 4)
    })
    g.disable(g.BLEND)
    g.bindVertexArray(vao)
    if (live.length && src.width) {
      g.activeTexture(g.TEXTURE0)
      g.bindTexture(g.TEXTURE_2D, source)
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src)
      pass(COPY, made.copy, { A: source })
      g.bindTexture(g.TEXTURE_2D, made.copy.t[0])
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR)
      g.generateMipmap(g.TEXTURE_2D)
    }
    const on = live.length && src.width ? 1 : 0
    const base: Values = { t: (now / 1000) % 1000, dt, WH: [innerWidth, innerHeight], A: made.copy.t[0], live: on, lod: Math.log2((32 * made.copy.w) / innerWidth), K, KC }
    const [t0, t1] = made.trail
    pass(TRAIL, t1, { ...base, C: t0.t[0], tau: tone.trail, rise: tone.rise, turb: tone.turb })
    made.trail = [t1, t0]
    const [s0, s1] = sim
    pass(SIM, s1, { ...base, SP: s0.t[0], SQ: s0.t[1], rate: on || lights.length ? tone.sparks * (large ? 1.5 : 1) * stats.quality : 0, turb: tone.turb, gv: tone.g, sp: tone.v, l0: tone.life[0], l1: tone.life[1] })
    sim = [s1, s0]
    pass(SCENE, made.scene, { ...base, C: t1.t[0], boost: large ? 1.15 : 0.9 })
    bind(VSPARK, FSPARK, { ...base, SP: s1.t[0], SQ: s1.t[1] })
    g.enable(g.BLEND)
    g.blendFunc(g.ONE, g.ONE)
    g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, GN * GM)
    g.disable(g.BLEND)
    let from = made.scene
    for (const d of made.down) (pass(DOWN, d, { ...base, A: from.t[0], d: [0.5 / d.w, 0.5 / d.h] }), (from = d))
    for (let i = 4; i >= 0; i--) (pass(UP, made.up[i], { ...base, A: from.t[0], C: made.down[i].t[0], d: [1 / from.w, 1 / from.h] }), (from = made.up[i]))
    pass(LAST, null, { ...base, A: made.scene.t[0], C: from.t[0] })
    if (query) (g.endQuery(timer!.TIME_ELAPSED_EXT), queries.push(query))
    frame = requestAnimationFrame(draw)
  }
  const start = () => {
    if (!frame && !gone) frame = requestAnimationFrame(draw)
  }
  const lost = () => {
    gone = true
    wake = running.glow = null
    stats.state = 'not supported'
  }
  out.addEventListener('webglcontextlost', lost)
  wake = running.glow = start
  if (running.live.length) start()
  return () => {
    out.removeEventListener('webglcontextlost', lost)
    wake = running.glow = null
    lights.length = 0
    if (!gone) stop()
    gone = true
    g.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
