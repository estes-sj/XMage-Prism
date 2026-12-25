import type { Card } from '../../../protocol/messages'
import { TAU, clamp, eBack, eIn, eIO, eOut, lerp, pr } from '../intro/kit'
import { dots, sparks, type Beat } from './runner'
import { hash, ring } from './paint'
import { burst, cracks, feather, fire, gear, hump, limb, many, puff, shaft, streak, wash, type P2 } from './pen'
import { cardAt, squash, type Spot } from './where'
import { calmOn } from '../../../lib/fx/useFx'

/** Spells and permanents that announce themselves: a big spell charging, creatures arriving in character. */

const ORBS: Record<string, string[]> = { W: ['#fff3cf', '#ffe08a', '#ffffff'], U: ['#8fd8ff', '#3f8fe0', '#d8f4ff'], B: ['#b98cf0', '#6a36a8', '#8f5fd0'], R: ['#ff7a33', '#ffc14d', '#ff5533'], G: ['#9fe06a', '#4f9c3e', '#d6ff9a'] }
const PALE = ['#e8e2d2', '#c9b78a', '#ffffff']

/** a spell of six mana or more: its mana spirals in while the card is held up, the table cracks under it, and it goes */
export function chargeBeat(id: string, colors: string[], mana: number, at: Spot, ms: number): Beat {
  const own = colors.flatMap((c) => ORBS[c] ?? [])
  const cs = own.length ? own : PALE
  const s = clamp(at.h / 225, 0.4, 1.3)
  const n = Math.min(12, mana)
  const from = (ms / 1000) * 0.12
  const go = (ms / 1000) * 0.66
  return {
    name: `charge ${mana}`,
    dur: go + 0.9,
    draw(g, t, w, h) {
      const k = pr(t, from, go)
      const off = 1 - pr(t, go, go + 0.2)
      wash(g, w, h, 0.3 * k * off)
      cracks(g, hash(id), at.x, at.y, 11, 380 * s, eOut(pr(t, lerp(from, go, 0.4), go)), cs[0], 0.7 * (1 - pr(t, go, go + 0.6)), 2.5)
      puff(g, at.x, at.y, (120 + 190 * k) * s, cs[0], 0.6 * k * off)
      const step = ((go - from) * 0.55) / n
      many(3, n, (_r, i) => {
        const u = eIO(pr(t, from + i * step, from + i * step + (go - from) * 0.45))
        if (u <= 0 || u >= 1) return
        for (let j = 0; j < 9; j++) {
          const v = clamp(u - j * 0.02)
          const a = i * 2.4 + 5 * v
          const d = 330 * s * (1 - v)
          puff(g, at.x + Math.cos(a) * d, at.y + Math.sin(a) * d * 0.75, (19 - j * 1.7) * s, cs[i % cs.length], 0.75 - j * 0.07)
        }
        const a = i * 2.4 + 5 * u
        puff(g, at.x + Math.cos(a) * 330 * s * (1 - u), at.y + Math.sin(a) * 330 * s * (1 - u) * 0.75, 9 * s, '#fffbe0')
      })
      ring(g, at.x, at.y, 420 * s * eOut(pr(t, go, go + 0.6)), 7, cs[1], t > go ? 1 - pr(t, go, go + 0.6) : 0)
      burst(g, hash(id) + 1, t - go, at.x, at.y, 60, cs, { v: 640 * s, z: 6, life: 0.85 })
    },
  }
}


export type Character = 'dragon' | 'angel' | 'undead' | 'sea' | 'machine' | 'eldrazi' | 'beast' | 'goblin' | 'elf' | 'spirit' | 'wizard' | 'portal' | 'aura-chain' | 'aura-wild' | 'aura-wings'

const KINDS: [Character, RegExp][] = [
  ['eldrazi', /^Eldrazi$/],
  ['dragon', /^(Dragon|Drake|Phoenix|Hellion)$/],
  ['angel', /^(Angel|Archon|Pegasus)$/],
  ['undead', /^(Zombie|Skeleton|Vampire|Specter|Wraith|Lich|Shade|Horror|Demon)$/],
  ['sea', /^(Merfolk|Kraken|Leviathan|Serpent|Octopus|Fish|Whale|Turtle|Crab|Squid|Shark)$/],
  ['machine', /^(Golem|Construct|Myr|Robot|Thopter|Scarecrow|Juggernaut|Gnome|Assembly-Worker)$/],
  ['beast', /^(Beast|Dinosaur)$/],
  ['goblin', /^Goblin$/],
  ['elf', /^(Elf|Druid|Treefolk)$/],
  ['spirit', /^Spirit$/],
  // last: many of the others are wizards too
  ['wizard', /^(Wizard|Warlock)$/],
]

/** how a permanent announces itself: by its creature type, a planeswalker through a portal, an aura by what it does */
export function characterOf(card: Pick<Card, 'types' | 'subtypes' | 'rules' | 'colors'>): Character | null {
  if (card.types.includes('Planeswalker')) return 'portal'
  if (card.subtypes.includes('Aura')) {
    const text = card.rules.join(' ').toLowerCase()
    if (/(gets? \+|has|gains?|with)[^.]*\bflying\b/.test(text)) return 'aura-wings'
    return /can't|cannot|doesn't untap|gets? -|lose[s ]|control enchanted/.test(text) ? 'aura-chain' : 'aura-wild'
  }
  if (!card.types.includes('Creature')) return null
  return KINDS.find(([, re]) => card.subtypes.some((s) => re.test(s)))?.[0] ?? (card.types.includes('Artifact') ? 'machine' : null)
}

type G = CanvasRenderingContext2D
/** a frame of an arrival: `t` runs from 0, the card stands at `L`; `s` its size against the card this was drawn for */
type Scene = (g: G, t: number, L: number, b: Spot, s: number, seed: number, w: number, h: number) => void

const SCENES: Record<Character, Scene> = {
  dragon(g, t, L, b, s, seed, w) {
    // its shadow crosses the table first, then fire where it lands
    const p = pr(t, 0, L)
    if (p < 1) {
      const fl = Math.sin(t * 13)
      const z = Math.max(0.5, s * 1.3)
      g.save()
      g.translate(lerp(-260 * z, w + 260 * z, p), b.y - 30 * s)
      g.scale(z, z)
      g.rotate(0.12)
      g.globalAlpha = 0.62
      g.fillStyle = '#030201'
      g.beginPath()
      g.moveTo(150, 0)
      g.quadraticCurveTo(90, -24, 40, -16)
      g.quadraticCurveTo(20, -130 - 30 * fl, -70, -185 - 40 * fl)
      g.quadraticCurveTo(-50, -110, -80, -70)
      g.quadraticCurveTo(-90, -40, -60, -12)
      g.quadraticCurveTo(-150, -8, -240, 10)
      g.quadraticCurveTo(-150, 12, -60, 14)
      g.quadraticCurveTo(-90, 44, -80, 74)
      g.quadraticCurveTo(-50, 114, -70, 190 + 40 * fl)
      g.quadraticCurveTo(20, 134 + 30 * fl, 40, 18)
      g.quadraticCurveTo(90, 26, 150, 0)
      g.fill()
      g.restore()
    }
    const u = t - L
    const foot = b.y + b.h * 0.5
    burst(g, seed, u, b.x, foot, 50, ['#ffcf7a', '#ff6a1f'], { v: 620 * s, z: 6, dir: -1.57, arc: 2.9, life: 1, grav: 130 * s })
    ring(g, b.x, foot, 330 * s * eOut(pr(u, 0, 0.6)), 6, '#ffb765', u > 0 ? 1 - pr(u, 0, 0.6) : 0, 0.3)
    if (u > 0) {
      const o = 1 - pr(u, 0.7, 1.4)
      for (const side of [-1, 1]) fire(g, b.x + side * b.w * 0.55, foot + 4, 30 * s, t, 14, 0.95 * o, seed + side, 95 * s)
      fire(g, b.x, foot + 8 * s, b.w, t, 24, 0.7 * o, seed + 7, 80 * s)
    }
  },
  angel(g, t, L, b, s, seed) {
    const a = pr(t, 0, 0.35) * (1 - pr(t, L + 0.6, L + 1.4))
    for (let i = -2; i <= 2; i++) shaft(g, b.x + i * b.w * 0.42, 34 * s, b.y + b.h * 0.5, '#ffeebc', 0.32 * a)
    ring(g, b.x, b.y - b.h * 0.62, 58 * s, 3.5, '#ffe08a', a * pr(t, 0.2, L), 0.28)
    ring(g, b.x, b.y + b.h * 0.52, 250 * s * eOut(pr(t, L, L + 0.8)), 3, '#ffe6a3', t > L ? 1 - pr(t, L, L + 0.8) : 0, 0.28)
    many(seed, 18, (r, i) => {
      const at = r() * 0.8
      const u = pr(t, at, at + 1.4)
      const x = b.x + (r() - 0.5) * b.w * 2.6
      feather(g, x + 30 * s * Math.sin(u * 8 + i), b.y - b.h * 0.9 + b.h * 1.6 * u, (9 + r() * 9) * Math.max(0.6, s), Math.sin(u * 7 + i) * 0.9, u > 0 && u < 1 ? hump(u) : 0)
    })
  },
  undead(g, t, L, b, s, seed) {
    const o = 1 - pr(t, L + 0.7, L + 1.4)
    const foot = b.y + b.h * 0.52
    many(seed, 26, (r) => puff(g, b.x + (r() - 0.5) * b.w * 2.6, foot + (r() - 0.5) * 40 * s, 70 * s, '#5f8f6a', 0.13 * pr(t, 0, 0.5) * o))
    cracks(g, seed, b.x, foot, 13, 200 * s, eOut(pr(t, 0, 0.45)), '#8cff9a', 0.5 * o, 1.6)
    // hands reach up beside it
    many(seed + 1, 4, (r, i) => {
      const x = b.x + [-0.95, -0.7, 0.7, 0.95][i] * b.w
      const at = 0.15 + i * 0.08
      const k = eOut(pr(t, at, at + 0.4)) * (1 - pr(t, L + 0.5, L + 0.95))
      const tip = limb(g, x, foot + 20 * s, -1.57 + (r() - 0.5) * 0.4, 105 * s, 15 * s, k, (b.x - x) * 0.004, '#7d8f72', '#1c2a1c', 0.01, t).at(-1)
      if (tip) for (let j = 0; j < 4; j++) limb(g, tip[0], tip[1], -2.3 + j * 0.5 + 0.12 * Math.sin(t * 9 + j + i), 36 * s, 6 * s, k, 0.7, '#8fa283', '#1c2a1c')
    })
    burst(g, seed + 2, t - 0.15, b.x, foot, 50, ['#4a3823', '#2c2014', '#6a5536'], { v: 300 * s, z: 9 * s, dir: -1.57, arc: 1.9, grav: 330 * s, dark: true, w: b.w * 1.6, spread: 0.8, life: 0.9 })
  },
  sea(g, t, L, b, s, seed) {
    const foot = b.y + b.h * 0.5
    const o = 1 - pr(t, L + 0.6, L + 1.2)
    puff(g, b.x, foot, 230 * s, '#1c78b8', 0.55 * pr(t, 0, 0.3) * o)
    for (let i = 0; i < 4; i++) {
      const u = pr(t, L * 0.5 + i * 0.18, L * 0.5 + 1 + i * 0.18)
      ring(g, b.x, foot, 310 * s * eOut(u), 3, '#8fdcff', u > 0 ? 0.8 * (1 - u) : 0, 0.24)
    }
    many(seed, 13, (r, i) => {
      const x = b.x + (i - 6) * b.w * 0.12
      const high = (150 + r() * 120) * s * hump(pr(t, L * 0.45 + r() * 0.1, L + 0.35 + r() * 0.25))
      if (high < 2) return
      const c = g.createLinearGradient(0, foot - high, 0, foot + 16 * s)
      c.addColorStop(0, '#eafaffcc')
      c.addColorStop(1, '#1b77b400')
      g.save()
      g.globalAlpha = 0.6
      g.fillStyle = c
      g.beginPath()
      g.moveTo(x - 17 * s, foot + 16 * s)
      g.quadraticCurveTo(x + (i - 6) * 5 * s, foot - high * 1.2, x + 17 * s, foot + 16 * s)
      g.fill()
      g.restore()
    })
    burst(g, seed + 1, t - L * 0.5, b.x, foot, 90, ['#ffffff', '#9fe0ff', '#4aa8e0'], { v: 620 * s, z: 6, dir: -1.57, arc: 1.5, grav: 420 * s, life: 1.1, w: b.w * 1.3, spread: 0.2 })
  },
  machine(g, t, L, b, s, seed) {
    const o = 1 - pr(t, L + 0.15, L + 0.6)
    for (const [x, y, r, v] of [[-0.8, -0.32, 60, 1], [0.88, 0.34, 76, -0.8], [0.98, -0.38, 42, -1.4], [-0.92, 0.42, 46, 1.2]]) gear(g, b.x + x * b.w, b.y + y * b.h, r * s * Math.max(0, eBack(pr(t, 0, 0.35))), t * 3 * v, 0.7 * o)
    many(seed, 14, (r, i) => {
      const at = L * (0.2 + 0.7 * r())
      burst(g, seed + i, t - at, b.x + (r() - 0.5) * b.w, b.y + (r() - 0.5) * b.h, 6, ['#fff3c0', '#ffb347'], { v: 190 * s, z: 4, life: 0.4, grav: 200 * s })
    })
    const x = pr(t, L, L + 0.55)
    if (x > 0 && x < 1) {
      g.save()
      g.beginPath()
      g.rect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h)
      g.clip()
      const at = b.x + lerp(-b.w, b.w, x)
      const c = g.createLinearGradient(at - b.w * 0.25, b.y, at + b.w * 0.25, b.y + b.w * 0.15)
      c.addColorStop(0, '#fffbe600')
      c.addColorStop(0.5, '#fffbe6bb')
      c.addColorStop(1, '#fffbe600')
      g.fillStyle = c
      g.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h)
      g.restore()
    }
    ring(g, b.x, b.y, 240 * s * eOut(pr(t, L, L + 0.5)), 4, '#ffd98a', t > L ? 1 - pr(t, L, L + 0.5) : 0, squash())
  },
  eldrazi(g, t, L, b, s, seed, w, h) {
    // the air tears behind it, and closes
    const open = eIO(pr(t, 0, L * 0.6)) * (1 - pr(t, L + 0.5, L + 0.9))
    wash(g, w, h, 0.32 * open, '#06030c')
    const tall = b.h * 1.7
    const edge = (side: number) => Array.from({ length: 15 }, (_, i): P2 => [b.x + side * open * hump(i / 14) * (b.w * 0.75 + 20 * s * Math.sin(i * 2.7 + side)) + 8 * s * Math.sin(i * 1.9), b.y - tall / 2 + (i / 14) * tall])
    const l = edge(-1)
    const r = edge(1)
    // the rift frames the card: it is cut out where the card stands
    if (open > 0.01) {
      g.save()
      g.beginPath()
      ;[...l, ...r.slice().reverse()].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
      g.closePath()
      if (t > L * 0.7) g.rect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h)
      g.clip('evenodd')
      const c = g.createRadialGradient(b.x, b.y, 10, b.x, b.y, tall / 2)
      c.addColorStop(0, '#f6e9ff')
      c.addColorStop(0.35, '#8c3fd6')
      c.addColorStop(1, '#0b0218')
      g.fillStyle = c
      g.fillRect(b.x - tall, b.y - tall, tall * 2, tall * 2)
      g.restore()
    }
    many(seed, 8, (n, i) => {
      const side = i % 2 ? 1 : -1
      limb(g, b.x + side * b.w * 0.5, b.y - b.h * 0.42 + i * b.h * 0.12, side > 0 ? 0.2 - i * 0.05 : Math.PI - 0.2 + i * 0.05, (190 + n() * 90) * s, 17 * s, pr(t, L * 0.5 + i * 0.03, L + 0.2) * (1 - pr(t, L + 0.4, L + 0.8)), side * (n() - 0.4) * 2.6, '#a04a6e', '#2a0d2c', 0.03, t + i)
    })
    streak(g, l, 3, '#e6c8ff', open)
    streak(g, r, 3, '#e6c8ff', open)
    burst(g, seed + 1, t - 0.1, b.x, b.y, 46, ['#e6c8ff', '#9a5fe0'], { v: 300 * s, z: 5, h: tall, spread: L })
  },
  portal(g, t, L, b, s, seed) {
    const k = Math.max(0, eBack(pr(t, 0, L * 0.6)))
    const shut = pr(t, L + 0.35, L + 0.75)
    const R = 160 * s * k * (1 - eIn(shut))
    if (R > 1) {
      g.save()
      g.beginPath()
      g.rect(b.x - 400 * s, b.y - 400 * s, 800 * s, 800 * s)
      if (t > L * 0.7) g.rect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h)
      g.clip('evenodd')
      g.translate(b.x, b.y)
      g.scale(0.9, 1.08)
      const c = g.createRadialGradient(0, 0, 4, 0, 0, R)
      c.addColorStop(0, '#dff6ff')
      c.addColorStop(0.4, '#2c7fd0')
      c.addColorStop(1, '#071a3a')
      g.globalAlpha = 0.9
      g.fillStyle = c
      g.beginPath()
      g.arc(0, 0, R, 0, TAU)
      g.fill()
      for (let i = 0; i < 5; i++) streak(g, Array.from({ length: 26 }, (_, j): P2 => {
        const u = j / 25
        const a = (i / 5) * TAU + t * 3 + u * 3.4
        return [Math.cos(a) * R * u, Math.sin(a) * R * u]
      }), 2.5, '#a5dcff', 0.6 * (1 - shut))
      g.restore()
      many(seed, dots(70), (r) => {
        const a = r() * TAU + t * (2.4 + r())
        const d = R * (0.98 + r() * 0.14)
        puff(g, b.x + Math.cos(a) * d * 0.9, b.y + Math.sin(a) * d * 1.08, (5 + r() * 8) * Math.max(0.6, s), r() < 0.5 ? '#8fd0ff' : '#f0fbff', 0.7)
      })
    }
    burst(g, seed + 1, t - L, b.x, b.y + b.h * 0.5, 40, ['#dff6ff', '#6ab8ff'], { v: 380 * s, z: 5, dir: -1.57, arc: 2.8, life: 0.9, w: b.w })
  },
  'aura-chain'(g, t, L, b, s, seed) {
    const on = t - L * 0.55
    const k = eIO(pr(on, 0, 0.5))
    const fade = 1 - pr(on, 1.15, 1.6)
    const reach = b.w * 1.25
    if (k > 0 && fade > 0)
      for (const [dx, dy] of [[1, 0.75], [-1, 0.75], [1, 0]]) {
        const n = Math.max(8, Math.round((reach * 2) / (18 * s)))
        for (let i = 0; i <= n; i++) {
          const u = i / n
          if (u > k) break
          const x = b.x + dx * lerp(-reach, reach, u)
          const y = b.y + dy * lerp(-reach, reach, u) + 18 * s * (1 - pr(on, 0.45, 0.52)) * Math.sin(u * 9 + t * 14)
          const outside = Math.abs(x - b.x) > b.w / 2 || Math.abs(y - b.y) > b.h / 2
          g.save()
          g.globalAlpha = outside ? fade * (1 - pr(on, 0.8, 1.2)) : fade
          g.translate(x, y)
          g.rotate(Math.atan2(dy, dx))
          g.scale(1, i % 2 ? 1 : 0.42)
          g.beginPath()
          g.ellipse(0, 0, 14 * s, 8 * s, 0, 0, TAU)
          g.lineWidth = 6 * s
          g.strokeStyle = '#4a3410'
          g.stroke()
          g.lineWidth = 3 * s
          g.strokeStyle = '#f3d07a'
          g.stroke()
          g.restore()
        }
      }
    if (on > 0.5 && fade > 0) {
      const z = s * Math.max(0.01, eBack(pr(on, 0.5, 0.7)))
      g.save()
      g.globalAlpha = fade
      g.translate(b.x, b.y)
      g.scale(z, z)
      g.lineWidth = 9
      g.strokeStyle = '#c9a24a'
      g.beginPath()
      g.arc(0, -18, 18, Math.PI, 0)
      g.stroke()
      g.fillStyle = '#e9c46a'
      g.beginPath()
      g.roundRect(-29, -18, 58, 46, 8)
      g.fill()
      g.fillStyle = '#3a270b'
      g.beginPath()
      g.arc(0, 1, 6, 0, TAU)
      g.fill()
      g.fillRect(-2.5, 2, 5, 15)
      g.restore()
    }
    burst(g, seed, on - 0.5, b.x, b.y, 36, ['#fff0b8', '#e9b84a'], { v: 430 * s, z: 5, life: 0.7 })
  },
  beast(g, t, L, b, s, seed, w) {
    // footprints cross the table to where it lands, then claws rake the felt
    const side = b.x > w / 2 ? 1 : -1
    ;[0.1, 0.42, 0.74].forEach((a, i) => {
      const u = t - a * L
      if (u < 0) return
      const x = b.x + side * lerp(300, 95, i / 2) * s
      const y = b.y + (i % 2 ? 40 : -28) * s
      g.save()
      g.translate(x, y)
      g.rotate(-side * 1.35)
      g.globalAlpha = 0.7 * (1 - pr(t, L + 0.7, L + 1.3))
      g.fillStyle = '#07130d'
      g.beginPath()
      g.ellipse(0, 14 * s, 26 * s, 20 * s, 0, 0, TAU)
      for (const [px, py] of [[-32, -8], [-13, -27], [13, -27], [32, -8]]) {
        g.moveTo((px + 11) * s, py * s)
        g.arc(px * s, py * s, 11 * s, 0, TAU)
      }
      g.fill()
      g.restore()
      burst(g, seed + i, u, x, y, sparks(14), ['#8d7a55', '#c9b68a'], { v: 260 * s, z: 14 * s, dark: true })
    })
    burst(g, seed + 5, t - L, b.x, b.y + b.h * 0.4, sparks(40), ['#8d7a55', '#d6c79a', '#5c7a42'], { v: 560 * s, z: 16 * s, dark: true, w: b.w, dir: -1.57, arc: 3.6, grav: 140 * s })
    for (let i = 0; i < 3; i++) {
      const u = pr(t, L + 0.18 + i * 0.03, L + 0.4 + i * 0.03)
      const o = (i - 1) * b.w * 0.28
      if (u > 0) streak(g, [[b.x + b.w * 0.75 + o, b.y - b.h * 0.7], [lerp(b.x + b.w * 0.75, b.x + b.w * 0.09, u) + o, lerp(b.y - b.h * 0.7, b.y, u)], [lerp(b.x + b.w * 0.75, b.x - b.w * 0.7, u) + o, lerp(b.y - b.h * 0.7, b.y + b.h * 0.7, u)]], 9 * s, '#f4ffd2', 1 - pr(t, L + 0.45, L + 0.9))
    }
  },
  goblin(g, t, L, b, s, seed, w) {
    // a burning fuse hops in, and goes off as the card lands
    if (t < L) {
      const side = b.x > w / 2 ? 1 : -1
      const k = pr(t, 0.05, L)
      const x = lerp(b.x + side * 420 * s, b.x, k)
      const y = b.y - b.h * 0.3 - 100 * s * Math.abs(Math.sin(k * Math.PI * 4)) * (1 - k * 0.5)
      puff(g, x, y, (48 + 14 * Math.sin(t * 90)) * s, '#ffb347')
      many(((t * 30) | 0) + 3, sparks(9), (r) => {
        const a = r() * TAU
        const d = (12 + r() * 46) * s
        streak(g, [[x, y], [x + Math.cos(a) * d, y + Math.sin(a) * d]], 1.6, '#fff0b0', 0.9)
      })
      return
    }
    const u = t - L
    burst(g, seed, u, b.x, b.y, sparks(30), ['#4b423a', '#6b5f52'], { v: 430 * s, z: 48 * s, life: 1.05, dark: true })
    puff(g, b.x, b.y, 290 * s * eOut(pr(u, 0, 0.2)), '#ff9a3d', 0.8 * (1 - pr(u, 0, 0.4)))
    burst(g, seed + 1, u, b.x, b.y, sparks(40), ['#ffe08a', '#ff7a1e'], { v: 800 * s, z: 9 * s, grav: 340 * s })
    ring(g, b.x, b.y, 240 * s * eOut(pr(u, 0, 0.4)), 5, '#ffd08a', 1 - pr(u, 0, 0.4), squash())
  },
  elf(g, t, L, b, s, seed) {
    // vines grow up round the card and let go in a drift of leaves
    puff(g, b.x, b.y, 210 * s, '#7fd069', 0.4 * hump(pr(t, 0.1, L + 0.95)))
    const k = eOut(pr(t, 0.05, L))
    g.save()
    g.globalAlpha = 1 - pr(t, L + 0.6, L + 1.15)
    for (const side of [-1, 1])
      for (const [x, y, a, bend, len] of [[0.68, 0.68, -1.39, -0.75, 320], [0.45, 0.71, -2.24, 1.9, 240], [0.84, 0.4, -1.74, -1.7, 270]])
        limb(g, b.x + side * b.w * x, b.y + b.h * y, side > 0 ? a : -Math.PI - a, len * s, 11 * s, k, side * bend, '#4f8f3e', '#17330f')
    g.restore()
    many(seed, sparks(24), (r, i) => {
      const u = t - L * 0.55 - r() * 0.7
      const a = r() * TAU
      if (u < 0 || u > 1.1) return
      g.save()
      g.translate(b.x + (Math.cos(a) * (70 + 170 * u) + Math.sin(u * 6 + i) * 16) * s, b.y + (Math.sin(a) * 85 - 28 + 100 * u) * s)
      g.rotate(u * 5 + i)
      g.globalAlpha = 1 - u / 1.1
      g.fillStyle = i % 3 ? '#8ccf63' : '#e6d36a'
      g.beginPath()
      g.ellipse(0, 0, 11 * s, 5 * s, 0, 0, TAU)
      g.fill()
      g.restore()
    })
  },
  spirit(g, t, L, b, s, seed) {
    // pale doubles drift together out of the mist
    const end = L + 1.5
    many(seed, 20, (r, i) => {
      const a = r() * TAU + t * 0.7 * (i % 2 ? 1 : -1)
      const R = (65 + r() * 120) * s
      puff(g, b.x + Math.cos(a) * R, b.y + 30 * s + Math.sin(a) * R * 0.62, (68 + r() * 50) * s, i % 3 ? '#5f8fa8' : '#9fd0dc', 0.28 * hump(pr(t, r() * 0.4, end)))
    })
    const k = eOut(pr(t, 0.2, L + 0.6))
    const seen = hump(pr(t, 0.15, L + 0.7))
    for (const d of [-0.3, 0.3, -0.14, 0.14]) {
      g.save()
      g.globalAlpha = (Math.abs(d) > 0.2 ? 0.25 : 0.4) * seen
      g.fillStyle = '#d9f6ff'
      g.beginPath()
      g.roundRect(b.x + d * b.w * 2 * (1 - k) + Math.sin(t * 3 + d * 40) * 5 * s - b.w / 2, b.y - 14 * s * (1 - k) - b.h / 2, b.w, b.h, 6)
      g.fill()
      g.restore()
    }
    many(seed + 2, sparks(7), (r, i) => {
      const u = pr(t, 0.2 + i * 0.12, L + 0.8 + i * 0.12)
      if (u > 0 && u < 1) puff(g, b.x + ((r() - 0.5) * 240 + Math.sin(u * 7 + i) * 22) * s, b.y + (100 - 270 * u) * s, 12 * s, '#e4fbff', 0.9 * hump(u))
    })
  },
  wizard(g, t, L, b, s, seed, w, h) {
    // a circle of signs draws itself, and the card stands in it
    const k = eOut(pr(t, 0, L * 0.85))
    const off = 1 - pr(t, L + 0.45, L + 1.05)
    if (!calmOn()) wash(g, w, h, 0.2 * k * off)
    puff(g, b.x, b.y, 240 * s, '#4d9bff', 0.5 * k * off)
    g.strokeStyle = '#bfe0ff'
    for (const [size, corners, way, wide] of [[158, 8, 1, 2.6], [118, 4, -1.6, 2], [180, 0, 1, 1.4]]) {
      const R = size * s
      g.save()
      g.translate(b.x, b.y)
      g.scale(1, squash())
      g.rotate(t * 0.9 * way)
      g.globalAlpha = off
      g.lineWidth = wide
      g.beginPath()
      g.arc(0, 0, R, 0, TAU * k)
      g.stroke()
      g.beginPath()
      // eight corners are two squares
      for (let c = 0; c < corners / 4; c++)
        for (let i = 0; i <= 4 * k; i++) {
          const a = ((c + (i * corners) / 4) / corners) * TAU
          g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R)
        }
      g.stroke()
      if (!corners)
        for (let i = 0; i < 18 * k; i++) {
          g.save()
          g.rotate((i * TAU) / 18)
          g.translate(R + 13 * s, 0)
          g.beginPath()
          many(i + 3, 3, (r) => g.lineTo((r() - 0.5) * 16 * s, (r() - 0.5) * 16 * s))
          g.stroke()
          g.restore()
        }
      g.restore()
    }
    ring(g, b.x, b.y, 300 * s * eOut(pr(t, L, L + 0.55)), 4, '#dcefff', t > L ? 1 - pr(t, L, L + 0.55) : 0, squash())
    burst(g, seed, t - L, b.x, b.y, sparks(30), ['#dcefff', '#5aa6ff'], { v: 500 * s, z: 6 })
  },
  'aura-wild'(g, t, L, b, s, seed) {
    const on = t - L * 0.55
    const k = eOut(pr(on, 0, 0.6)) * (1 - pr(on, 1, 1.5))
    if (k <= 0) return
    puff(g, b.x, b.y, 230 * s * k, '#3f9c3a', 0.45 * k)
    many(seed, 70, (r) => {
      const u = (t * (0.7 + r() * 0.7) + r()) % 1
      const a = r() * TAU
      puff(g, b.x + Math.cos(a) * b.w * 0.56 * (1 + 0.25 * u), b.y + Math.sin(a) * b.h * 0.54 - 70 * s * u, (30 * (1 - u) + 5) * s, u < 0.35 ? '#e2ffb0' : u < 0.7 ? '#6fd04a' : '#1f7a35', 0.6 * (1 - u) * k)
    })
    g.save()
    g.globalAlpha = 1 - pr(on, 1, 1.5)
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) limb(g, b.x + side * b.w * 0.52, b.y + b.h * (0.46 - i * 0.32), side > 0 ? -2.3 : -0.84, 140 * s, 9 * s, clamp(pr(on, 0, 0.6) * 1.3 - i * 0.12), side * 1.7, '#5c9a3a', '#17330f', 0.01, t)
    g.restore()
  },
  'aura-wings'(g, t, L, b, s, seed) {
    const on = t - L * 0.55
    const k = Math.max(0, eBack(pr(on, 0, 0.5)))
    const fade = 1 - pr(on, 1.2, 1.7)
    if (on <= 0 || fade <= 0) return
    shaft(g, b.x, 130 * s, b.y + b.h * 0.5, '#fff1c6', 0.3 * pr(on, 0, 0.3) * fade)
    const beat = 1 + 0.09 * Math.sin(t * 7) * pr(on, 0.5, 0.7)
    for (const side of [-1, 1])
      for (let i = 10; i >= 0; i--) {
        const u = i / 10
        const len = (210 - 100 * u) * s * k
        g.save()
        g.globalAlpha = 0.92 * fade
        g.translate(b.x + side * b.w * 0.5, b.y - b.h * 0.14 + i * 7 * s)
        g.scale(side, 1)
        g.rotate((-0.95 + u * 1.55) * beat)
        g.fillStyle = i % 2 ? '#ffffff' : '#fff3d2'
        g.strokeStyle = '#d8b765'
        g.lineWidth = 1
        g.beginPath()
        g.moveTo(0, -9 * s)
        g.quadraticCurveTo(len * 0.7, -19 * s, len, 0)
        g.quadraticCurveTo(len * 0.6, 17 * s, 0, 9 * s)
        g.fill()
        g.stroke()
        g.restore()
      }
    many(seed, 10, (r, i) => {
      const at = r() * 0.6
      const u = pr(on, 0.4 + at, 1.8 + at)
      feather(g, b.x + (r() - 0.5) * b.w * 2.6 + 18 * s * Math.sin(u * 9 + i), b.y - b.h * 0.4 + b.h * u, 11 * Math.max(0.6, s), Math.sin(u * 8 + i), u > 0 ? (1 - u) * fade : 0)
    })
  },
}

/** a permanent arrives in character; `lands` ms into it the card stands. An aura's effect plays on the card it goes on. */
export function characterBeat(id: string, how: Character, lands: number, host?: string | null): Beat {
  const seed = hash(id)
  const L = lands / 1000
  return {
    name: `arrives ${how}`,
    dur: L + 1.9,
    draw(g, t, w, h) {
      const b = cardAt(host || id)
      if (b) SCENES[how](g, t, L, b, clamp(b.h / 255, 0.35, 1.1), seed, w, h)
    },
  }
}
