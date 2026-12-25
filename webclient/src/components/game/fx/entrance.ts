import { washed } from '../arena/stir'
import { artByName, imageCandidates, scryfallNumber } from '../../../images/resolver'
import { calmOn, motionOn } from '../../../lib/fx/useFx'
import { useSettings } from '../../../lib/useSettings'
import type { Card } from '../../../protocol/messages'

/**
 * A commander's first cast in High detail: the figure steps out of smoke in the middle of the table, lit from behind in
 * the commander's colors, with its name under it. The figure is cut out of the art by a mask (design/cutouts); without
 * one the whole art comes out of the smoke with soft edges.
 */
const RGB: Record<string, [number, number, number]> = { W: [1, 0.82, 0.5], U: [0.16, 0.5, 1], B: [0.5, 0.2, 0.85], R: [1, 0.26, 0.07], G: [0.24, 0.82, 0.24], '': [0.62, 0.7, 0.8] }

const HEAD = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 v; uniform float t, dur, cut; uniform vec2 res; uniform vec4 box; uniform vec3 C[5]; uniform int n;
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float a = .5, v = 0.; for (int i = 0; i < 5; i++) { v += a * ns(p); p = mat2(.8, .6, -.6, .8) * p * 2.03 + 7.1; a *= .5; } return v; }
vec3 hue(float x) { float k = clamp(x, 0., 1.) * float(max(n - 1, 0)); vec3 c = C[0]; for (int i = 1; i < 5; i++) if (i < n) c = mix(c, C[i], ss(float(i) - 1., float(i), k)); return c; }
// the art's place: its lower edge sinks away in the smoke
vec2 art(vec2 p, float s, vec2 off) { return (p - box.xy - off) / (box.zw * s) + .5; }
`
/** the light and the smoke, on a coarse canvas: they have no fine lines, but cost the most */
const SMOKE = `${HEAD}uniform vec4 like; layout(location = 0) out vec4 back; layout(location = 1) out vec4 front; layout(location = 2) out vec4 grain;
void main() {
  vec2 p = vec2((v.x - .5) * res.x / res.y, .5 - v.y); // up is positive, the screen is 1 high
  float rise = 1. - pow(1. - clamp((t - .25) / 1.1, 0., 1.), 3.), leave = ss(dur - .75, dur - .05, t);
  vec3 tint = hue(.5 + p.x * 1.15);
  vec2 mid = p - vec2(0., .06);
  // two slow layers of smoke that turn away from the middle
  float an = atan(mid.y, mid.x), r = length(mid * vec2(.82, 1.)); vec2 q = p * 2.1 - vec2(0, t * .16); vec2 warp = vec2(fbm(q + vec2(t * .1, 2.)), fbm(q + vec2(5., -t * .12))); float s1 = fbm(q * 1.15 + warp * 1.9), s2 = fbm(p * 3.4 + warp * 1.2 + vec2(-t * .1, -t * .22) + 9.);
  tint = hue(.5 + p.x * 1.15 + (s1 - .5) * .7 + (warp.x - .5) * .5); // the smoke carries the colors into each other
  float open = ss(0., 1.2, t); float cloud = ss(.28, .78, s1) * ss(.78 * open + .02, .12 * open, r + (s2 - .5) * .28);
  vec3 c = vec3(0);
  // the light behind, in the commander's colors from left to right
  float glow = exp(-r * r * 6.) * .95 + exp(-r * r * 2.6) * .16; float breath = .9 + .1 * sin(t * 2.3); c += tint * glow * (.15 + 1.1 * s1 * s1) * .62 * open * breath; c += mix(tint, vec3(1), .3) * exp(-r * r * 17.) * .3 * open;
  c += tint * cloud * (.04 + 1.5 * s2 * s2 * s2) * .8;
  // white and green come with shafts, red with a heat that licks upward, blue with ripples of light, black with darkness
  float ray = ns(vec2(an * 7., t * .22)) * ns(vec2(an * 17., 3. - t * .3)); c += tint * pow(ray * 1.7, 2.) * exp(-r * 3.1) * .75 * open * (like.x + .12);
  float lick = fbm(vec2(p.x * 5.5, p.y * 2.6 - t * .95) + warp); c += vec3(1., .3, .06) * pow(ss(.42, .86, lick + (.1 - p.y) * .42), 2.) * ss(.62, .1, abs(p.x)) * .9 * like.y * open;
  float wav = sin(r * 42. - t * 5. + s1 * 7.); c += vec3(.35, .7, 1.) * pow(max(wav, 0.), 8.) * exp(-r * 3.4) * .3 * like.z * open; c *= mix(1., .82 + .3 * s2, like.w);
  c *= 1. - .8 * leave; c = pow(vec3(1.) - exp(-c * 1.05), vec3(1. / 2.2));
  // smoke in front of the waist: dark folds with lit edges
  vec2 f = vec2(p.x * 2.3, p.y * 3.1); vec2 w2 = vec2(fbm(f + vec2(t * .16, 1.)), fbm(f + vec2(7., t * .13))); float s3 = fbm(f * 1.25 + w2 * 2.1 + vec2(t * .05, -t * .1)), s4 = fbm(f * 1.25 + w2 * 2.1 + vec2(t * .05, -t * .1) + vec2(.0, .13)); float line = max(box.y - box.w * .5, -.5) + .13 + .5 * p.x * p.x; float fr = ss(line + .2, line - .1, p.y + (s3 - .5) * .62) * ss(1.05, .45, abs(p.x) + (s4 - .5) * .5) * open; fr *= ss(.24, .5, s3 + .08);
  float edge = clamp((s3 - s4) * 5.5 + .3, 0., 1.); vec3 smoke = mix(vec3(.01, .009, .013), mix(tint, vec3(.55, .52, .5), .45) * .34, edge * edge) + tint * .05 * s3;
  float s = 1.07 - .07 * rise + .02 * t / dur; vec2 off = vec2(0, -.12 * (1. - rise)); vec2 u = art(p, s, off); u.y = 1. - u.y;
  back = vec4(c, s2); front = vec4(pow(smoke, vec3(1. / 2.2)), fr); grain = vec4(fbm(u * vec2(7., 6.) + 11.), fbm(u * 5. + 3.), 0, 1); }`
/** the figure between them, as sharp as the screen */
const FIGURE = `${HEAD}uniform sampler2D A, M, B, F, G; out vec4 o;
float mask(vec2 u, vec2 g) { vec2 q = min(u, 1. - u); if (q.x < 0. || q.y < 0.) return 0.; float nz = g.x * .16; float edge = ss(.0, .13, q.x - nz + .05) * ss(0., .05, u.y) * ss(0., .22, 1. - u.y - nz + .04); float m = ss(.5, .9, texture(M, u).r);
  float w = length((u - vec2(.5, .47)) * vec2(1.75, 1.9)) + .5 * (g.y - .5); return mix(ss(1., .55, w), m, cut) * edge; }
float soft(vec2 u) { return (textureLod(M, u, 3.).r + textureLod(M, u, 4.).r + textureLod(M, u, 5.).r) / 3.; }
void main() {
  vec2 p = vec2((v.x - .5) * res.x / res.y, .5 - v.y); // up is positive, the screen is 1 high
  float rise = 1. - pow(1. - clamp((t - .25) / 1.1, 0., 1.), 3.), leave = ss(dur - .75, dur - .05, t);
  vec3 tint = hue(.5 + p.x * 1.15);
  float env = ss(0., .5, t) * ss(dur, dur - .6, t); vec2 at = vec2(v.x, 1. - v.y); vec4 back = texture(B, at), front = texture(F, at); vec2 g = texture(G, at).xy; float s2 = back.a, a = .9 * env; vec3 c = back.rgb;
  // the figure comes up out of the smoke, and goes back into it
  float s = 1.07 - .07 * rise + .02 * t / dur; vec2 off = vec2(0, -.12 * (1. - rise)); vec2 u = art(p, s, off); u.y = 1. - u.y; float m = mask(u, g); float veil = ss(-.12, .12, rise * 1.35 - (1. - u.y) * .35 - .55 * s2 + .02) * (1. - ss(-.1, .15, leave * 1.35 - .6 * s2 - .2));
  vec3 pic = pow(texture(A, clamp(u, 0., 1.)).rgb, vec3(2.2)); float lum = dot(pic, vec3(.3, .6, .1)); pic = mix(vec3(lum), pic, 1.12) * 1.1; float fig = m * veil;
  // the edge light fades into the figure, and only where its shape turns to that side: thin limbs keep their colors
  vec2 d = vec2(.012, -.008); float side = soft(u + d) - soft(u - d); float rl = fig * ss(0., .7, side), rr = fig * ss(0., .7, -side); vec3 lit = pic * (.86 + .3 * ss(-.35, .3, p.y)); lit += (hue(0.) * rl + hue(1.) * rr) * (.07 + .45 * sqrt(lum)) * cut; lit += tint * .03;
  lit = mix(lit, lit * .25 + tint * .12, ss(.02, -.3, p.y - box.y + box.w * .12) * .7);
  c = mix(c, pow(min(lit, 1.), vec3(1. / 2.2)), fig); a = mix(a, 1., fig * env);
  float fr = max(front.a, .9 * leave * fig); c = mix(c, front.rgb, fr * .93); a = max(a, fr * .93);
  c += (h1(gl_FragCoord.xy) - .5) / 255.; a = max(a, max(c.r, max(c.g, c.b)) * env); o = vec4(min(c * env, vec3(a)), a) ; }`
const VS = `#version 300 es
out vec2 v; void main() { v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(v.x * 2. - 1., 1. - v.y * 2., 0, 1); }`

interface Figure { art: HTMLImageElement; mask: HTMLImageElement | null; artist: string; /** the figure's own place in the picture: middle, top, width, height */ at: [number, number, number, number] }

const known = new Map<string, Promise<Figure | null>>()
const load = (src: string) => {
  const i = new Image()
  i.src = src
  return i.decode().then(() => i)
}

/** the box around the figure; a mask of nearly nothing or nearly everything is no figure */
export function boxOf(alpha: ArrayLike<number>, w: number, h: number): [number, number, number, number] | null {
  let [l, r, t, b, sum, sx] = [w, -1, h, -1, 0, 0]
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (alpha[(y * w + x) * 4] < 128) continue
    ;[l, r, t, b] = [Math.min(l, x), Math.max(r, x), Math.min(t, y), Math.max(b, y)]
    sum++
    sx += x
  }
  const part = sum / (w * h)
  if (part < 0.05 || part > 0.88) return null
  // the weight of the figure stands in the middle, not a wing or a sword
  return [(sx / sum + 0.5) / w, t / h, (r - l + 1) / w, (b - t + 1) / h]
}

/** Gets a commander's figure before it is needed. */
export function figureOf(card: Card): Promise<Figure | null> {
  let got = known.get(card.name)
  if (!got) known.set(card.name, (got = find(card).catch(() => null)))
  return got
}

async function find(card: Card): Promise<Figure | null> {
  try {
    // cut out on the server (design/cutouts), which takes a while the first time: it is asked when the game starts
    const about: Record<string, string> = card.setCode && card.number ? { set: card.setCode, number: scryfallNumber(card.number) } : { name: card.name }
    const from = `/cut?${new URLSearchParams({ ...about, size: 'x4' })}`
    const answer = await fetch(from)
    if (answer.ok && answer.headers.get('Content-Type') === 'image/webp') {
      const url = URL.createObjectURL(await answer.blob())
      const [art, mask] = await Promise.all([load(`${from}&art=1`), load(url)])
      URL.revokeObjectURL(url)
      const c = Object.assign(document.createElement('canvas'), { width: 96, height: 70 })
      const g = c.getContext('2d', { willReadFrequently: true })!
      g.drawImage(mask, 0, 0, 96, 70)
      const at = boxOf(g.getImageData(0, 0, 96, 70).data, 96, 70)
      const artist = decodeURIComponent(answer.headers.get('X-Artist') ?? '')
      return at ? { art, mask, artist, at } : { art, mask: null, artist, at: [0.5, 0, 1, 1] }
    }
  } catch {
    // its own art, without the mask
  }
  return whole(card)
}

const whole = async (card: Card): Promise<Figure> => ({ art: await load(imageCandidates(card, 'art_crop')[0] ?? artByName(card.name)), mask: null, artist: '', at: [0.5, 0, 1, 1] })

let busy = false

/** Plays it, `wait` ms from now, for `ms`; false when the usual name over the table must do. */
export function playEntrance(card: Card, colors: string, wait: number, ms: number): boolean {
  if (busy || !useSettings.getState().ui.highDetail || !motionOn() || calmOn() || document.hidden) return false
  const canvas = Object.assign(document.createElement('canvas'), { className: 'entrance' })
  const g = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' })
  if (!g) return false
  busy = true
  const end = () => {
    busy = false
    canvas.remove()
    words.remove()
    g.getExtension('WEBGL_lose_context')?.loseContext()
  }
  const words = Object.assign(document.createElement('div'), { className: 'entrance-name' })
  for (const e of [canvas, words]) e.setAttribute('aria-hidden', 'true')
  const [title, ...rest] = card.name.split(/, | \/\/ /)
  const line = (tag: string, text: string) => text && words.append(Object.assign(document.createElement(tag), { textContent: text }))
  line('b', title)
  line('span', rest.join(', '))

  const say = () => {
    document.body.append(words)
    words.animate([{ opacity: 0, letterSpacing: '0.3em' }, { opacity: 1, letterSpacing: '0.04em', offset: 0.3 }, { opacity: 1, offset: 0.82 }, { opacity: 0, letterSpacing: '0.02em' }], { duration: ms, easing: 'ease-out', fill: 'both' })
  }
  let t0 = performance.now() + wait
  void Promise.race([figureOf(card), new Promise<null>((r) => setTimeout(r, wait + 700, null)).then(() => whole(card)), new Promise<null>((r) => setTimeout(r, wait + 1500, null))]).catch(() => null).then((fig) => {
    if (!fig) {
      // no picture at all: the name alone
      say()
      return void setTimeout(end, ms)
    }
    t0 = Math.max(t0, performance.now())
    if (fig.artist) line('small', `Illus. ${fig.artist}`)
    const program = (fs: string) => {
      const p = g.createProgram()
      for (const [kind, text] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]] as const) {
        const s = g.createShader(kind)!
        g.shaderSource(s, text)
        g.compileShader(s)
        g.attachShader(p, s)
      }
      g.linkProgram(p)
      if (!g.getProgramParameter(p, g.LINK_STATUS)) console.warn('entrance', g.getProgramInfoLog(p))
      return p
    }
    const [smoke, figure] = [program(SMOKE), program(FIGURE)]
    if (![smoke, figure].every((p) => g.getProgramParameter(p, g.LINK_STATUS))) return end()
    const texture = (unit: number, least: number) => {
      const t = g.createTexture()
      g.activeTexture(g.TEXTURE0 + unit)
      g.bindTexture(g.TEXTURE_2D, t)
      for (const [k, v] of [[g.TEXTURE_MIN_FILTER, least], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v)
      return t
    }
    ;[fig.art, fig.mask ?? fig.art].forEach((img, i) => {
      texture(i, g.LINEAR_MIPMAP_LINEAR)
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img)
      g.generateMipmap(g.TEXTURE_2D)
    })
    // every pixel of the screen, up to about those of a 1440p one
    const sized = (most: number, pixels: number) => {
      const k = Math.min(most, Math.sqrt(pixels / (innerWidth * innerHeight)))
      return [Math.round(innerWidth * k), Math.round(innerHeight * k)] as const
    }
    ;[canvas.width, canvas.height] = sized(devicePixelRatio || 1, 4.2e6)
    const coarse = sized(1, 5e5)
    const fine = g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float') ? g.RGBA16F : g.RGBA8
    const buffer = g.createFramebuffer()
    g.bindFramebuffer(g.FRAMEBUFFER, buffer)
    const layers = [0, 1, 2].map((i) => {
      const t = texture(2 + i, g.LINEAR)
      g.texStorage2D(g.TEXTURE_2D, 1, fine, ...coarse)
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, t, 0)
      return g.COLOR_ATTACHMENT0 + i
    })
    g.drawBuffers(layers)
    const wide = innerWidth / innerHeight
    const ratio = fig.art.naturalWidth / fig.art.naturalHeight
    const [x, top, w, h] = fig.at
    // the figure is three quarters of the screen high, but no wider than the screen
    const size = Math.min(0.78 / h, (wide * (fig.mask ? 1.02 : 0.95)) / (w * ratio), 1.35)
    // where its top comes to, up from the middle: on an upright screen the figure stays near the middle
    const head = Math.min(0.45, (h * size) / 2 + 0.12)
    const mine = colors ? [...colors] : ['']
    const list = mine.length === 1 ? [mine[0], mine[0]] : mine
    // the whole room takes its first color, a little lighter so that black and blue still light it
    const first = RGB[mine[0]]
    washed(first.map((v) => 0.25 + (0.75 * v) / Math.max(...first)) as [number, number, number], t0, ms + 600)
    const has = (c: string) => (mine.includes(c) ? 1 / Math.sqrt(mine.length) : 0)
    const dur = 4
    const passes = ([[smoke, buffer, ...coarse], [figure, null, canvas.width, canvas.height]] as const).map(([p, to, w, h]) => {
      const at = (name: string) => g.getUniformLocation(p, name)
      g.useProgram(p)
      ;['A', 'M', 'B', 'F', 'G'].forEach((name, i) => g.uniform1i(at(name), i))
      g.uniform4f(at('box'), (0.5 - x) * size * ratio, head + top * size - size / 2, size * ratio, size)
      g.uniform3fv(at('C'), list.flatMap((c, i) => RGB[c].map((v) => (mine.length === 1 && i ? v * 0.62 + 0.05 : v))))
      g.uniform1i(at('n'), list.length)
      g.uniform4f(at('like'), Math.max(has('W'), has('G') * 0.7), has('R'), has('U'), has('B'))
      g.uniform1f(at('cut'), fig.mask ? 1 : 0)
      g.uniform2f(at('res'), canvas.width, canvas.height)
      g.uniform1f(at('dur'), dur)
      return { p, to, w, h, t: at('t') }
    })
    let shown = false
    const draw = () => {
      const u = (performance.now() - t0) / ms
      if (u >= 1 || !busy || g.isContextLost()) return end()
      if (u >= 0) {
        if (!shown) {
          shown = true
          document.body.append(canvas)
          say()
        }
        for (const { p, to, w, h, t } of passes) {
          g.bindFramebuffer(g.FRAMEBUFFER, to)
          g.viewport(0, 0, w, h)
          g.useProgram(p)
          g.uniform1f(t, u * dur)
          g.drawArrays(g.TRIANGLES, 0, 3)
        }
      }
      requestAnimationFrame(draw)
    }
    draw()
  })
  return true
}
