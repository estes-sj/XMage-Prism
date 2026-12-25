import type { Element } from '../../../lib/fx/diff'
import { TAU, clamp, eBack, eIn, eIO, eOut, lerp, pr } from '../intro/kit'
import { ring } from './paint'
import { fireBurst, flames } from './flames'
import { dots, running } from './runner'
import { burst, cracks, frost, hump, icicle, limb, lob, many, puff, shaft, streak, wash, type P2 } from './pen'
import { squash, type Spot } from './where'

/**
 * Damage in the shape of its colour: a fireball, shards of ice, thorns, a shadow's hand, a blade of light. Each one
 * flies from the spell at `a` and lands on `b` at 0.74 s, when the target takes it. Sizes follow the target.
 */

type G = CanvasRenderingContext2D
type Pt = { x: number; y: number }
const HIT = 0.74
/** the size of the thing hit, against the card the effects were drawn for */
const scaleOf = (b: Spot) => clamp(Math.max(b.w, b.h) / 230, 0.3, 1.1)

function fireball(g: G, t: number, a: Pt, b: Spot, seed: number) {
  const s = scaleOf(b)
  const k = eIn(pr(t, 0.2, HIT))
  if (running.glow) {
    // High detail: a head of fire that drags its flames behind it, and one burst that turns to smoke
    const [x, y] = lob(a, b, k, 90 * s)
    const [x2, y2] = lob(a, b, clamp(k + 0.02), 90 * s)
    const [x0, y0] = lob(a, b, clamp(k - 0.02), 90 * s)
    const z = 74 * s * eOut(pr(t, 0, 0.3))
    if (t < HIT) puff(g, x, y, z * 1.7, '#ff6a1a', 0.45)
    if (t >= HIT || flames(g, x, y, z * 1.25, z * (1.2 + 1.9 * k), t * 1.6, seed, pr(t, 0, 0.15), Math.atan2(y2 - y0, x2 - x0) - Math.PI / 2)) {
      if (t < HIT) puff(g, x, y, z * 0.55, '#ffe2a0', 0.95)
      const u = t - HIT
      if (fireBurst(g, b.x, b.y, 235 * s, u / 1.15, seed)) {
        ring(g, b.x, b.y, 230 * s * eOut(pr(u, 0, 0.5)), 4, '#ffb765', u > 0 ? 0.6 * (1 - pr(u, 0, 0.5)) : 0, squash())
        return
      }
    }
  }
  if (t < HIT) {
    const z = (20 + 26 * eOut(pr(t, 0, 0.3))) * s
    many(seed, 30, (r, i) => {
      const u = i / 30
      const [x, y] = lob(a, b, clamp(k - u * 0.22), 90 * s)
      puff(g, x + (r() - 0.5) * 22 * s, y + (r() - 0.5) * 22 * s, z * (1 - u * 0.7), u < 0.3 ? '#ffb347' : '#e2461a', 0.55 * (1 - u) * pr(t, 0, 0.2))
    })
    const [x, y] = lob(a, b, k, 90 * s)
    puff(g, x, y, z * 2.4, '#ff6a1a', 0.6)
    puff(g, x, y, z * 0.9, '#fff3c4', 1)
  }
  const u = t - HIT
  burst(g, seed + 1, u, b.x, b.y, 30, ['#3a2a22', '#241813'], { v: 330 * s, z: 46 * s, life: 1.3, grow: 1.1, a: 0.5, dark: true, spread: 0.1 })
  burst(g, seed + 2, u, b.x, b.y, 46, ['#ffdf8a', '#ff8a2a', '#e2401a'], { v: 520 * s, z: 42 * s, life: 0.7 })
  burst(g, seed + 3, u - 0.04, b.x, b.y, 40, ['#ffc46a', '#ff7a2a'], { v: 620 * s, z: 5, life: 1.3, grav: 90 * s })
  ring(g, b.x, b.y, 230 * s * eOut(pr(u, 0, 0.5)), 6, '#ffb765', u > 0 ? 1 - pr(u, 0, 0.5) : 0, squash())
}

function iceShards(g: G, t: number, a: Pt, b: Spot, seed: number, dead: boolean) {
  const s = scaleOf(b)
  many(seed, 9, (r, i) => {
    const turn = -1.1 + i * 0.27
    const from = { x: a.x + Math.cos(turn) * 80 * s, y: a.y + Math.sin(turn) * 110 * s }
    const at = 0.34 + i * 0.035
    const k = eIn(pr(t, at, at + 0.26))
    const to = { x: b.x + (r() - 0.5) * b.w * 0.65, y: b.y + (r() - 0.5) * b.h * 0.65 }
    const x = lerp(from.x, to.x, k)
    const y = lerp(from.y, to.y, k)
    const gone = 1 - pr(t, 1.1, 1.3)
    if (k > 0 && k < 1) streak(g, [[lerp(from.x, to.x, Math.max(0, k - 0.25)), lerp(from.y, to.y, Math.max(0, k - 0.25))], [x, y]], 5 * s, '#8fd8ff', 0.6)
    puff(g, x, y, 42 * s, '#58b7f0', 0.5 * gone)
    if (gone > 0) {
      g.globalAlpha = gone
      icicle(g, x, y, 34 * s * Math.max(0.01, eBack(pr(t, i * 0.02, 0.3))), Math.atan2(to.y - from.y, to.x - from.x))
      g.globalAlpha = 1
    }
    const land = pr(t, at + 0.26, at + 0.5)
    ring(g, to.x, to.y, 40 * s * eOut(land), 2.5, '#d8f4ff', land > 0 ? 1 - land : 0)
  })
  // a card that dies of it wears its own frost, and breaks
  const cold = dead ? 0 : pr(t, HIT, 1.05) * (1 - pr(t, 1.5, 2))
  if (cold > 0) {
    g.save()
    g.translate(b.x, b.y)
    frost(g, b.w, b.h, cold, seed)
    g.restore()
  }
  burst(g, seed + 4, t - HIT, b.x, b.y, 40, ['#f2fcff', '#8fd8ff', '#4aa3dc'], { v: 380 * s, z: 6, grav: 160 * s, life: 1, w: b.w * 0.6, h: b.h * 0.6 })
}

function thorns(g: G, t: number, _a: Pt, b: Spot, seed: number) {
  const s = scaleOf(b)
  const k = eIO(pr(t, 0.12, HIT))
  const out = 1 - pr(t, 1.6, 2.1)
  const foot = b.y + b.h * 0.5
  cracks(g, seed, b.x, foot, 9, 150 * s, eOut(pr(t, 0, 0.3)), '#1b0f06', 0.9 * out, 4 * s, true)
  g.save()
  g.globalAlpha = Math.max(0, out)
  many(seed + 1, 7, (_r, i) => {
    const side = i % 2 ? 1 : -1
    const p = limb(g, b.x + side * b.w * 0.76, foot - i * 31 * s, side > 0 ? Math.PI + 0.25 : -0.25, Math.max(b.w * 1.5, (250 - i * 6) * s), 13 * s, clamp(k * 1.4 - i * 0.06), side * 0.5, i % 3 ? '#4f8a35' : '#6aa33f', '#17300f', 0.01, t)
    g.fillStyle = '#d9e6a8'
    p.forEach(([x, y], j) => {
      if (j % 3 || j < 2) return
      const an = Math.atan2(y - p[j - 1][1], x - p[j - 1][0]) + (j % 2 ? 1.4 : -1.4)
      g.beginPath()
      g.moveTo(x + Math.cos(an) * 17 * s, y + Math.sin(an) * 17 * s)
      g.lineTo(x + Math.cos(an + 1.6) * 4 * s, y + Math.sin(an + 1.6) * 4 * s)
      g.lineTo(x + Math.cos(an - 1.6) * 4 * s, y + Math.sin(an - 1.6) * 4 * s)
      g.fill()
    })
  })
  g.restore()
  burst(g, seed + 2, t - 0.12, b.x, foot, 26, ['#4a3420', '#2c1e12'], { v: 330 * s, z: 13 * s, dir: -1.57, arc: 2, grav: 260 * s, dark: true, w: b.w })
  burst(g, seed + 3, t - HIT, b.x, b.y, 40, ['#a8d86a', '#5f9c38', '#e6f2b0'], { v: 380 * s, z: 6, grav: 150 * s, life: 1.2, w: b.w * 0.8, h: b.h * 0.8 })
}

function shadowHand(g: G, t: number, _a: Pt, b: Spot, seed: number) {
  const s = scaleOf(b)
  const k = eOut(pr(t, 0.1, 0.6))
  const grip = eIO(pr(t, 0.6, 0.9))
  const out = 1 - pr(t, 1.5, 2)
  const foot = b.y + b.h * 0.56
  many(seed, 34, (r) => {
    const a = r() * TAU + t * 0.7
    const d = (60 + r() * 130) * s
    puff(g, b.x + Math.cos(a) * d * 1.2, foot + Math.sin(a) * d * 0.35, 60 * s, '#1c0c2c', 0.5 * k * out, true)
  })
  ring(g, b.x, foot, 150 * s * k, 3, '#8b4fd0', 0.7 * out, 0.3)
  g.save()
  g.globalAlpha = Math.max(0, out)
  for (let i = 0; i < 5; i++) {
    const n = i - 2
    const p = limb(g, b.x + n * (55 + 14 * (1 - grip)) * s, foot + 8 * s, -Math.PI / 2 + n * 0.24, (i === 0 || i === 4 ? 205 : 265) * s, 27 * s, k, -n * 0.75 * grip - (n ? 0 : 0.1), '#2a1440', '#0a0312', 0.006, t)
    const tip = p.at(-1)
    const last = p.at(-3)
    if (tip && last && k > 0.95) {
      const a = Math.atan2(tip[1] - last[1], tip[0] - last[0])
      g.fillStyle = '#d9c8f2'
      g.beginPath()
      g.moveTo(tip[0] + Math.cos(a) * 24 * s, tip[1] + Math.sin(a) * 24 * s)
      g.lineTo(tip[0] + Math.cos(a + 1.7) * 6 * s, tip[1] + Math.sin(a + 1.7) * 6 * s)
      g.lineTo(tip[0] + Math.cos(a - 1.7) * 6 * s, tip[1] + Math.sin(a - 1.7) * 6 * s)
      g.fill()
    }
    p.forEach(([x, y], j) => j % 4 === 1 && puff(g, x, y, 20 * s, '#7a3fc0', 0.22))
  }
  g.restore()
  burst(g, seed + 1, t - 0.7, b.x, foot, 40, ['#b98cf0', '#6a36a8', '#30164a'], { v: 220 * s, z: 9 * s, dir: -1.57, arc: 2.4, life: 1.2, spread: 0.6, w: b.w * 1.3 })
}

function swordOfLight(g: G, t: number, _a: Pt, b: Spot, seed: number) {
  const s = scaleOf(b)
  const a = pr(t, 0, 0.35) * (1 - pr(t, 1.3, 1.9))
  const foot = b.y + b.h * 0.5
  for (let i = -3; i <= 3; i++) shaft(g, b.x + i * 60 * s * (1 - eOut(pr(t, 0, 0.5))), 34 * s, foot, '#ffe9b0', 0.2 * a)
  shaft(g, b.x, (150 - 100 * eOut(pr(t, 0, 0.55))) * s, foot, '#fff3cf', 0.55 * a)
  if (t < 1.25) {
    const y = lerp(b.y - 480 * s, b.y - 30 * s, eIn(pr(t, 0.45, HIT)))
    g.save()
    g.globalAlpha = pr(t, 0.3, 0.45) * (1 - pr(t, 0.95, 1.25))
    g.globalCompositeOperation = 'lighter'
    g.translate(b.x, y)
    g.scale(s, s)
    const blade = g.createLinearGradient(-13, 0, 13, 0)
    blade.addColorStop(0, '#e9b84a')
    blade.addColorStop(0.5, '#fffdf2')
    blade.addColorStop(1, '#e9b84a')
    g.fillStyle = blade
    g.beginPath()
    // point down, the cross guard above the card, the grip on top
    for (const [x, py] of [[0, 130], [13, 96], [9, -70], [40, -72], [40, -82], [7, -82], [7, -128], [-7, -128], [-7, -82], [-40, -82], [-40, -72], [-9, -70], [-13, 96]] as P2[]) g.lineTo(x, py)
    g.fill()
    g.restore()
  }
  ring(g, b.x, foot, 220 * s * eOut(pr(t, HIT, 1.25)), 5, '#ffe6a3', t > HIT ? 1 - pr(t, HIT, 1.25) : 0, 0.35)
  burst(g, seed, t - HIT, b.x, b.y + b.h * 0.35, 46, ['#fffbe8', '#ffe08a', '#e9b84a'], { v: 460 * s, z: 6, dir: -1.57, arc: 2.9, life: 1.2, grav: 60 * s })
}

const SHAPES: Record<Exclude<Element, 'bolt'>, (g: G, t: number, a: Pt, b: Spot, seed: number, dead: boolean) => void> = { fire: fireball, ice: iceShards, thorns, shadow: shadowHand, light: swordOfLight }

/** one frame of damage from the spell at `a` to its target; lightning is drawn by the caller */
export function strikeWith(g: G, element: Exclude<Element, 'bolt'>, t: number, a: Pt, b: Spot, seed: number, dead: boolean) {
  SHAPES[element](g, t, a, b, seed, dead)
}

/** what a wipe looks like over the whole table, under or over the cards it takes; `s` is a card's height against 165 */
export function wipeSky(g: G, element: Element | 'void', t: number, w: number, h: number, o: Pt, s: number, seed: number) {
  if (element === 'fire') {
    const x = frontAt(element, t, w)
    const z = Math.max(1, h / 500)
    if (running.glow) {
      // High detail: a wall of flames from the back of the table to the front, over the light it throws ahead
      for (let i = 0; i < 5; i++) puff(g, x - 40 * z, (i + 0.5) * (h / 5), 260 * z, '#ff6a1a', 0.16)
      let burns = true
      for (let i = 0; i < 8; i++) burns &&= flames(g, x + (Math.sin(i * 2.4) * 40 - 50) * z, (i + 1) * (h / 7.2), 270 * z, (190 + 45 * Math.sin(i * 1.7)) * z, t * 1.2 + i, seed + i, 0.95, 0.16)
      if (burns) return
    }
    many(seed, 130, (r) => {
      const p = r()
      const u = (t * (1 + r()) + p) % 1
      const y = r() * (h + 80)
      puff(g, x + ((r() - 0.6) * 170 - u * 60) * z, y - u * 80 * z, 58 * z * (1 - u * 0.6), u < 0.3 ? '#ffd889' : u < 0.7 ? '#ff7a22' : '#a82a0e', 0.5 * (1 - u))
    })
    burst(g, seed + 1, t - 0.3, w / 2, h, 90, ['#ffb85a', '#ff6a1a'], { v: h * 0.8, z: 4, dir: -1.57, arc: 1.4, life: 2, spread: 1.2, w })
  } else if (element === 'ice') {
    const x = frontAt(element, t, w)
    const edge = (y: number) => 46 * Math.sin(y / 60 + t * 3) + 20 * Math.sin(y / 23 - t * 6)
    for (const [back, c, a] of [[-70, '#0b3a5e', 0.6], [-25, '#166699', 0.5], [0, '#4fb0e0', 0.45]] as const) {
      g.save()
      g.globalAlpha = a
      const b = g.createLinearGradient(x - 430, 0, x + 40, 0)
      b.addColorStop(0, `${c}00`)
      b.addColorStop(0.75, `${c}bb`)
      b.addColorStop(1, c)
      g.fillStyle = b
      g.beginPath()
      g.moveTo(-40, -20)
      for (let y = -20; y <= h + 20; y += 12) g.lineTo(x + back + edge(y), y)
      g.lineTo(-40, h + 20)
      g.fill()
      g.restore()
    }
    many(seed, dots(180), (r) => {
      const y = r() * h
      const u = (t * 1.5 + r()) % 1
      puff(g, x + edge(y) + u * 60 - 20, y - 40 * hump(u), 13 * (1 - u) + 3, r() < 0.5 ? '#ffffff' : '#a5e2ff', 0.6 * (1 - u))
    })
  } else if (element === 'light') {
    wash(g, w, h, 0.14 * hump(pr(t, 0.7, 1.3)), '#fff8e2')
  } else if (element === 'void') {
    const open = eOut(pr(t, 0, 0.5))
    const shut = pr(t, 1.75, 1.95)
    const R = (74 * open * (1 - shut) + 14 * hump(pr(t, 0.5, 1.75))) * s
    const far = Math.min(w, h * 1.4) * 0.5
    many(seed, dots(200), (r) => {
      const u = (t * 0.6 * (0.6 + r()) + r()) % 1
      const a = r() * TAU + 6 * Math.sqrt(1 - u) + t * 2.2
      const d = R * 0.5 + far * (1 - u)
      puff(g, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * 0.62, 3 + 7 * u, u > 0.6 ? '#ffd9a0' : '#8a5fe0', 0.6 * hump(u) * open * (1 - shut))
    })
    puff(g, o.x, o.y, R * 2.3, '#7a45e0', 0.7)
    g.fillStyle = '#000'
    g.beginPath()
    g.arc(o.x, o.y, Math.max(0, R), 0, TAU)
    g.fill()
    ring(g, o.x, o.y, R + 3, 3, '#ffd9a0', open * (1 - shut))
    ring(g, o.x, o.y, far * eOut(pr(t, 1.9, 2.4)), 7, '#e0c8ff', t > 1.9 ? 1 - pr(t, 1.9, 2.4) : 0)
  }
}

/** where the wall of fire or water stands, from the left edge to past the right one */
export const frontAt = (element: 'fire' | 'ice', t: number, w: number) => lerp(-180, w + 320, element === 'fire' ? eIO(pr(t, 0.1, 1.6)) : pr(t, 0.05, 1.9))

