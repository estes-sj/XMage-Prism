import type { Card } from '../../../protocol/messages'
import type { Style } from '../../../lib/fx/diff'
import { TAU, clamp, eBack, eIn, eIO, eOut, lerp, pr, seeded } from '../intro/kit'
import { dots, type Beat } from './runner'
import { cardBack, cardPicture, glowText, hash, ring } from './paint'
import { burst, feather, fire, gear, hump, many, puff, streak, wash, type P2 } from './pen'
import { cardAt, middle, squash, type Spot } from './where'
import { pictureFor } from './zones'

/** Things that happen, each with its own picture: how an attacker comes in, a fight, poison, energy, a wheel, a cascade, a crew, an ability leaving its card, and how a game is lost. */

type G = CanvasRenderingContext2D
type Pt = { x: number; y: number }
type Finder = () => Spot | null

/** what an attacker's keywords make of its run at the target: `hit` s into the beat it lands */
export function styleBeat(id: string, style: Style, from: Spot, to: Spot, hit: number, delay: number): Beat {
  const seed = hash(id)
  const s = clamp(from.h / 170, 0.4, 1.2)
  return {
    name: `attack ${style}`,
    dur: hit + 1.1,
    delay,
    draw(g, t) {
      const k = eIO(pr(t, 0, hit))
      const u = t - hit
      if (style === 'flying') {
        if (u < 0) for (let i = 1; i < 7; i++) {
          const at = (v: number): P2 => [lerp(from.x, to.x, v) + (i - 3.5) * from.w * 0.22, lerp(from.y, to.y, v) - from.h * 0.5 * hump(v)]
          streak(g, [at(clamp(k - 0.16)), at(clamp(k - 0.03))], 2.5, '#dff0ff', 0.7 * hump(k))
        }
        burst(g, seed, u, to.x, to.y, 26, ['#ffffff', '#ffe6a3', '#a8d8ff'], { v: 380 * s, z: 5, life: 0.7 })
        many(seed, 6, (r, i) => {
          const v = pr(t, hit * 0.6 + i * 0.05, hit + 1.1)
          const w = 0.35 + r() * 0.6
          feather(g, lerp(from.x, to.x, w) + 16 * Math.sin(v * 9 + i), lerp(from.y, to.y, w) - from.h * 0.4 + 120 * s * v, 9 * Math.max(0.7, s), v * 5 + i, v > 0 ? 1 - v : 0)
        })
      } else if (style === 'haste') {
        const len = Math.hypot(to.x - from.x, to.y - from.y) || 1
        const nx = -(to.y - from.y) / len
        const ny = (to.x - from.x) / len
        many(seed, 22, (r) => {
          const off = (r() - 0.5) * from.w * 1.1
          const v = clamp(k * 1.3 - r() * 0.3)
          const p = (z: number): P2 => [lerp(from.x, to.x, z) + nx * off, lerp(from.y, to.y, z) + ny * off]
          streak(g, [p(clamp(v - 0.35)), p(v)], 2, r() < 0.5 ? '#ffb36a' : '#ff6a2a', 0.75 * (1 - pr(u, 0, 0.25)) * Math.min(1, t * 12))
        })
        burst(g, seed + 1, u, to.x, to.y, 36, ['#fff0c0', '#ff8a3a', '#ff4a1a'], { v: 520 * s, z: 5, life: 0.6 })
        burst(g, seed + 2, t, from.x, from.y + from.h * 0.5, 12, ['#8a7350', '#5a4a34'], { v: 200 * s, z: 14 * s, dir: Math.atan2(from.y - to.y, from.x - to.x), arc: 1, dark: true, a: 0.6, life: 0.7 })
      } else if (style === 'double') {
        // two cuts that cross
        ;[0, 0.16].forEach((d, i) => {
          const v = pr(u, d - 0.04, d + 0.1)
          const side = i ? -1 : 1
          const z = Math.max(to.w, to.h, 60) * 1.15
          const p: P2[] = []
          for (let j = 0; j <= 14 * v; j++) p.push([to.x + side * (j / 14 - 0.5) * z, to.y + (j / 14 - 0.5) * z - 0.18 * z * hump(j / 14) * side])
          const a = 1 - pr(u, d + 0.12, d + 0.5)
          streak(g, p, 7 * s + 2, i ? '#ff9a5a' : '#fff3cf', a)
          streak(g, p, 2.5, '#ffffff', a)
          burst(g, seed + i, u - d, to.x, to.y, 18, ['#fff3cf', '#ffb347'], { v: 420 * s, z: 4, life: 0.5 })
        })
      } else {
        // it goes as smoke, round whatever stands in the way
        many(seed, 46, (r) => {
          const late = r() * 0.3
          const v = eIO(pr(t, late * hit, hit * (0.8 + late)))
          const a = hump(pr(t, late * hit, hit + 0.3 + late))
          const bend = (r() < 0.5 ? -1 : 1) * from.w * 0.8
          puff(g, lerp(from.x, to.x, v) + bend * hump(v) + (r() - 0.5) * from.w * 0.7, lerp(from.y, to.y, v) + (r() - 0.5) * from.h * 0.5, 38 * s, r() < 0.7 ? '#171022' : '#3b2a58', 0.55 * a, true)
        })
        for (let i = 0; i < 3; i++) {
          const v = pr(u, i * 0.03, 0.14 + i * 0.03)
          const x = to.x + (i - 1) * 20
          streak(g, [[x + 10, to.y - 40], [x + 10 - 18 * v, to.y - 40 + 80 * v]], 5, '#d5b8ff', v > 0 ? 1 - pr(u, 0.25, 0.6) : 0)
        }
      }
    },
  }
}

/** two creatures fight: three clashes where they meet, the last the hardest */
export const CLASHES = [0.32, 0.52, 0.74]
export function fightBeat(a: string, b: string, spots: Record<string, Spot>): Beat {
  const seed = hash(a + b)
  return {
    name: 'fight',
    dur: 1.6,
    draw(g, t) {
      const p = cardAt(a) ?? spots[a]
      const q = cardAt(b) ?? spots[b]
      if (!p || !q) return
      const at = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }
      const s = clamp(p.h / 230, 0.35, 1.1)
      CLASHES.forEach((h, i) => {
        const u = t - h
        burst(g, seed + i, u, at.x, at.y, 24 + i * 14, ['#fff3cf', '#ffb347', '#ff6a2a'], { v: (420 + i * 150) * s, z: 5 + i, life: 0.6 })
        ring(g, at.x, at.y, (110 + i * 80) * s * eOut(pr(u, 0, 0.35)), 4, '#ffe6a3', u > 0 ? 1 - pr(u, 0, 0.35) : 0, squash())
        const hurt = i % 2 ? p : q
        for (let j = 0; j < 3; j++) {
          const v = pr(u, 0, 0.12)
          const x = hurt.x + (j - 1) * hurt.w * 0.2
          streak(g, [[x, hurt.y - hurt.h * 0.28], [x + (i % 2 ? 1 : -1) * hurt.w * 0.24 * v, hurt.y - hurt.h * 0.28 + hurt.h * 0.56 * v]], 5 * s, i % 2 ? '#ffb08a' : '#d8ff9a', v > 0 ? 1 - pr(u, 0.15, 0.5) : 0)
        }
      })
      burst(g, seed + 9, t - 0.25, at.x, at.y + p.h * 0.4, 24, ['#6b5a40', '#463a28'], { v: 210 * s, z: 26 * s, dark: true, a: 0.4, life: 1, w: 200 * s, spread: 0.6 })
    },
  }
}

/** poison drips on a player's shield; energy crackles round it */
export function playerCounterBeat(kind: 'poison' | 'energy', at: Finder, delta: number, count: number): Beat {
  const n = Math.min(6, delta)
  return {
    name: kind,
    dur: 1.9,
    draw(g, t) {
      const p = at()
      if (!p) return
      const r = clamp(Math.max(p.w, p.h) * 0.62, 24, 60)
      if (kind === 'poison') {
        const k = pr(t, 0.2, 0.7) * (1 - pr(t, 1.3, 1.9))
        puff(g, p.x, p.y, r * 1.9, '#5fae2c', 0.55 * k)
        many(7, n, (rnd, i) => {
          const from = i * 0.14
          const u = eIn(pr(t, from, from + 0.35))
          const x = p.x + (i - (n - 1) / 2) * r * 0.34
          const y = lerp(p.y - r * 3, p.y - r * 0.5, u)
          if (u > 0 && u < 1) drop(g, x, y, 8 + 3 * rnd(), '#8bd43c', 1)
          burst(g, i + 5, t - from - 0.35, x, p.y - r * 0.5, 12, ['#b9f06a', '#5fae2c'], { v: 170, z: 4, dir: -1.57, arc: 2.4, grav: 240, life: 0.6 })
          // and runs down over it
          const run = eOut(pr(t, from + 0.35, from + 1.1))
          if (run > 0) drop(g, x, p.y - r * 0.4 + r * (0.7 + 0.5 * rnd()) * run, 6, '#7cc93a', 1 - pr(t, 1.3, 1.8))
        })
        many(3, 14, (rnd) => {
          const u = (t * 0.6 + rnd()) % 1
          puff(g, p.x + (rnd() - 0.5) * r * 2.4, p.y + r - r * 2.2 * u, 3 + 5 * rnd(), '#a8e85a', 0.55 * hump(u) * k)
        })
      } else {
        const o = 1 - pr(t, 1.3, 1.8)
        const shown = Math.min(n, 1 + Math.floor(t / 0.16))
        const spot = (i: number): P2 => {
          const a = -1.57 + (i / n) * TAU + t * 2
          return [p.x + Math.cos(a) * r * 1.6, p.y + Math.sin(a) * r * 1.4]
        }
        for (let i = 0; i < shown; i++) {
          const [x, y] = spot(i)
          puff(g, x, y, r * 0.8, '#3fb8ff', 0.8 * o)
          bolt(g, x, y, r * 0.34 * Math.max(0, eBack(pr(t, i * 0.16, i * 0.16 + 0.2))), o)
          if (shown < 2) continue
          const [a, b] = spot((i + 1) % shown)
          const rnd = seeded(Math.floor(t * 24) * 7 + i * 31 + 1)
          streak(g, Array.from({ length: 8 }, (_, j): P2 => [lerp(x, a, j / 7) + (rnd() - 0.5) * r * 0.5 * hump(j / 7), lerp(y, b, j / 7) + (rnd() - 0.5) * r * 0.5 * hump(j / 7)]), 1.8, '#8fe0ff', 0.9 * o)
        }
      }
      glowText(g, `${count} ${kind}`, p.x, p.y + r * 1.75, 20, kind === 'poison' ? '#b9f06a' : '#8fe0ff', pr(t, 0.3, 0.5) * (1 - pr(t, 1.4, 1.9)))
    },
  }
}

function drop(g: G, x: number, y: number, z: number, color: string, a: number) {
  if (a <= 0) return
  g.save()
  g.globalAlpha = a
  g.fillStyle = color
  g.beginPath()
  g.moveTo(x, y - z * 2.2)
  g.quadraticCurveTo(x + z, y, x, y + z)
  g.quadraticCurveTo(x - z, y, x, y - z * 2.2)
  g.fill()
  g.restore()
}

function bolt(g: G, x: number, y: number, z: number, a: number) {
  g.save()
  g.globalAlpha = a
  g.translate(x, y)
  g.fillStyle = '#eafcff'
  g.beginPath()
  for (const [px, py] of [[0.2, -1], [-0.6, 0.15], [-0.05, 0.15], [-0.2, 1], [0.6, -0.2], [0.05, -0.2]]) g.lineTo(px * z, py * z)
  g.fill()
  g.restore()
}

/** everyone's hand goes round and comes back new: a burning wheel in the middle carries the cards */
export function wheelBeat(hands: Finder[], owners: string[]): Beat {
  return {
    name: 'wheel',
    dur: 2.4,
    draw(g, t, w, h) {
      const m = middle()
      const R = clamp(Math.min(m.w, m.h) * 0.24, 60, 130)
      const o = pr(t, 0.1, 0.4) * (1 - pr(t, 1.9, 2.4))
      const spin = t * 5 * pr(t, 0.4, 0.9)
      wash(g, w, h, 0.35 * o)
      g.save()
      g.globalAlpha = o
      g.translate(m.x, m.y)
      g.scale(1, squash())
      g.rotate(spin * 0.4)
      g.strokeStyle = '#e9b84a'
      g.lineWidth = 6
      g.beginPath()
      g.arc(0, 0, R, 0, TAU)
      g.stroke()
      g.lineWidth = 2.5
      g.beginPath()
      g.arc(0, 0, R * 0.82, 0, TAU)
      for (let i = 0; i < 8; i++) (g.moveTo(Math.cos((i / 8) * TAU) * R * 0.2, Math.sin((i / 8) * TAU) * R * 0.2), g.lineTo(Math.cos((i / 8) * TAU) * R, Math.sin((i / 8) * TAU) * R))
      g.stroke()
      g.restore()
      fire(g, m.x, m.y - R * squash(), R * 1.2, t, 16, 0.8 * o, 4, 60)
      const each = 5
      hands.forEach((find, s) => {
        const p = find()
        if (!p) return
        for (let i = 0; i < each; i++) {
          const out = eIO(pr(t, 0.1 + i * 0.04 + s * 0.03, 0.5 + i * 0.04 + s * 0.03)) * (1 - eIO(pr(t, 1.45 + i * 0.05, 1.9 + i * 0.05)))
          if (out <= 0) continue
          const a = ((s * each + i) / (hands.length * each)) * TAU + spin
          const x = lerp(p.x, m.x + Math.cos(a) * R * 0.84, out)
          const y = lerp(p.y, m.y + Math.sin(a) * R * 0.84 * squash(), out)
          g.save()
          g.translate(x, y)
          g.rotate((a + Math.PI / 2) * out)
          cardBack(g, { x: 0, y: 0, w: 34, h: 48 }, Math.min(1, out * 4), owners[s])
          g.restore()
        }
      })
      burst(g, 4, t - 1.4, m.x, m.y, 50, ['#ffd27a', '#ff7a2a'], { v: 460, z: 5, life: 0.8 })
    },
  }
}

/** cards tumble off the library one after another; the last one, the spell found, stays up in a glow and the rest go under */
export function cascadeBeat(library: Finder, cards: Card[], owner: string): Beat {
  const shown = cards.slice(-9).map((c) => ({ img: pictureFor(c) }))
  const step = Math.min(0.2, 1.1 / shown.length)
  const end = 0.1 + (shown.length - 1) * step + 0.4
  return {
    name: `cascade ${cards.length}`,
    dur: end + 1.4,
    draw(g, t, w) {
      const lib = library()
      const m = middle()
      if (!lib) return
      const h = clamp(m.h * 0.34, 80, 190)
      const cw = h * 0.717
      shown.forEach(({ img }, i) => {
        const k = eIO(pr(t, 0.1 + i * step, 0.5 + i * step))
        if (k <= 0) return
        const hit = i === shown.length - 1
        const a = -2.1 + (i / Math.max(1, shown.length - 1)) * 2
        const to: Pt = hit ? { x: m.x, y: m.y } : { x: clamp(m.x + Math.cos(a) * h * 1.5, cw / 2, w - cw / 2), y: m.y + Math.sin(a) * h * 0.55 }
        const away = hit ? 0 : eIn(pr(t, end + 0.1 + i * 0.03, end + 0.5 + i * 0.03))
        const x = lerp(lerp(lib.x, to.x, k), lib.x, away)
        const y = lerp(lerp(lib.y, to.y, k) - 60 * hump(k), lib.y, away)
        if (k < 1) for (let j = 1; j < 7; j++) puff(g, lerp(lib.x, to.x, clamp(k - j * 0.05)), lerp(lib.y, to.y, clamp(k - j * 0.05)) - 60 * hump(k - j * 0.05), 24 - j * 3, i % 2 ? '#7fd05a' : '#ff8a3a', 0.35)
        const size = (hit ? lerp(0.5, 1.25, k) : lerp(0.4, 0.8, k)) * (1 - 0.6 * away)
        const turned = pr(k, 0.35, 0.65)
        g.save()
        g.translate(x, y)
        g.rotate(lerp(-0.3, hit ? 0 : a * 0.08, k) - 2 * away)
        g.scale(Math.max(0.03, Math.abs(1 - 2 * turned)) * size, size)
        const fade = (hit ? 1 - pr(t, end + 0.9, end + 1.4) : 1 - pr(away, 0.7, 1)) * Math.min(1, k * 5)
        const spot = { x: 0, y: 0, w: cw, h }
        if (turned > 0.5) cardPicture(g, spot, img, 0, fade, hit ? 0 : 0.4 * pr(t, end - 0.1, end + 0.1))
        else cardBack(g, spot, fade, owner)
        g.restore()
        if (!hit) return
        puff(g, to.x, to.y, h * 1.1, '#8fe05a', 0.45 * hump(pr(t, end, end + 1.3)))
        burst(g, 5, t - end, to.x, to.y, 50, ['#e8ffb8', '#8fe05a', '#ff9a4a'], { v: 480, z: 6, life: 0.9 })
        ring(g, to.x, to.y, h * 1.3 * eOut(pr(t, end, end + 0.5)), 5, '#d6ff9a', t > end ? 1 - pr(t, end, end + 0.5) : 0)
      })
    },
  }
}

/** a crewed vehicle starts: gears turn at its foot, its lights come on, it shakes and blows smoke */
export function crewBeat(id: string, crew: string[]): Beat {
  const seed = hash(id)
  return {
    name: 'crew',
    dur: 1.9,
    draw(g, t) {
      const b = cardAt(id)
      if (!b) return
      const s = clamp(b.h / 235, 0.35, 1.1)
      const on = pr(t, 0.5, 0.8) * (1 - pr(t, 1.5, 1.9))
      const foot = b.y + b.h * 0.42
      for (const c of crew.slice(0, 6)) {
        const p = cardAt(c)
        if (!p) continue
        for (let j = 0; j < 12; j++) {
          const u = clamp(pr(t, 0, 0.5) * 1.4 - j * 0.03)
          if (u > 0 && u < 1) puff(g, lerp(p.x, b.x, u), lerp(p.y, b.y, u) - 40 * s * hump(u), (18 - j) * Math.max(0.6, s), '#ffd27a', 0.6)
        }
      }
      for (const side of [-1, 1]) {
        gear(g, b.x + side * b.w * 0.55, foot, 40 * s, t * 9 * side, 0.95 * on)
        puff(g, b.x + side * b.w * 0.36, b.y - b.h * 0.5, 40 * s, '#fff3cf', 0.85 * on)
        // two beams of light ahead of it
        const top = b.y - b.h * 0.5
        const x = b.x + side * b.w * 0.36
        const c = g.createLinearGradient(0, top, 0, top - b.h)
        c.addColorStop(0, '#fff3cf')
        c.addColorStop(1, '#fff3cf00')
        g.save()
        g.globalCompositeOperation = 'lighter'
        g.globalAlpha = 0.3 * on
        g.fillStyle = c
        g.beginPath()
        g.moveTo(x - 5 * s, top)
        g.lineTo(x + (side * 30 - 55) * s, top - b.h)
        g.lineTo(x + (side * 30 + 55) * s, top - b.h)
        g.lineTo(x + 5 * s, top)
        g.fill()
        g.restore()
      }
      many(seed, 26, (r) => {
        const u = (t * 2.2 + r()) % 1
        puff(g, b.x + (r() - 0.5) * b.w * 0.6, b.y + b.h * 0.5 + 80 * s * u, (16 * (1 - u) + 3) * s, u < 0.4 ? '#c8ecff' : '#3f8fd8', 0.65 * (1 - u) * on)
      })
    },
  }
}

const SIGIL: Record<string, string> = { W: '#fff0c0', U: '#8fd0ff', B: '#c4a6e0', R: '#ff9a6a', G: '#a7e08f' }
/** an ability leaves its card as a sign in its colour and settles on the stack, `n` s long */
export function sigilBeat(id: string, color: string | undefined, from: Finder, to: Finder, n: number): Beat {
  const c = SIGIL[color ?? ''] ?? '#ffe6a3'
  const rnd = seeded(hash(id))
  const shape = Math.floor(rnd() * 3)
  return {
    name: 'sigil',
    dur: n + 0.4,
    draw(g, t) {
      const a = from()
      const b = to()
      if (!a || !b) return
      const k = eIO(pr(t, 0.08, n))
      const lift = clamp(Math.hypot(b.x - a.x, b.y - a.y) * 0.2, 20, 90)
      const at = (v: number): P2 => [lerp(a.x, b.x, v), lerp(a.y, b.y, v) - lift * hump(v)]
      const z = 22 * Math.max(0, eBack(pr(t, 0, 0.2))) * (1 - 0.4 * pr(t, n, n + 0.2))
      const o = 1 - pr(t, n, n + 0.35)
      if (k < 1) for (let j = 1; j < 12; j++) puff(g, ...at(clamp(k - j * 0.025)), 15 - j, c, 0.5)
      const [x, y] = at(k)
      puff(g, x, y, z * 2, c, 0.55 * o)
      g.save()
      g.globalAlpha = o
      g.translate(x, y)
      g.rotate(t * 2 * (1 - k))
      g.strokeStyle = c
      g.lineWidth = 2.5
      g.beginPath()
      g.arc(0, 0, z, 0, TAU)
      if (shape === 0) g.rect(-z * 0.35, -z * 0.5, z * 0.7, z)
      else if (shape === 1) (g.moveTo(0, -z * 0.6), g.lineTo(z * 0.55, z * 0.4), g.lineTo(-z * 0.55, z * 0.4), g.closePath())
      else (g.moveTo(-z * 0.5, 0), g.lineTo(z * 0.5, 0), g.moveTo(0, -z * 0.5), g.lineTo(0, z * 0.5))
      g.stroke()
      g.restore()
      ring(g, b.x, b.y, 46 * eOut(pr(t, n, n + 0.35)), 2.5, c, t > n ? 1 - pr(t, n, n + 0.35) : 0)
    },
  }
}

export type Ending = 'commander' | 'poison' | 'decked' | 'burn'
const LAST: Record<Ending, [string, string]> = { commander: ['Commander damage', '#ffe08a'], poison: ['Ten poison counters', '#c4f27a'], decked: ['No cards left to draw', '#bcd4ff'], burn: ['Burned out', '#ffc98a'] }

function shieldPath(g: G, s: number) {
  g.beginPath()
  g.moveTo(0, -s)
  g.quadraticCurveTo(s * 0.45, -s * 0.72, s * 0.86, -s * 0.74)
  g.quadraticCurveTo(s * 0.95, s * 0.5, 0, s * 1.08)
  g.quadraticCurveTo(-s * 0.95, s * 0.5, -s * 0.86, -s * 0.74)
  g.quadraticCurveTo(-s * 0.45, -s * 0.72, 0, -s)
}
function shield(g: G, s: number, fill: string[], rim: string, a = 1) {
  g.save()
  g.globalAlpha *= clamp(a)
  shieldPath(g, s)
  const c = g.createLinearGradient(-s, -s, s, s)
  fill.forEach((f, i) => c.addColorStop(i / 2, f))
  g.fillStyle = c
  g.fill()
  g.lineWidth = s * 0.075
  g.strokeStyle = rim
  g.stroke()
  g.restore()
}
const RED = ['#e0644c', '#a02c1c', '#54130b']

/** the last blow, by how the game was lost: the shield splits, melts, burns down, or the library runs out */
export function endingBeat(how: Ending, at: Finder): Beat {
  return {
    name: `ending ${how}`,
    dur: 2.6,
    draw(g, t, w, h) {
      const p = at()
      if (!p) return
      const s = clamp(Math.max(p.w, p.h) * 1.1, 44, 96)
      // the shield is larger than life: it stays on the screen
      const x = clamp(p.x, s * 1.3, w - s * 1.3)
      const y = clamp(p.y, s * 1.3, h - s * 1.8)
      const out = 1 - pr(t, 2.1, 2.6)
      wash(g, w, h, 0.5 * eOut(pr(t, 0, 0.3)) * out)
      g.save()
      g.translate(x, y)
      if (how === 'commander') {
        const b = pr(t, 0.7, 1.6)
        for (const side of [-1, 1]) {
          g.save()
          g.translate(side * s * 1.1 * eOut(b), s * 1.6 * b * b)
          g.rotate(side * 0.7 * b)
          g.beginPath()
          for (const [px, py] of [[side * 3, -3], [0.6, -3], [-0.08, -0.25], [0.2, 0.08], [-0.6, 3], [side * 3, 3]]) g.lineTo(px * s, py * s)
          g.closePath()
          g.clip()
          shield(g, s, RED, '#e9c46a', 1 - pr(b, 0.6, 1))
          g.restore()
        }
        const cut = pr(t, 0.45, 0.6)
        streak(g, [[s * 1.3, -s * 1.4], [lerp(1.3, -1.3, cut) * s, lerp(-1.4, 1.4, cut) * s]], 8, '#ffd98a', cut > 0 ? 1 - pr(t, 0.8, 1.3) : 0)
        ring(g, 0, 0, s * 2.8 * eOut(pr(t, 0.5, 1.1)), 7, '#ffe08a', t > 0.5 ? 1 - pr(t, 0.5, 1.1) : 0)
        burst(g, 3, t - 0.5, 0, 0, 60, ['#fff3cf', '#e9b84a', '#c2452f'], { v: s * 6, z: 6, life: 1 })
      } else if (how === 'poison') {
        const k = pr(t, 0.1, 0.9)
        const m = eIn(pr(t, 0.8, 2))
        g.save()
        g.beginPath()
        g.moveTo(-s * 1.4, s * 2.4)
        g.lineTo(s * 1.4, s * 2.4)
        for (let i = 0; i <= 20; i++) g.lineTo(s * (1.4 - i * 0.14), lerp(-1.4, 1.6, m) * s + s * 0.18 * Math.sin(i * 1.9 + t * 3))
        g.clip()
        g.translate(0, s * 0.3 * m)
        shield(g, s, k > 0.05 ? ['#b8c95a', '#6a9a2c', '#1f3d12'] : RED, '#8fbf4a')
        g.restore()
        many(4, 14, (r) => {
          const from = 0.6 + r() * 0.9
          const u = pr(t, from, from + 0.6)
          if (u > 0 && u < 1) drop(g, (r() - 0.5) * s * 1.5, lerp(0.5, 1.8, eIn(u)) * s, 5 + r() * 6, '#7cba3a', 1 - pr(u, 0.8, 1))
        })
        many(8, dots(40), (r) => {
          const u = (t * 0.55 + r()) % 1
          puff(g, (r() - 0.5) * s * 2.2, s * 1.2 - s * 2.3 * u, (6 + 16 * r()) * (s / 90), r() < 0.5 ? '#9be04a' : '#3f7a24', 0.4 * hump(u) * k * out)
        })
      } else if (how === 'decked') {
        // the last cards turn away one by one, and dust is left where the library was
        for (let i = 0; i < 8; i++) {
          const u = eIO(pr(t, 0.05 + i * 0.09, 0.45 + i * 0.09))
          if (u >= 1) continue
          g.save()
          g.translate(s * 2 * u - i * 0.6, -s * 0.8 * u - (7 - i) * 2)
          g.rotate(1.4 * u)
          cardBack(g, { x: 0, y: 0, w: s * 1.15, h: s * 1.6 }, 1 - pr(u, 0.6, 1))
          g.restore()
        }
        g.globalAlpha = pr(t, 0.85, 1.2) * out
        g.setLineDash([8, 7])
        g.strokeStyle = '#8fb8ff'
        g.lineWidth = 2
        g.beginPath()
        g.roundRect(-s * 0.58, -s * 0.8, s * 1.15, s * 1.6, 7)
        g.stroke()
        g.globalAlpha = 1
        many(6, dots(90), (r) => {
          const from = 0.6 + r() * 0.7
          const u = pr(t, from, from + 1)
          if (u > 0 && u < 1) puff(g, (r() - 0.5) * s * 1.2 + s * 1.6 * u * (r() + 0.2) + 10 * Math.sin(u * 9), (r() - 0.5) * s * 1.6 - s * u * r(), 6 * (1 - u) + 1, r() < 0.5 ? '#bcd4ff' : '#6a86c8', 0.85 * hump(u))
        })
      } else {
        const b = eIn(pr(t, 0.7, 1.9))
        if (b < 1) {
          g.save()
          g.beginPath()
          g.moveTo(-s * 1.4, -s * 1.4)
          g.lineTo(s * 1.4, -s * 1.4)
          for (let i = 0; i <= 18; i++) g.lineTo(s * 1.4 - i * s * 0.156, lerp(1.3, -1.2, b) * s + s * 0.13 * Math.sin(i * 2.4 + t * 13))
          g.clip()
          shield(g, s, t > 0.15 ? ['#ffb45a', '#b83a14', '#1d0703'] : RED, '#ff8a2a')
          g.restore()
        }
        fire(g, 0, s * 1.25, s * 2, t, 50, 1.4 * pr(t, 0.05, 0.6) * out, 4, s)
        fire(g, 0, lerp(1.25, -1.2, b) * s, s * 1.6, t + 3, 28, pr(t, 0.2, 0.5) * out, 9, s * 0.7)
        burst(g, 8, t - 0.4, 0, s, 60, ['#ffb85a', '#ff6a1a'], { v: s * 4, z: 4, dir: -1.57, arc: 1.6, life: 1.5, spread: 1, w: s * 2 })
      }
      g.restore()
      const [words, color] = LAST[how]
      const size = 26
      g.font = `700 ${size}px "Xm Display", serif`
      const half = g.measureText(words).width / 2 + 10
      glowText(g, words, clamp(x, half, w - half), y + s * 1.55, size, color, pr(t, 0.8, 1.1) * out)
    },
  }
}

