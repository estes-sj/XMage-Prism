import { TAU, eIO, eIn, eOut, lerp, pr, seeded } from '../intro/kit'
import type { Beat } from './runner'
import { MOTES, cardBack, cardPicture, embers, glow, hash, pilePulse, ring, runeCircle } from './paint'
import { handAt, in3d, playerAt, squash, zoneAt, type Spot } from './where'

/** A permanent leaving for exile, a hand or the command zone, each with its own look, on the flat board or the 3D table. */

type Pt = { x: number; y: number }
const arc = (a: Pt, b: Pt, k: number, lift: number): Pt => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - Math.sin(Math.PI * k) * lift })

/** exiled: the picture breaks into cells that rise as gold motes and drift to the exile pile */
export function exileBeat(id: string, b: Spot, img: HTMLImageElement | null, owner: string): Beat {
  const cols = 7
  const rows = 10
  const rnd = seeded(hash(id))
  const cells = Array.from({ length: cols * rows }, (_, n) => ({ i: n % cols, j: Math.floor(n / cols), order: 0.65 * (Math.floor(n / cols) / rows) + 0.35 * rnd(), drift: rnd() - 0.5 }))
  const w = b.rot ? b.h : b.w
  const h = b.rot ? b.w : b.h
  const flat = !in3d() && img
  return {
    name: 'leave exile',
    dur: 2.3,
    draw(g, t) {
      const zone = zoneAt(owner, 'exile') ?? playerAt(owner)
      if (!flat) {
        // on the table the card sinks away by itself: its light rises off it as motes
        glow(g, b.x, b.y, Math.max(40, b.w), '#fff6d8', 0.8 * (1 - pr(t, 0, 0.4)))
        embers(g, b, hash(id), 0.05, t, 26, MOTES)
        pilePulse(g, zone, t, 1.4, 'Exiled')
        return
      }
      const L = b.x - w / 2
      const T = b.y - h / 2
      const cw = w / cols
      const ch = h / rows
      const iw = img.naturalWidth || 1
      const ih = img.naturalHeight || 1
      for (const c of cells) {
        const x = L + c.i * cw
        const y = T + c.j * ch
        const a = t - (0.05 + c.order * 0.85)
        if (a < 0) {
          if (img.complete) g.drawImage(img, (c.i / cols) * iw, (c.j / rows) * ih, iw / cols, ih / rows, x, y, cw + 0.5, ch + 0.5)
          continue
        }
        const k = a / 1.1
        if (k > 1) continue
        const rise = { x: x + cw / 2 + c.drift * 40 * k, y: y + ch / 2 - 90 * eOut(k) }
        const p = zone && k > 0.45 ? { x: lerp(rise.x, zone.x, eIn(pr(k, 0.45, 1))), y: lerp(rise.y, zone.y, eIn(pr(k, 0.45, 1))) } : rise
        if (k < 0.22 && img.complete) {
          g.globalAlpha = 1 - k / 0.22
          g.drawImage(img, (c.i / cols) * iw, (c.j / rows) * ih, iw / cols, ih / rows, p.x - cw / 2, p.y - ch / 2, cw, ch)
        }
        g.globalAlpha = Math.min(1, k * 4) * (1 - pr(k, 0.85, 1))
        g.fillStyle = 'rgba(255,230,166,.35)'
        g.beginPath()
        g.arc(p.x, p.y, 5, 0, TAU)
        g.fill()
        g.fillStyle = '#fff6da'
        g.beginPath()
        g.arc(p.x, p.y, 1.4, 0, TAU)
        g.fill()
        g.globalAlpha = 1
      }
      pilePulse(g, zone, t, 1.6, 'Exiled')
    },
  }
}

/**
 * back to a hand: the card lifts, flips to its back and flies to the hand (yours: to its place there, which shows when
 * it lands; another player's: to their hand count, which ticks up)
 */
export function bounceBeat(b: Spot, img: HTMLImageElement | null, owner: string, yours: boolean, landing: HTMLElement | null, k: number): Beat {
  const w = b.rot ? b.h : b.w
  const h = b.rot ? b.w : b.h
  // the card in your hand shows when the flying one gets there
  landing?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.97 }, { opacity: 1 }], { duration: 1150 * k })
  return {
    name: 'leave hand',
    dur: 1.9,
    draw(g, t) {
      const to = landing?.isConnected ? spotOf(landing) : yours && !in3d() ? handAt() : zoneAt(owner, 'hand') ?? playerAt(owner)
      const flip = eIO(pr(t, 0.2, 0.5))
      const fly = eIO(pr(t, 0.45, 1.1))
      const lifted = { x: b.x, y: b.y - 12 * eOut(pr(t, 0, 0.2)) }
      const p = to && fly > 0 ? arc(lifted, to, fly, 90) : lifted
      const shrink = to && landing ? lerp(1, Math.min(1, to.w / w), fly) : 1 - 0.55 * fly
      if (fly < 1) {
        g.save()
        g.translate(p.x, p.y)
        g.scale(Math.max(0.02, Math.abs(Math.cos(flip * Math.PI))) * shrink * (1 + 0.08 * eOut(pr(t, 0, 0.2))), shrink)
        // the face until it has turned half way, then the back
        if (flip < 0.5) cardPicture(g, { x: 0, y: 0, w, h }, img, 0, 1)
        else cardBack(g, { x: 0, y: 0, w, h })
        g.restore()
      }
      if (to && !landing) pilePulse(g, { ...to, w: Math.min(to.w, 40), h: Math.min(to.h, 40) }, t, 1.1, '+1')
    },
  }
}

const spotOf = (el: Element): Spot => {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }
}

/** to the command zone: a rune ring opens under the card and takes it, a spark carries it to its owner */
export function commandBeat(b: Spot, img: HTMLImageElement | null, owner: string): Beat {
  const flat = !in3d()
  return {
    name: 'leave command',
    dur: 2.2,
    draw(g, t) {
      const to = zoneAt(owner, 'command') ?? playerAt(owner)
      const r = Math.max(30, Math.max(b.w, b.h) * 0.55)
      runeCircle(g, b.x, b.y, r * eOut(pr(t, 0, 0.35)) * (1 - 0.8 * pr(t, 0.7, 0.9)), t * 2, pr(t, 0, 0.2) * (1 - pr(t, 0.75, 0.95)), flat ? 1 : squash())
      const sink = eIn(pr(t, 0.2, 0.75))
      if (flat && sink < 1) cardPicture(g, { ...b, w: b.w * (1 - 0.75 * sink), h: b.h * (1 - 0.75 * sink), y: b.y + sink * 10 }, img, 0, 1 - sink)
      if (!to) return
      const k = eIO(pr(t, 0.85, 1.35))
      if (k > 0 && k < 1) {
        glow(g, arc(b, to, k, 80).x, arc(b, to, k, 80).y, 26, '#ffd27a', 1)
        for (let i = 1; i < 8; i++) {
          const pp = arc(b, to, Math.max(0, k - i * 0.03), 80)
          glow(g, pp.x, pp.y, 14 - i, '#ffb347', 0.5 - i * 0.05)
        }
      }
      ring(g, to.x, to.y, Math.min(to.w, to.h) / 2 + 4 + 14 * eOut(pr(t, 1.35, 1.9)), 3, '#ffd27a', pr(t, 1.35, 1.4) * (1 - pr(t, 1.5, 1.95)))
    },
  }
}
