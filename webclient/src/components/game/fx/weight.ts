import type { Killer } from '../../../lib/fx/diff'
import type { Card } from '../../../protocol/messages'
import { eIn, eOut, lerp, pr, seeded, TAU } from '../intro/kit'
import { running, type Beat } from './runner'
import { cardPicture, embers, glow, hash, ring } from './paint'
import { comet, frost, many, streak } from './pen'
import { cardAt, in3d, squash, type Spot } from './where'

/** The beats that give the everyday moves their weight: hits, deaths, casts, life, lands and equipment, on both tables. */

/** how hard a hit is, 0 to 1, from the power behind it */
export const force = (power: string | null | undefined) => Math.min(1, Math.max(0, Number(power) || 0) / 9)

/** specks thrown from a point, falling; `dir` with `spread` aims them */
function specks(g: CanvasRenderingContext2D, x: number, y: number, seed: number, t: number, o: { n: number; r: number; z: number; colors: string[]; life?: number; dir?: number; spread?: number; fall?: number }) {
  if (t <= 0 || running.glow) return
  const rnd = seeded(seed)
  const life = o.life ?? 0.55
  for (let i = 0; i < o.n; i++) {
    const a = (o.dir ?? 0) + (rnd() - 0.5) * (o.spread ?? TAU)
    const far = o.r * (0.35 + 0.65 * rnd())
    const z = o.z * (0.5 + rnd())
    const u = t / (life * (0.6 + 0.4 * rnd()))
    if (u >= 1) continue
    g.globalAlpha = 1 - u
    g.fillStyle = o.colors[i % o.colors.length]
    g.beginPath()
    g.arc(x + Math.cos(a) * far * eOut(u), y + Math.sin(a) * far * eOut(u) + (o.fall ?? 40) * u * u, z * (1 - 0.6 * u), 0, TAU)
    g.fill()
  }
  g.globalAlpha = 1
}

/** where an attacker meets its target: a tap for a small hit, dust and a ring for a big one; `dir` is the way it came */
export function hitBeat(at: { x: number; y: number }, f: number, dir: number, delay: number): Beat {
  const seed = Math.round(at.x * 7 + at.y * 13 + delay)
  return {
    name: `hit ${f >= 0.6 ? 'big' : 'small'}`,
    dur: 0.6,
    delay,
    draw(g, t) {
      const u = pr(t, 0, 0.32)
      glow(g, at.x, at.y, 22 + 70 * f, '#fff0c4', 1 - u)
      if (f > 0.4) ring(g, at.x, at.y, (30 + 110 * f) * eOut(u), 1 + 3 * f, '#ffe0a0', 1 - u, squash())
      specks(g, at.x, at.y, seed, t, { n: Math.round(6 + 26 * f), r: 40 + 130 * f, z: 2 + 2.4 * f, colors: f > 0.4 ? ['#fff0c4', '#ffb648', '#b9a67e'] : ['#fff0c4', '#ffb648'], dir, spread: 2.6 })
    },
  }
}

export type Cause = Killer | 'sacrifice'

const ASH: Record<Cause, string[]> = { fire: ['#ffb347', '#e0553a', '#4a3a32'], blade: ['#fff4d6', '#d0c7b0', '#7a705c'], touch: ['#9cc25a', '#5f7048', '#8c8c7a'], ice: ['#f2fcff', '#8fd8ff', '#4aa3dc'], thorns: ['#a8d86a', '#5f9c38', '#5a4a30'], shadow: ['#b98cf0', '#6a36a8', '#30164a'], light: ['#fffdf0', '#ffe9a8', '#e9b84a'], sacrifice: ['#fff6d8', '#ffe08a', '#c9a24a'] }

/**
 * A permanent dies the way it was killed: fire burns it from below, a blade parts it, deathtouch leaves it grey and
 * brittle, ice breaks it to pieces, shadow pulls it under, a sacrifice (or light) lets it go as light. It stands as it was for `wait` seconds first (the strikes before it).
 * The 3D table sinks its own card, so there only the sparks and the light play.
 */
export function deathBeat(id: string, cause: Cause, b: Spot, img: HTMLImageElement | null, wait: number, still: boolean): Beat {
  const seed = hash(id)
  const flat = !in3d()
  return {
    name: `death ${cause}`,
    under: true,
    dur: wait + 1.3,
    draw(g, all) {
      const t = all - wait
      if (t < 0) return void (flat && still && cardPicture(g, b, img))
      if (cause === 'fire') {
        const u = pr(t, 0, 0.8)
        if (flat) cardPicture(g, b, img, u, 1, 0.7 * u)
        const y = b.y + b.h / 2 - b.h * u
        if (u < 1) {
          g.save()
          g.globalCompositeOperation = 'lighter'
          for (let i = -2; i <= 2; i++) glow(g, b.x + (i * b.w) / 5, y, b.w * 0.24, '#ff7a2a', 0.8)
          g.restore()
        }
      } else if (cause === 'blade') {
        const cut = pr(t, 0, 0.12)
        const u = eOut(pr(t, 0.1, 0.85))
        if (flat && u < 1)
          for (const side of [-1, 1]) {
            g.save()
            g.translate(side * b.w * -0.1 * u, side * b.h * 0.16 * u)
            g.beginPath()
            // the two halves along one slanted line through the middle
            const reach = b.w + b.h
            g.moveTo(b.x - reach, b.y + reach * 0.35)
            g.lineTo(b.x + reach, b.y - reach * 0.35)
            g.lineTo(b.x + reach, b.y + side * reach)
            g.lineTo(b.x - reach, b.y + side * reach)
            g.closePath()
            g.clip()
            cardPicture(g, b, img, 0, 1 - u)
            g.restore()
          }
        const l = b.w * 0.95
        g.globalAlpha = 1 - pr(t, 0.12, 0.35)
        g.strokeStyle = '#fffaf0'
        g.lineWidth = 3
        g.beginPath()
        g.moveTo(b.x - l, b.y + l * 0.35)
        g.lineTo(b.x - l + 2 * l * cut, b.y + l * 0.35 - 0.7 * l * cut)
        g.stroke()
        g.globalAlpha = 1
      } else if (cause === 'ice') {
        // frozen through, then in pieces
        const u = pr(t, 0.42, 1.1)
        const cold = pr(t, 0, 0.3)
        const draw = () => {
          cardPicture(g, b, img, 0, 1 - u)
          g.save()
          g.globalAlpha = 1 - u
          g.translate(b.x, b.y)
          frost(g, b.w, b.h, cold, seed)
          g.restore()
        }
        if (flat && !u) draw()
        else if (flat && u < 1)
          many(seed, 24, (r, i) => {
            const cx = b.x + (((i % 4) - 1.5) / 4) * b.w
            const cy = b.y + ((Math.floor(i / 4) - 2.5) / 6) * b.h
            const a = Math.atan2(cy - b.y, cx - b.x) + r() - 0.5
            const far = b.h * (0.4 + r() * 0.8) * eOut(u)
            g.save()
            g.translate(cx + Math.cos(a) * far, cy + Math.sin(a) * far + b.h * 0.9 * u * u)
            g.rotate((r() - 0.5) * 3 * u)
            g.translate(-cx, -cy)
            g.beginPath()
            for (const [x, y] of [[-0.14, -0.09], [0.13, -0.1], [0.1, 0.1], [-0.12, 0.08]]) g.lineTo(cx + x * b.w, cy + y * b.h)
            g.clip()
            draw()
            g.restore()
          })
      } else if (cause === 'shadow') {
        // pulled down through the table
        const u = eIn(pr(t, 0.1, 0.95))
        if (flat && u < 1) {
          g.save()
          g.beginPath()
          g.rect(b.x - b.w, b.y - b.h, b.w * 2, b.h * 1.56)
          g.clip()
          cardPicture(g, { ...b, x: b.x + Math.sin(t * 34) * b.w * 0.015 * (1 - u), y: b.y + b.h * u, w: b.w * (1 - 0.06 * u) }, img, 0, 1, 0.8 * pr(t, 0, 0.8))
          g.restore()
        }
      } else if (cause === 'touch' || cause === 'thorns') {
        const u = pr(t, 0, 0.95)
        if (flat) {
          g.save()
          g.filter = `grayscale(${Math.min(1, u * 2)}) brightness(${1 - 0.5 * u})`
          cardPicture(g, { ...b, y: b.y + 8 * u * u, w: b.w * (1 - 0.06 * u), h: b.h * (1 - 0.06 * u) }, img, 0, 1 - pr(t, 0.45, 0.95))
          g.restore()
        }
      } else {
        const u = pr(t, 0, 0.8)
        glow(g, b.x, b.y - 26 * u, b.w * (0.8 + 0.3 * u), '#ffe9b0', Math.sin(Math.PI * u))
        if (flat) cardPicture(g, { ...b, y: b.y - 30 * eOut(u), w: b.w * (1 - 0.25 * u), h: b.h * (1 - 0.25 * u) }, img, 0, 1 - u)
      }
      embers(g, cause === 'touch' ? { ...b, y: b.y + b.h * 0.2 } : b, seed, 0, t * 1.3, cause === 'blade' ? 12 : 26, ASH[cause])
    },
  }
}

const ELEMENTS: Record<string, string[]> = { W: ['#fffbe8', '#ffe9a8'], U: ['#c6ecff', '#5bb8ff'], B: ['#4a3660', '#8a62b0'], R: ['#ffc14d', '#ff5a24'], G: ['#bfe58e', '#4f9a3e'] }
const LETTER: Record<string, string> = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' }
export const letters = (card: Pick<Card, 'colors'>) => card.colors.map((c) => LETTER[c.toLowerCase()] ?? c).filter((c) => ELEMENTS[c])
/** the light round a card as it is cast: its first colour, a pale silver for none */
export const castLight = (card: Pick<Card, 'colors'>) => ELEMENTS[letters(card)[0]]?.[1] ?? '#cfd6dd'

/**
 * A spell wears its colours while it is held up, like its casting voice: embers for red, drops for blue, leaves for
 * green, smoke for black, rays for white. `at` is the held card, `ms` how long it flies.
 */
export function castBeat(card: Pick<Card, 'id' | 'colors'>, at: Spot, ms: number): Beat | null {
  const own = letters(card).slice(0, 2)
  if (!own.length) return null
  const seed = hash(card.id)
  const from = (ms / 1000) * 0.2
  const to = (ms / 1000) * 0.68
  return {
    name: `cast ${own.join('')}`,
    dur: to + 0.5,
    draw(g, t) {
      const on = pr(t, from, from + 0.12) * (1 - pr(t, to - 0.1, to + 0.2))
      own.forEach((c, k) => {
        const [light, deep] = ELEMENTS[c]
        const rnd = seeded(seed + k)
        glow(g, at.x, at.y, at.h * 0.85, deep, 0.45 * on)
        if (c === 'W')
          for (let i = 0; i < 14; i++) {
            // soft rays behind the card, uneven and dying out, turning slowly
            const a = (i / 14) * TAU + t * 0.18 + 0.3 * Math.sin(i * 7)
            const far = at.h * (0.85 + 0.3 * Math.sin(i * 5 + t * 2))
            const wide = 0.05 + 0.035 * Math.sin(i * 3)
            const ray = g.createRadialGradient(at.x, at.y, at.w * 0.4, at.x, at.y, far)
            ray.addColorStop(0, light)
            ray.addColorStop(1, 'rgba(255,251,232,0)')
            g.globalAlpha = 0.28 * on
            g.fillStyle = ray
            g.beginPath()
            g.moveTo(at.x, at.y)
            g.lineTo(at.x + Math.cos(a - wide) * far, at.y + Math.sin(a - wide) * far)
            g.lineTo(at.x + Math.cos(a + wide) * far, at.y + Math.sin(a + wide) * far)
            g.fill()
          }
        // High detail: veils of light that sway up both sides of the card, no bits
        if (running.glow && c !== 'B') {
          for (let i = 0; i < 6; i++) {
            const side = i % 2 ? 1 : -1
            const p = Array.from({ length: 14 }, (_, j): [number, number] => {
              const v = j / 13
              return [at.x + side * at.w * (0.52 + 0.05 * i * v) + Math.sin(v * 5 + t * 3.2 + i * 2 + k) * at.w * 0.07 * (0.3 + v), at.y + at.h * (0.52 - v * (0.8 + 0.12 * Math.sin(t * 2 + i)))]
            })
            // one line each: pieces would show as beads where they meet
            streak(g, p, 2.6 - i * 0.3, i < 3 ? deep : light, 0.4 * on)
          }
          return
        }
        for (let i = 0; i < 34 / own.length; i++) {
          const born = from + rnd() * (to - from)
          const life = 0.45 + rnd() * 0.4
          const side = rnd() * 2 - 1
          const high = rnd() - 0.5
          const size = 1 + rnd()
          const u = (t - born) / life
          if (u <= 0 || u >= 1) continue
          const edge = Math.sign(side) * at.w * (0.44 + 0.12 * Math.abs(side))
          // embers and smoke rise, drops fall in a curve, leaves swing down, motes drift out
          const x = at.x + edge + Math.sign(side) * u * 34 + (c === 'G' ? Math.sin(u * 9 + i) * 12 : 0)
          const y = at.y + high * at.h + (c === 'R' ? -90 * u : c === 'B' ? -60 * u : c === 'U' ? 120 * u * u - 34 * u : c === 'G' ? 70 * u : -16 * u)
          g.fillStyle = i % 2 ? light : deep
          if (c === 'B') glow(g, x, y, 16 * size * (0.6 + u), i % 2 ? '#7a5a94' : '#2a1d36', 0.55 * (1 - u))
          else {
            g.globalAlpha = Math.sin(Math.PI * Math.min(1, u + 0.15))
            g.beginPath()
            if (c === 'G') g.ellipse(x, y, 5.5 * size, 2.4 * size, u * 6 + i, 0, TAU)
            else if (c === 'U') g.ellipse(x, y, 2 * size, 3.2 * size, 0, 0, TAU)
            else g.arc(x, y, 2 * size * (1 - 0.5 * u), 0, TAU)
            g.fill()
          }
        }
        g.globalAlpha = 1
      })
    },
  }
}

/** life gained outside combat rises through the shield as light; life lost knocks chips off it */
export function lifeBeat(at: () => Spot | null, delta: number, seed: number, delay = 0): Beat {
  const f = Math.min(1, Math.abs(delta) / 10)
  return {
    name: delta > 0 ? 'life up' : 'life down',
    dur: 1.1,
    delay,
    draw(g, t) {
      const b = at()
      if (!b) return
      const u = pr(t, 0, 0.75)
      if (delta > 0) {
        glow(g, b.x, b.y, b.w * (1 + 0.5 * f), '#ffe9a8', 0.75 * Math.sin(Math.PI * u))
        embers(g, { ...b, h: Math.max(24, b.h) }, seed, 0, t * 1.4, Math.round(10 + 14 * f), ['#fff6d8', '#c9ec9a', '#e9c46a'])
      } else {
        glow(g, b.x, b.y, b.w * (1 + 0.6 * f), 'rgba(190,24,12,.95)', 0.8 * (1 - u))
        specks(g, b.x, b.y, seed, t, { n: Math.round(7 + 16 * f), r: 34 + 50 * f, z: 2.2, colors: ['#ff8d70', '#b3341f', '#5e150d'], life: 0.8, fall: 60 })
      }
    },
  }
}

/** a drain: the life one player loses crosses the table to the one who gains it */
export function drainBeat(from: () => Spot | null, to: () => Spot | null, amount: number): Beat {
  const n = Math.min(26, 10 + amount * 2)
  return {
    name: 'drain',
    dur: 1.1,
    draw(g, t) {
      const a = from()
      const b = to()
      if (!a || !b) return
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
      if (running.glow) {
        for (const [i, side] of [-30, 0, 30].entries())
          comet(g, (u) => [lerp(a.x, b.x, u) - ((b.y - a.y) / len) * Math.sin(Math.PI * u) * side, lerp(a.y, b.y, u) + ((b.x - a.x) / len) * Math.sin(Math.PI * u) * side], pr(t, i * 0.07, 0.8 + i * 0.07), 12, t < 0.5 ? '#e0452c' : '#ffd08a')
        return
      }
      for (let i = 0; i < n; i++) {
        const u = pr(t, i * 0.018, 0.6 + i * 0.018)
        if (u <= 0 || u >= 1) continue
        const e = u * u * (3 - 2 * u)
        const bend = Math.sin(Math.PI * e) * ((i % 5) - 2) * 14
        const x = a.x + (b.x - a.x) * e - ((b.y - a.y) / len) * bend
        const y = a.y + (b.y - a.y) * e + ((b.x - a.x) / len) * bend
        glow(g, x, y, 9, e < 0.6 ? '#e0452c' : '#ffd08a', 0.9)
      }
    },
  }
}

const SOIL: Record<string, string[]> = { W: ['#fff3c4', '#d9c27a'], U: ['#c6ecff', '#5a9fd6'], B: ['#a98abb', '#4b3a58'], R: ['#ffb27a', '#b9492e'], G: ['#cfe8a2', '#5f9a4a'] }

/** a land presses into the felt: dust along its foot and a breath of its own colour */
export function settleBeat(id: string, sym: string | null, delay: number): Beat {
  const colors = SOIL[sym ?? ''] ?? ['#d8cdb4', '#8b7f66']
  return {
    name: `land ${sym ?? 'C'}`,
    dur: 0.8,
    delay,
    draw(g, t) {
      const b = cardAt(id)
      if (!b) return
      const u = pr(t, 0, 0.7)
      g.save()
      g.translate(b.x, b.y + b.h * 0.1)
      g.scale(1, squash())
      glow(g, 0, 0, b.w * (0.7 + 0.6 * eOut(u)), colors[1], 0.5 * (1 - u))
      g.restore()
      for (const side of [-1, 1]) specks(g, b.x + side * b.w * 0.3, b.y + b.h * 0.48, hash(id) + side, t, { n: 7, r: 38, z: 1.8, colors, dir: side > 0 ? -0.25 : Math.PI + 0.25, spread: 1, fall: 8 })
    },
  }
}

/** equipment or an aura closes round what it is put on: a gold line runs both ways round the card and shuts */
export function claspBeat(host: string, delay: number): Beat {
  return {
    name: 'clasp',
    dur: 0.75,
    delay,
    draw(g, t) {
      const b = cardAt(host)
      if (!b) return
      const u = eOut(pr(t, 0, 0.34))
      const w = b.w + 6
      const h = b.h + 6
      const half = w + h
      g.save()
      g.translate(b.x, b.y)
      g.globalAlpha = 1 - pr(t, 0.4, 0.75)
      g.strokeStyle = '#ffd98a'
      g.lineWidth = 3
      g.shadowColor = '#e9a93a'
      g.shadowBlur = 10
      g.setLineDash([half * u, half * 2])
      for (const side of [-1, 1]) {
        g.beginPath()
        g.moveTo(0, -h / 2)
        g.lineTo((side * w) / 2, -h / 2)
        g.lineTo((side * w) / 2, h / 2)
        g.lineTo(0, h / 2)
        g.stroke()
      }
      g.restore()
      if (t > 0.3) specks(g, b.x, b.y + h / 2, hash(host), t - 0.3, { n: 8, r: 34, z: 1.8, colors: ['#fff0c4', '#ffb648'], life: 0.4 })
    },
  }
}

/** the engine's name for a counter in a player's words, for the float: "+2/+2" for two +1/+1 counters */
export function counterWords(name: string, delta: number): string {
  const sign = (n: number) => `${n > 0 ? '+' : '−'}${Math.abs(n)}`
  const m = /^([PM])(\d+)([PM])(\d+)$/i.exec(name) ?? /^([+-])(\d+)\/([+-])(\d+)$/.exec(name)
  if (!m) return name.toLowerCase() === 'loyalty' ? sign(delta) : `${sign(delta)} ${name.toLowerCase()}`
  const of = (s: string, n: string) => (/[P+]/i.test(s) ? 1 : -1) * Number(n) * delta
  const [p, t] = [of(m[1], m[2]), of(m[3], m[4])]
  // a zero takes the other half's sign: "+2/+0"
  const zero = (n: number, other: number) => (n ? sign(n) : `${other > 0 ? '+' : '−'}0`)
  return `${zero(p, t)}/${zero(t, p)}`
}
