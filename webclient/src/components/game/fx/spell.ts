import { MANA, TAU, clamp, eIO, eIn, eOut, lerp, pr, seeded } from '../intro/kit'
import type { Card } from '../../../protocol/messages'
import { elementOf, type Look } from '../../../lib/fx/diff'
import { strikeWith } from './elements'
import { running, type Beat } from './runner'
import { comet } from './pen'
import { MOTES, cardPicture, embers, glow, glowText, hash, pilePulse, ring, runeCircle } from './paint'
import { cardAt, middle, playerAt, squash, zoneAt, type Spot } from './where'

/**
 * A spell or ability leaving the stack: it lifts off the stack in its colour, does what it does (a look for each kind
 * of effect, the colour flare and beam for the rest), and its card falls to the graveyard. A countered spell shatters;
 * one that lost its targets fizzles away.
 */

type Pt = { x: number; y: number }

/** the spell's colours: the first of its colours, red for colourless damage, gold for the rest */
function palette(card: Card, look: Look): [string, string] {
  const c = card.colors?.[0] ?? card.source?.colors?.[0]
  if (c === 'W') return ['#fff1c4', '#ffe08a']
  if (c === 'U') return ['#3f86d4', '#9fd2ff']
  if (c === 'B') return ['#7a3cff', '#c9a0ff']
  if (c === 'R') return ['#ff5a2a', '#ffb066']
  if (c === 'G') return ['#3f9a5a', '#9fe0a0']
  return look === 'damage' ? ['#ff5a2a', '#ffb066'] : ['#d8a63f', '#ffe4a3']
}

const scaled = (b: Spot, k: number): Spot => ({ ...b, w: b.w * k, h: b.h * k })

/** a jagged bolt from a to b, drawn up to `head` (0 to 1) of the way */
function lightning(g: CanvasRenderingContext2D, a: Pt, b: Pt, head: number, alpha: number, seed: number, colors: [string, string]) {
  if (alpha <= 0 || head <= 0) return
  const rnd = seeded(seed)
  const n = 16
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  const pts: Pt[] = []
  for (let i = 0; i <= n; i++) {
    const k = i / n
    const off = i === 0 || i === n ? 0 : (rnd() - 0.5) * Math.min(60, len * 0.08)
    pts.push({ x: a.x + dx * k - (dy / len) * off, y: a.y + dy * k + (dx / len) * off })
  }
  const upto = Math.max(1, Math.ceil(head * n))
  g.lineJoin = 'round'
  for (const [lw, col, al] of [[12, colors[0], 0.25], [5, colors[1], 0.8], [1.8, '#fffaf0', 1]] as const) {
    g.globalAlpha = alpha * al
    g.strokeStyle = col
    g.lineWidth = lw
    g.beginPath()
    pts.slice(0, upto + 1).forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)))
    g.stroke()
  }
  g.globalAlpha = 1
}

/** a straight beam of light from a to b */
function beam(g: CanvasRenderingContext2D, a: Pt, b: Pt, head: number, alpha: number, colors: [string, string]) {
  if (alpha <= 0 || head <= 0) return
  const x = lerp(a.x, b.x, head)
  const y = lerp(a.y, b.y, head)
  g.lineCap = 'round'
  for (const [lw, col, al] of [[14, colors[0], 0.22], [5, colors[1], 0.75], [1.6, '#fffaf0', 1]] as const) {
    g.globalAlpha = alpha * al
    g.strokeStyle = col
    g.lineWidth = lw
    g.beginPath()
    g.moveTo(a.x, a.y)
    g.lineTo(x, y)
    g.stroke()
  }
  g.globalAlpha = 1
}

/** short spikes flying out of a point */
function spikes(g: CanvasRenderingContext2D, p: Pt, k: number, color: string, seed: number) {
  if (k <= 0 || k >= 1) return
  const rnd = seeded(seed)
  g.strokeStyle = color
  g.lineWidth = 2
  g.globalAlpha = 1 - k
  for (let i = 0; i < 14; i++) {
    const a = rnd() * TAU
    const r0 = 20 + 60 * eOut(k)
    g.beginPath()
    g.moveTo(p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0)
    g.lineTo(p.x + Math.cos(a) * (r0 + 14), p.y + Math.sin(a) * (r0 + 14))
    g.stroke()
  }
  g.globalAlpha = 1
}

/** a hit landing: a flash, a ring and spikes */
function impact(g: CanvasRenderingContext2D, p: Pt, k: number, colors: [string, string], seed: number, sq = 1) {
  if (k <= 0 || k >= 1) return
  glow(g, p.x, p.y, 20 + 90 * k, '#ffdfb0', 1 - k)
  ring(g, p.x, p.y, 12 + 70 * eOut(k), 4, colors[0], 1 - k, sq)
  spikes(g, p, k, colors[1], seed)
}

/** two dark strokes crossing on a target, with a shadow bursting out */
function slash(g: CanvasRenderingContext2D, p: Spot, k: number) {
  if (k <= 0 || k >= 1.4) return
  const r = Math.max(30, Math.min(p.w, p.h) * 0.6)
  glow(g, p.x, p.y, r * 1.8 * eOut(clamp(k)), 'rgba(40,10,60,.9)', 0.8 * (1 - clamp((k - 0.4) / 0.8)))
  g.lineCap = 'round'
  for (let i = 0; i < 2; i++) {
    const head = eOut(clamp(k * 3 - i * 0.6))
    if (head <= 0) continue
    const s = i ? -1 : 1
    const a = { x: p.x - r * s, y: p.y - r }
    const b = { x: p.x + r * s, y: p.y + r }
    g.globalAlpha = 1 - clamp((k - 0.6) / 0.6)
    g.strokeStyle = '#1a0726'
    g.lineWidth = 9
    g.beginPath()
    g.moveTo(a.x, a.y)
    g.lineTo(lerp(a.x, b.x, head), lerp(a.y, b.y, head))
    g.stroke()
    g.strokeStyle = '#c9a0ff'
    g.lineWidth = 2
    g.stroke()
  }
  g.globalAlpha = 1
}

/** a blue spiral closing on a target, as it is pulled back to a hand */
function swirl(g: CanvasRenderingContext2D, p: Spot, k: number, colors: [string, string]) {
  if (k <= 0 || k >= 1) return
  const r = Math.max(28, Math.max(p.w, p.h) * 0.6) * (1 - 0.6 * eIn(k))
  g.lineCap = 'round'
  for (let i = 0; i < 3; i++) {
    const a0 = k * 9 + (i * TAU) / 3
    g.globalAlpha = Math.sin(Math.PI * k)
    g.strokeStyle = i ? colors[1] : colors[0]
    g.lineWidth = 3
    g.beginPath()
    g.arc(p.x, p.y, r * (1 - i * 0.18), a0, a0 + 2.2)
    g.stroke()
  }
  g.globalAlpha = 1
}

/** green chevrons rising off a target */
function chevrons(g: CanvasRenderingContext2D, p: Spot, k: number, colors: [string, string]) {
  if (k <= 0 || k >= 1) return
  glow(g, p.x, p.y, Math.max(40, p.w), colors[0], 0.5 * Math.sin(Math.PI * k))
  g.lineCap = 'round'
  g.lineJoin = 'round'
  for (let i = 0; i < 3; i++) {
    const u = clamp(k * 1.6 - i * 0.25)
    if (u <= 0 || u >= 1) continue
    const y = p.y + p.h * 0.3 - u * (p.h * 0.8 + 30)
    const w = Math.max(14, p.w * 0.3)
    g.globalAlpha = Math.sin(Math.PI * u)
    g.strokeStyle = colors[1]
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(p.x - w, y + w * 0.6)
    g.lineTo(p.x, y)
    g.lineTo(p.x + w, y + w * 0.6)
    g.stroke()
  }
  g.globalAlpha = 1
}

/** motes flowing from one place to another, as life or cards are gained */
function stream(g: CanvasRenderingContext2D, a: Pt, b: Pt, k: number, color: string, seed: number, count = 14) {
  const rnd = seeded(seed)
  if (running.glow) {
    // High detail: three ribbons of light instead of motes
    for (const [i, side] of [-46, 0, 46].entries()) comet(g, (u) => [lerp(a.x, b.x, eIO(u)) + Math.sin(Math.PI * u) * side, lerp(a.y, b.y, eIO(u)) - Math.sin(Math.PI * u) * (60 + i * 12)], clamp((k - i * 0.08) / 0.8), 11, color)
    return
  }
  for (let i = 0; i < count; i++) {
    const delay = rnd() * 0.4
    const u = eIO(clamp((k - delay) / 0.6))
    if (u <= 0 || u >= 1) continue
    const lift = 40 + rnd() * 60
    const side = (rnd() - 0.5) * 80
    const x = lerp(a.x, b.x, u) + Math.sin(Math.PI * u) * side
    const y = lerp(a.y, b.y, u) - Math.sin(Math.PI * u) * lift
    glow(g, x, y, 9, color, 1 - u * 0.4)
  }
}

/** a card back on the canvas */
function back(g: CanvasRenderingContext2D, p: Pt, w: number, alpha: number, turn = 0) {
  if (alpha <= 0) return
  const h = w * 1.4
  g.save()
  g.globalAlpha = alpha
  g.translate(p.x, p.y)
  g.rotate(turn)
  g.fillStyle = '#3a2716'
  g.fillRect(-w / 2, -h / 2, w, h)
  g.strokeStyle = '#d8a63f'
  g.lineWidth = 1.5
  g.strokeRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4)
  g.restore()
}

/** a point along a curve from a to b that rises by `lift` px in the middle */
const arc = (a: Pt, b: Pt, k: number, lift: number): Pt => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - Math.sin(Math.PI * k) * lift })

export interface SpellPlan {
  id: string
  card: Card
  look: Look
  mass: boolean
  /** where its picture was on the stack, and the picture */
  from: Spot | null
  img: HTMLImageElement | null
  /** targets: where they were when it resolved, looked up again while they are still there */
  targets: Record<string, Spot>
  /** who cast it, for a draw, a tutor or life with no target */
  caster: string | null
  /** where its card goes */
  to: 'graveyard' | 'exile' | 'other'
  owner: string | null
}

/** the card on the stack lifting in its colour (0 to 0.6 s), then falling to its pile (0.95 to 1.55 s) */
function lifeOfCard(g: CanvasRenderingContext2D, t: number, s: Spot, img: HTMLImageElement | null, colors: [string, string], pile: Spot | null, gone: boolean) {
  const lift = eOut(pr(t, 0, 0.35))
  const fall = eIn(pr(t, 0.95, 1.55))
  glow(g, s.x, s.y - 14, Math.max(80, s.w * 1.4), colors[0], 0.55 * pr(t, 0.1, 0.4) * (1 - pr(t, 0.8, 1.1)))
  runeCircle(g, s.x, s.y - 14, Math.max(24, s.w * 0.4) + Math.max(30, s.w * 0.5) * eOut(pr(t, 0.25, 0.6)), -t * 2, pr(t, 0.25, 0.4) * (1 - pr(t, 0.85, 1.1)))
  const top = { x: s.x, y: s.y - 14 * lift }
  const at = fall > 0 && pile ? arc(top, pile, fall, 70) : top
  const alpha = gone ? 1 - pr(t, 0.9, 1.4) : 1 - 0.6 * fall
  if (t < 1.6) cardPicture(g, { ...scaled(s, (1 + 0.16 * lift) * (1 - 0.62 * fall)), ...at, rot: false }, img, 0, alpha, 0.6 * fall)
  if (pile && !gone) pilePulse(g, pile, t, 1.55, '+1')
}

export function resolveBeat(p: SpellPlan): Beat {
  const colors = palette(p.card, p.look)
  const element = elementOf(p.card)
  const seed = hash(p.id)
  const ids = Object.keys(p.targets)
  const live = (id: string): Spot => cardAt(id) ?? playerAt(id) ?? p.targets[id]
  const s0 = p.from
  return {
    name: `resolve ${p.look}${p.look === 'damage' ? ` ${element}` : ''}`,
    dur: 2.3,
    draw(g, t) {
      const s = s0 ?? { ...middle(), w: 70, h: 98 }
      const pile = p.to === 'other' || !p.owner ? null : zoneAt(p.owner, p.to)
      const src = { x: s.x, y: s.y - 14 }
      const sq = squash()
      const tg = ids.map(live)
      const caster = p.caster
      const here = (zone: 'library' | 'hand') => (caster ? zoneAt(caster, zone) ?? playerAt(caster) : null)
      switch (p.look) {
        case 'damage':
          tg.forEach((b, i) => {
            const d = i * 0.08
            if (element !== 'bolt') return strikeWith(g, element, t - d, src, b, seed + i, !cardAt(ids[i]))
            lightning(g, src, b, eOut(pr(t, 0.55 + d, 0.76 + d)), 1 - pr(t, 0.88 + d, 1.08 + d), Math.floor(t * 28) + 3 + i, colors)
            impact(g, b, pr(t, 0.74 + d, 1.2 + d), colors, seed + i)
          })
          break
        case 'destroy':
          tg.forEach((b, i) => slash(g, b, pr(t, 0.55 + i * 0.08, 1.15 + i * 0.08) * 1.4))
          break
        case 'exile':
          tg.forEach((b, i) => {
            const k = pr(t, 0.55 + i * 0.08, 0.95 + i * 0.08)
            if (k > 0 && k < 1) {
              const grd = g.createLinearGradient(0, b.y - 240, 0, b.y)
              grd.addColorStop(0, 'rgba(255,248,225,0)')
              grd.addColorStop(1, `rgba(255,248,225,${0.85 * Math.sin(Math.PI * k)})`)
              g.fillStyle = grd
              const w = Math.max(30, b.w * 0.8)
              g.fillRect(b.x - w / 2, b.y - 240, w, 240)
            }
            embers(g, b, seed + i, 0.75 + i * 0.08, t, 18, MOTES)
          })
          break
        case 'bounce':
          tg.forEach((b, i) => swirl(g, b, pr(t, 0.55 + i * 0.08, 1.2 + i * 0.08), colors))
          break
        case 'pump':
          tg.forEach((b, i) => chevrons(g, b, pr(t, 0.55 + i * 0.08, 1.3 + i * 0.08), ['#3f9a5a', '#b6f0a8']))
          break
        case 'gain': {
          const to = tg[0] ?? (caster ? playerAt(caster) : null)
          if (to) {
            stream(g, src, to, pr(t, 0.5, 1.3), '#fff1c4', seed)
            ring(g, to.x, to.y, 16 + 40 * eOut(pr(t, 1.0, 1.4)), 3, '#ffe08a', 1 - pr(t, 1.0, 1.4))
          }
          break
        }
        case 'draw': {
          const lib = here('library')
          const hand = here('hand')
          if (lib) {
            ring(g, lib.x, lib.y, 14 + 30 * eOut(pr(t, 0.5, 0.9)), 3, colors[1], 1 - pr(t, 0.5, 0.9), sq)
            if (hand)
              for (let i = 0; i < 3; i++) {
                const k = eIO(pr(t, 0.6 + i * 0.1, 1.1 + i * 0.1))
                if (k > 0 && k < 1) back(g, arc(lib, hand, k, 60), 22, Math.sin(Math.PI * k), (k - 0.5) * 0.6)
              }
          }
          break
        }
        case 'tutor': {
          const lib = here('library')
          if (lib) {
            runeCircle(g, lib.x, lib.y, 22 + 26 * eOut(pr(t, 0.5, 0.8)), t * 3, pr(t, 0.5, 0.65) * (1 - pr(t, 1.1, 1.4)), sq)
            const k = eOut(pr(t, 0.75, 1.25))
            back(g, { x: lib.x, y: lib.y - 50 * k }, 24, Math.sin(Math.PI * pr(t, 0.75, 1.4)))
            glow(g, lib.x, lib.y - 50 * k, 30, colors[1], 0.6 * Math.sin(Math.PI * pr(t, 0.75, 1.4)))
          }
          break
        }
        case 'counter':
          // the countered spell draws the bolt that strikes it
          break
        case 'flare':
          tg.forEach((b, i) => {
            const d = i * 0.08
            beam(g, src, b, eOut(pr(t, 0.55 + d, 0.75 + d)), 1 - pr(t, 0.9 + d, 1.1 + d), colors)
            impact(g, b, pr(t, 0.74 + d, 1.15 + d), colors, seed + i, 1)
          })
          break
      }
      // everything at once: a ring in its colour rolls out from the middle of the table
      if (p.mass && !tg.length) {
        const m = middle()
        const k = pr(t, 0.55, 1.3)
        ring(g, m.x, m.y, 30 + Math.max(m.w, m.h) * 0.45 * eOut(k), 6, colors[1], 0.8 * (1 - k), sq)
      }
      if (!tg.length && !p.mass && p.look === 'flare') glow(g, src.x, src.y, 60 + 80 * pr(t, 0.5, 0.8), colors[1], 0.8 * Math.sin(Math.PI * pr(t, 0.5, 1.1)))
      lifeOfCard(g, t, s, p.img, colors, pile, p.to === 'other')
    },
  }
}

/** a countered spell: a blue strike from the counterspell, cracks spread, the card shatters and its dust falls to the graveyard */
export function shatterBeat(id: string, from: Spot, img: HTMLImageElement | null, by: Spot | null, owner: string | null): Beat {
  const s = from
  const P = { x: s.x + s.w * 0.12, y: s.y - s.h * 0.08 }
  const origin = by ?? { x: s.x - 160, y: s.y - 120 }
  // the cracks and shards, the same every frame
  const rnd = seeded(hash(id))
  const cracks: Pt[][] = []
  for (let i = 0; i < 8; i++) {
    let a = (i / 8) * TAU + rnd() * 0.5
    let x = P.x
    let y = P.y
    const pts = [{ x, y }]
    for (let k = 0; k < 4; k++) {
      a += (rnd() - 0.5) * 0.9
      const step = (Math.max(s.w, s.h) / 6) * (0.7 + rnd() * 0.6)
      x = clamp(x + Math.cos(a) * step, s.x - s.w / 2, s.x + s.w / 2)
      y = clamp(y + Math.sin(a) * step, s.y - s.h / 2, s.y + s.h / 2)
      pts.push({ x, y })
    }
    cracks.push(pts)
  }
  const L = s.x - s.w / 2
  const T = s.y - s.h / 2
  const rim: Pt[] = []
  const per = [5, 7, 5, 7]
  const sides = [(k: number) => ({ x: L + s.w * k, y: T }), (k: number) => ({ x: L + s.w, y: T + s.h * k }), (k: number) => ({ x: L + s.w * (1 - k), y: T + s.h }), (k: number) => ({ x: L, y: T + s.h * (1 - k) })]
  sides.forEach((f, si) => {
    for (let i = 0; i < per[si]; i++) rim.push(f((i + (i ? rnd() * 0.6 - 0.3 : 0)) / per[si]))
  })
  const shards = rim.map((p1, i) => {
    const p2 = rim[(i + 1) % rim.length]
    const cx = (P.x + p1.x + p2.x) / 3
    const cy = (P.y + p1.y + p2.y) / 3
    const d = Math.hypot(cx - P.x, cy - P.y) || 1
    return { p1, p2, cx, cy, dx: (cx - P.x) / d, dy: (cy - P.y) / d, speed: 140 + rnd() * 200, spin: (rnd() - 0.5) * 7 }
  })
  return {
    name: 'shatter',
    dur: 2.1,
    draw(g, t) {
      const grave = owner ? zoneAt(owner, 'graveyard') : null
      // the card itself until it breaks
      if (t < 0.56) cardPicture(g, { ...s, rot: false }, img)
      const head = eOut(pr(t, 0, 0.3))
      if (t < 0.5) beam(g, origin, P, head, 1 - pr(t, 0.3, 0.5), [MANA.U, '#8fd0ff'])
      ring(g, P.x, P.y, 10 + 50 * eOut(pr(t, 0.28, 0.6)), 3, '#8fd0ff', 1 - pr(t, 0.3, 0.7))
      const grow = pr(t, 0.3, 0.55)
      if (t < 0.56 && grow > 0) {
        g.strokeStyle = 'rgba(235,248,255,.95)'
        g.lineWidth = 1.6
        for (const pts of cracks) {
          g.beginPath()
          const upto = grow * (pts.length - 1)
          pts.forEach((p, i) => {
            if (i > upto + 1) return
            const k = clamp(upto - (i - 1))
            const prev = pts[Math.max(0, i - 1)]
            const x = i ? lerp(prev.x, p.x, k) : p.x
            const y = i ? lerp(prev.y, p.y, k) : p.y
            if (i) g.lineTo(x, y)
            else g.moveTo(x, y)
          })
          g.stroke()
        }
      }
      const a = t - 0.56
      if (a < 0) return
      const fade = 1 - pr(t, 1.0, 1.6)
      for (const sh of shards) {
        g.save()
        g.globalAlpha = fade
        g.translate(sh.cx + sh.dx * sh.speed * a, sh.cy + sh.dy * sh.speed * a + 350 * a * a)
        g.rotate(sh.spin * a)
        g.translate(-sh.cx, -sh.cy)
        g.beginPath()
        g.moveTo(P.x, P.y)
        g.lineTo(sh.p1.x, sh.p1.y)
        g.lineTo(sh.p2.x, sh.p2.y)
        g.closePath()
        g.save()
        g.clip()
        if (img?.complete && img.naturalWidth) g.drawImage(img, L, T, s.w, s.h)
        else {
          g.fillStyle = '#7a2a1a'
          g.fillRect(L, T, s.w, s.h)
        }
        g.fillStyle = `rgba(160,210,255,${0.25 * (1 - pr(t, 0.56, 0.9))})`
        g.fillRect(L, T, s.w, s.h)
        g.restore()
        g.strokeStyle = 'rgba(230,246,255,.8)'
        g.lineWidth = 1
        g.stroke()
        g.restore()
      }
      if (grave) {
        for (let i = 0; i < 10; i++) {
          const k = eIO(pr(t, 1.0 + i * 0.03, 1.55 + i * 0.03))
          if (k <= 0 || k >= 1) continue
          const p = arc(s, grave, k, 50 + i * 6)
          glow(g, p.x, p.y, 8, '#cfe9ff', 1 - k * 0.5)
        }
        pilePulse(g, grave, t, 1.6, '+1')
      }
    },
  }
}

/** a spell whose targets are gone: it greys, softens into smoke that drifts up, and settles in the graveyard */
export function fizzleBeat(id: string, from: Spot, img: HTMLImageElement | null, owner: string | null): Beat {
  const s = from
  const seed = hash(id)
  return {
    name: 'fizzle',
    dur: 1.9,
    draw(g, t) {
      const grave = owner ? zoneAt(owner, 'graveyard') : null
      const grey = pr(t, 0, 0.4)
      const melt = pr(t, 0.35, 1.1)
      cardPicture(g, { ...s, y: s.y - 10 * eOut(melt), rot: false }, img, 0, 1 - melt, 0.5 * grey)
      const rnd = seeded(seed)
      for (let i = 0; i < 9; i++) {
        const x0 = (rnd() - 0.5) * s.w
        const y0 = (rnd() - 0.5) * s.h
        const k = pr(t, 0.3 + rnd() * 0.3, 1.3 + rnd() * 0.3)
        if (k <= 0 || k >= 1) continue
        glow(g, s.x + x0 + Math.sin(k * 4 + i) * 8, s.y + y0 - 50 * k, 16 + 22 * k, 'rgba(190,185,175,.6)', 0.55 * Math.sin(Math.PI * k))
      }
      glowText(g, 'Fizzled', s.x, s.y + s.h / 2 + 14, 18, '#d8d0c0', Math.sin(Math.PI * pr(t, 0.3, 1.4)))
      if (grave) {
        for (let i = 0; i < 6; i++) {
          const k = eIO(pr(t, 1.0 + i * 0.04, 1.5 + i * 0.04))
          if (k > 0 && k < 1) glow(g, lerp(s.x, grave.x, k), lerp(s.y, grave.y, k) - Math.sin(Math.PI * k) * 40, 7, '#d8d0c0', 0.8 * (1 - k))
        }
        pilePulse(g, grave, t, 1.45, '+1')
      }
    },
  }
}
