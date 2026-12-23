import { TAU, eIO, eIn, eOut, lerp, pr, seeded } from '../intro/kit'
import type { Beat } from './runner'
import { MOTES, cardBack, cardPicture, embers, glow, glowText, hash, pilePulse, ring, runeCircle } from './paint'
import { handAt, in3d, playerAt, squash, zoneAt, type Spot } from './where'
import type { Card } from '../../../protocol/messages'
import { imageCandidates } from '../../../images/resolver'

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
        else cardBack(g, { x: 0, y: 0, w, h }, 1, owner)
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

/** a card's picture, loading in the background: drawn once it has come (else a plain card face) */
export function pictureFor(card: Card): HTMLImageElement | null {
  const src = imageCandidates(card, 'normal')[0]
  if (!src) return null
  const img = new Image()
  img.referrerPolicy = 'no-referrer'
  img.src = src
  return img
}

/** a card flying along an arc and turning over on the way: its back at first (`backFirst`), its face at the end */
function flyTurn(g: CanvasRenderingContext2D, a: Spot, b: Spot, k: number, w: number, h: number, img: HTMLImageElement | null, backFirst: boolean, tilt: number, owner: string) {
  const p = arc(a, b, k, 70)
  const turn = pr(k, 0.3, 0.6)
  g.save()
  g.translate(p.x, p.y)
  g.rotate(tilt * Math.sin(Math.PI * k))
  g.scale(Math.max(0.02, Math.abs(Math.cos(turn * Math.PI))), 1)
  if (backFirst && turn < 0.5) cardBack(g, { x: 0, y: 0, w, h }, 1, owner)
  else cardPicture(g, { x: 0, y: 0, w, h }, img, 0, 1)
  g.restore()
}

/** milled: the cards riffle off the library into the graveyard, turning face up on the way */
export function millBeat(playerId: string, cards: Card[], surveil = false): Beat {
  const shown = cards.slice(0, 6).map((c) => ({ img: pictureFor(c) }))
  return {
    name: `mill ${cards.length}`,
    dur: 1.0 + shown.length * 0.14 + 0.8,
    draw(g, t) {
      const from = zoneAt(playerId, 'library')
      const to = zoneAt(playerId, 'graveyard')
      if (!from || !to) return
      const w = Math.min(from.w, 60)
      const h = w * 1.4 * (in3d() ? 0.7 : 1)
      shown.forEach((c, i) => {
        const u = eIO(pr(t, 0.1 + i * 0.14, 0.62 + i * 0.14))
        if (u > 0 && u < 1) flyTurn(g, from, to, u, w, h, c.img, true, (i - 1.5) * 0.1, playerId)
      })
      pilePulse(g, to, t, 0.55 + shown.length * 0.14, surveil ? `+${cards.length} to graveyard` : `+${cards.length} milled`)
    },
  }
}

/** discarded: the card leaves the hand (yours from its place there, another player's from their hand, turning face up) for the graveyard */
export function discardBeat(playerId: string, cards: Card[], from: { spot: Spot; img: HTMLImageElement | null }[]): Beat {
  const shown = (from.length ? from.map((f) => ({ ...f, back: false })) : cards.slice(0, 4).map((c) => ({ spot: null, img: pictureFor(c), back: true }))).slice(0, 4)
  return {
    name: `discard ${cards.length}`,
    dur: 1.0 + shown.length * 0.14 + 0.8,
    draw(g, t) {
      const to = zoneAt(playerId, 'graveyard')
      const hand = zoneAt(playerId, 'hand') ?? playerAt(playerId)
      if (!to) return
      shown.forEach((c, i) => {
        const a = c.spot ?? hand
        if (!a) return
        const u = eIO(pr(t, i * 0.14, 0.75 + i * 0.14))
        if (u <= 0 || u >= 1) return
        const w = lerp(c.spot ? c.spot.w : Math.min(to.w, 60), Math.min(to.w, 60), u)
        const h = c.spot ? lerp(c.spot.h, w * 1.4, u) : w * 1.4
        flyTurn(g, a, to, u, w, h, c.img, c.back, -0.3, playerId)
      })
      pilePulse(g, to, t, 0.6 + shown.length * 0.14, cards.length > 1 ? `${cards.length} discarded` : 'Discarded')
    },
  }
}

/** shuffled: the library splits in two and riffles back together */
export function shuffleBeat(playerId: string): Beat {
  return {
    name: 'shuffle',
    dur: 1.4,
    draw(g, t) {
      const L = zoneAt(playerId, 'library')
      if (!L) return
      const w = Math.min(L.w, 64) * 0.84
      const h = Math.min(L.h, 64 * 1.4) * 0.84
      const s = pr(t, 0, 1.0)
      if (s > 0 && s < 1) {
        const split = Math.sin(Math.PI * Math.min(1, s * 1.6)) * Math.max(18, w * 0.45)
        for (let i = 0; i < 10; i++) {
          const left = i % 2 === 0
          const drop = pr(s, 0.3 + i * 0.05, 0.42 + i * 0.05)
          g.save()
          g.translate(L.x + (left ? -split : split) * (1 - drop), L.y - 10 - i * 1.2 + drop * 10)
          g.rotate((left ? -1 : 1) * 0.12 * (1 - drop))
          cardBack(g, { x: 0, y: 0, w, h }, 1, playerId)
          g.restore()
        }
      }
      glowText(g, 'Shuffled', L.x, L.y - L.h / 2 - 16, 18, '#ffe4a3', pr(t, 0.7, 0.85) * (1 - pr(t, 1.1, 1.4)))
    },
  }
}

/** a permanent dies on the 3D table (which sinks its own card): embers rise off its owner's graveyard and the pile pulses */
export function graveBeat(id: string, playerId: string, delay: number): Beat {
  return {
    name: 'grave',
    dur: 1.6,
    delay,
    draw(g, t) {
      const G = zoneAt(playerId, 'graveyard')
      if (!G) return
      embers(g, G, hash(id), 0.1, t, 18)
      pilePulse(g, G, t, 0.25, '')
    },
  }
}

/** a short word over a pile, a card or a player, with a ring round it: a scry, a sacrifice, a search, a new emblem */
export function tagBeat(name: string, where: () => Spot | null, label: string, delay = 0): Beat {
  return {
    name,
    dur: 1.5,
    delay,
    draw(g, t) {
      pilePulse(g, where(), t, 0, label)
    },
  }
}
