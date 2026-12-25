import { flames } from './flames'
import { TAU, clamp, lerp, seeded } from '../intro/kit'
import { running } from './runner'

/** Light, smoke, fire, frost and roots for the larger effects. Every function draws one frame, from the time alone. */

type G = CanvasRenderingContext2D
export type P2 = readonly [number, number]

const sprites = new Map<string, HTMLCanvasElement>()
/** a soft dot of this colour (#rrggbb), drawn once and then stamped: hundreds a frame cost little */
function sprite(color: string): HTMLCanvasElement {
  const known = sprites.get(color)
  if (known) return known
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const x = c.getContext('2d')!
  const r = x.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, color)
  r.addColorStop(0.35, `${color}99`)
  r.addColorStop(1, `${color}00`)
  x.fillStyle = r
  x.fillRect(0, 0, 64, 64)
  sprites.set(color, c)
  return c
}

/** a soft light, which adds up; `dark` for smoke, which covers */
export function puff(g: G, x: number, y: number, r: number, color: string, a = 1, dark = false) {
  if (a <= 0.004 || r <= 0) return
  g.save()
  g.globalAlpha *= clamp(a)
  if (!dark) g.globalCompositeOperation = 'lighter'
  g.drawImage(sprite(color), x - r, y - r, r * 2, r * 2)
  g.restore()
}

export const hump = (k: number) => Math.sin(Math.PI * clamp(k))

/** calls `f` n times with the same random numbers every frame */
export function many(seed: number, n: number, f: (r: () => number, i: number) => void) {
  const r = seeded(seed)
  for (let i = 0; i < n; i++) f(r, i)
}

export interface Burst {
  v?: number
  life?: number
  z?: number
  dir?: number
  arc?: number
  grav?: number
  /** how long they keep coming */
  spread?: number
  w?: number
  h?: number
  grow?: number
  a?: number
  dark?: boolean
}
/** bits thrown from a point, `t` seconds after they start */
export function burst(g: G, seed: number, t: number, x: number, y: number, n: number, colors: string[], o: Burst = {}) {
  if (t < 0 || t > (o.life ?? 0.9) + (o.spread ?? 0)) return
  if (running.glow) {
    // High detail: one soft breath of light, no bits
    const u = clamp(t / (o.life ?? 0.9))
    if (!o.dark) puff(g, x, y, Math.max(o.w ?? 0, (o.v ?? 260) * 0.45) * (0.35 + 0.65 * (1 - (1 - u) ** 3)), colors[0], 0.4 * (o.a ?? 1) * (1 - u) ** 2)
    return
  }
  many(seed, n, (r, i) => {
    const a = (o.dir ?? 0) + (r() - 0.5) * (o.arc ?? TAU)
    const v = (o.v ?? 260) * (0.3 + r() * 0.7)
    const life = (o.life ?? 0.9) * (0.5 + r() * 0.5)
    const z = (o.z ?? 6) * (0.5 + r())
    const u = t - r() * (o.spread ?? 0)
    const ox = (r() - 0.5) * (o.w ?? 0)
    const oy = (r() - 0.5) * (o.h ?? 0)
    if (u < 0 || u > life) return
    const d = (1 - Math.exp(-u * 3.2)) / 3.2
    puff(g, x + ox + Math.cos(a) * v * d, y + oy + Math.sin(a) * v * d + (o.grav ?? 0) * u * u, z * (o.grow ? 0.6 + u * o.grow : 1 - (0.5 * u) / life), colors[i % colors.length], (o.a ?? 1) * (1 - u / life), o.dark)
  })
}

/** a head of light at `u` of a path with a long tail that thins out behind it */
export function comet(g: G, path: (u: number) => P2, u: number, r: number, color: string, a = 1, tail = 0.3) {
  if (u <= 0 || u >= 1) return
  for (let i = 0; i < 26; i++) {
    const k = i / 25
    const v = u - k * tail
    if (v > 0) puff(g, ...path(v), r * (1 - 0.8 * k), color, a * 0.5 * (1 - k))
  }
}

/** a line of light with a wide faint one under it; `solid` for wood and stone */
export function streak(g: G, p: P2[], w: number, color: string, a = 1, solid = false) {
  if (a <= 0 || p.length < 2) return
  g.save()
  g.lineCap = g.lineJoin = 'round'
  if (!solid) g.globalCompositeOperation = 'lighter'
  g.strokeStyle = color
  const base = g.globalAlpha
  g.beginPath()
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  for (const [k, b] of solid ? [[1, 1]] : [[4, 0.2], [1, 1]]) {
    g.globalAlpha = base * clamp(a * b)
    g.lineWidth = w * k
    g.stroke()
  }
  g.restore()
}

/** a tapering, waving limb grown to `k` of its length: a vine, a shadow's finger, a tentacle. Returns the points it reached. */
export function limb(g: G, x: number, y: number, a: number, len: number, w: number, k: number, bend: number, color: string, edge: string, wave = 0, t = 0): P2[] {
  if (k <= 0) return []
  const n = 22
  const p: P2[] = []
  for (let i = 0; i <= n * k; i++) {
    p.push([x, y])
    a += bend / n + Math.sin(t * 4 + (i / n) * 7) * wave
    x += Math.cos(a) * (len / n)
    y += Math.sin(a) * (len / n)
  }
  g.save()
  g.lineCap = 'round'
  for (const [c, s] of [[edge, 1.5], [color, 1]] as const) {
    g.strokeStyle = c
    for (let i = 1; i < p.length; i++) {
      g.lineWidth = Math.max(0.8, w * s * (1 - i / (n + 2)))
      g.beginPath()
      g.moveTo(...p[i - 1])
      g.lineTo(...p[i])
      g.stroke()
    }
  }
  g.restore()
  return p
}

/** cracks running out from a point */
export function cracks(g: G, seed: number, x: number, y: number, n: number, len: number, k: number, color: string, a: number, w = 3, solid = false) {
  if (a <= 0 || k <= 0) return
  many(seed, n, (r, i) => {
    let an = (i / n) * TAU + r() * 0.6
    let px = x
    let py = y
    const p: P2[] = [[x, y]]
    for (let j = 0; j < 7 * k; j++) {
      an += (r() - 0.5) * 0.9
      px += (Math.cos(an) * len) / 7
      py += (Math.sin(an) * len * 0.8) / 7
      p.push([px, py])
    }
    streak(g, p, w, color, a, solid)
  })
}

/** flames standing on a line `w` wide */
export function fire(g: G, x: number, y: number, w: number, t: number, n: number, k: number, seed: number, high = 90) {
  if (k <= 0) return
  if (running.glow && flames(g, x, y + high * 0.06, w * 1.5, high * 1.5 * Math.min(1, k), t, seed, k * 2)) return
  const z = high / 90
  many(seed, n, (r) => {
    const p = r()
    const u = (t * (0.9 + r() * 0.8) + p) % 1
    const ox = (r() - 0.5) * w
    puff(g, x + ox * (1 - u * 0.5) + Math.sin(t * 9 + p * 30) * 6 * z, y - u * high * k, (20 - 13 * u) * k * z, u < 0.3 ? '#ffd27a' : u < 0.65 ? '#ff7a26' : '#a02a10', 0.75 * (1 - u))
  })
}

/** a shaft of light from the top of the screen down to `y` */
export function shaft(g: G, x: number, w: number, y: number, color: string, a: number, top = 0) {
  if (a <= 0) return
  g.save()
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = clamp(a)
  const b = g.createLinearGradient(x - w, 0, x + w, 0)
  b.addColorStop(0, `${color}00`)
  b.addColorStop(0.5, color)
  b.addColorStop(1, `${color}00`)
  g.fillStyle = b
  g.beginPath()
  g.moveTo(x - w * 0.55, top)
  g.lineTo(x + w * 0.55, top)
  g.lineTo(x + w, y)
  g.lineTo(x - w, y)
  g.fill()
  g.restore()
}

/** the whole table under a colour */
export function wash(g: G, w: number, h: number, a: number, color = '#050302') {
  if (a <= 0) return
  g.save()
  g.globalAlpha = clamp(a)
  g.fillStyle = color
  g.fillRect(0, 0, w, h)
  g.restore()
}

/** a shard of ice pointing along `a` */
export function icicle(g: G, x: number, y: number, z: number, a: number) {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  const b = g.createLinearGradient(0, -z * 0.2, 0, z * 0.2)
  b.addColorStop(0, '#f2fcff')
  b.addColorStop(0.5, '#bfe9ff')
  b.addColorStop(1, '#3f8fc4')
  g.fillStyle = b
  g.beginPath()
  g.moveTo(z, 0)
  g.lineTo(-z * 0.2, -z * 0.2)
  g.lineTo(-z * 0.8, 0)
  g.lineTo(-z * 0.2, z * 0.2)
  g.fill()
  g.restore()
}

/** frost over a card from its foot up, inside the current transform (the card's middle at 0, 0) */
export function frost(g: G, w: number, h: number, k: number, seed: number) {
  if (k <= 0) return
  g.save()
  g.globalAlpha *= 0.6 * k
  const b = g.createLinearGradient(0, h / 2, 0, -h / 2)
  b.addColorStop(0, '#e8f9ff')
  b.addColorStop(1, '#5fb4de')
  g.fillStyle = b
  g.fillRect(-w / 2, h / 2 - h * k, w, h * k)
  g.strokeStyle = '#ffffffcc'
  g.lineWidth = 1
  g.beginPath()
  many(seed, 20, (r) => {
    const x = (r() - 0.5) * w
    const y = (r() - 0.5) * h
    const a = r() * TAU
    for (let i = 0; i < 6; i++) {
      g.moveTo(x, y)
      g.lineTo(x + Math.cos(a + (i * TAU) / 6) * w * 0.08 * k, y + Math.sin(a + (i * TAU) / 6) * w * 0.08 * k)
    }
  })
  g.stroke()
  g.restore()
}

export function feather(g: G, x: number, y: number, z: number, turn: number, a: number) {
  if (a <= 0) return
  g.save()
  g.globalAlpha = clamp(a)
  g.translate(x, y)
  g.rotate(turn)
  g.fillStyle = '#fffaf0'
  g.beginPath()
  g.moveTo(0, -z)
  g.quadraticCurveTo(z * 0.42, -z * 0.1, 0, z)
  g.quadraticCurveTo(-z * 0.42, -z * 0.1, 0, -z)
  g.fill()
  g.strokeStyle = '#c9b990'
  g.lineWidth = 1
  g.beginPath()
  g.moveTo(0, -z * 0.8)
  g.lineTo(0, z * 1.25)
  g.stroke()
  g.restore()
}

export function gear(g: G, x: number, y: number, r: number, turn: number, a: number) {
  if (a <= 0 || r <= 0) return
  g.save()
  g.globalAlpha = clamp(a)
  g.translate(x, y)
  g.rotate(turn)
  g.strokeStyle = '#e9c46a'
  g.lineWidth = Math.max(1.5, r * 0.06)
  g.beginPath()
  for (let i = 0; i < 20; i++) {
    const b = (i / 20) * TAU
    const far = i % 2 ? r : r * 0.82
    g.lineTo(Math.cos(b) * far, Math.sin(b) * far)
    g.lineTo(Math.cos(b + TAU / 20) * far, Math.sin(b + TAU / 20) * far)
  }
  g.closePath()
  g.stroke()
  g.beginPath()
  g.arc(0, 0, r * 0.35, 0, TAU)
  g.stroke()
  g.restore()
}

/** a thrown thing's place at `k` of its way, over a rise of `lift` px */
export const lob = (a: { x: number; y: number }, b: { x: number; y: number }, k: number, lift: number): P2 => [lerp(a.x, b.x, k), lerp(a.y, b.y, k) - hump(k) * lift]
