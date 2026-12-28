import { eIO, eOut, lerp, pr } from '../intro/kit'
import type { Beat } from './runner'
import { cardBack, cardPicture, glow, glowText, pilePulse } from './paint'
import { cardAt, handCard, openedAt, pictureOf, spotOf, zoneAt, type Spot } from './where'

type Pt = { x: number; y: number }
const arc = (a: Pt, b: Pt, k: number, lift: number): Pt => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - Math.sin(Math.PI * k) * lift })

const STEP = 0.11
const FLY = 0.5

/** a card on its way, turning over at `turn` (0 to 1): from its back to `img` (`up`), or from `img` to its back */
function card(g: CanvasRenderingContext2D, p: Pt, w: number, h: number, turn: number, img: HTMLImageElement | null, up: boolean, tilt: number, owner: string) {
  g.save()
  g.translate(p.x, p.y)
  g.rotate(tilt)
  g.scale(Math.max(0.02, Math.abs(Math.cos(turn * Math.PI))), 1)
  if (turn < 0.5 === up) cardBack(g, { x: 0, y: 0, w, h }, 1, owner)
  else cardPicture(g, { x: 0, y: 0, w, h }, img, 0, 1)
  g.restore()
}


/**
 * Your opening hand dealt: one card after another flies off the library to its place in the hand (or in the window
 * that asks whether to keep it), turning face up as it lands, where the real card then shows. `after` seconds first (the old hand going back after a mulligan).
 */
export function dealBeat(playerId: string, ids: string[], after: number, k: number): Beat {
  const els = ids.slice(0, 10).map(handCard)
  // each card in the hand shows as its flying card gets there
  els.forEach((el, i) => el?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.98 }, { opacity: 1 }], { duration: (after + i * STEP + FLY) * 1000 * k }))
  return {
    name: `deal ${ids.length}`,
    dur: after + els.length * STEP + FLY + 0.1,
    draw(g, t) {
      const from = zoneAt(playerId, 'library')
      if (!from) return
      els.forEach((el, i) => {
        const u = (t - after - i * STEP) / FLY
        if (!el?.isConnected || u <= 0 || u >= 1) return
        const to = spotOf(el.getBoundingClientRect())
        const fly = eOut(u)
        const w = lerp(to.w * 0.6, to.w, fly)
        card(g, arc(from, to, fly, 60), w, w * (to.h / to.w), pr(u, 0.55, 0.95), pictureOf(el), true, (1 - fly) * -0.25, playerId)
      })
    },
  }
}

/** the hand you keep: its cards glide from the window that asked down to their places in the hand */
export function keepBeat(ids: string[], k: number): Beat {
  const cards = ids.flatMap((id) => {
    const at = openedAt.get(id)
    const el = handCard(id)
    return at && el ? [{ ...at, el }] : []
  })
  const GLIDE = 0.42
  cards.forEach(({ el }, i) => el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.98 }, { opacity: 1 }], { duration: (i * 0.03 + GLIDE) * 1000 * k }))
  return {
    name: `keep ${cards.length}`,
    dur: GLIDE + cards.length * 0.03 + 0.05,
    draw(g, t) {
      cards.forEach(({ spot, img, el }, i) => {
        const u = Math.max(0, (t - i * 0.03) / GLIDE)
        if (!el.isConnected || u >= 1) return
        const to = spotOf(el.getBoundingClientRect())
        const p = eIO(u)
        const w = lerp(spot.w, to.w, p)
        cardPicture(g, { x: lerp(spot.x, to.x, p), y: lerp(spot.y, to.y, p), w, h: w * (spot.h / spot.w) }, img, 0, 1)
      })
    },
  }
}

/** a mulligan: the hand you had flies back onto the library, turning face down */
export function mulliganBeat(playerId: string, cards: { spot: Spot; img: HTMLImageElement | null }[]): Beat {
  return {
    name: `mulligan ${cards.length}`,
    dur: 1.2,
    draw(g, t) {
      const to = zoneAt(playerId, 'library')
      if (!to) return
      cards.forEach((c, i) => {
        const u = eIO(pr(t, i * 0.05, 0.5 + i * 0.05))
        if (u <= 0 || u >= 1) return
        const w = lerp(c.spot.w, Math.min(to.w, c.spot.w) * 0.8, u)
        card(g, arc(c.spot, to, u, 70), w, w * (c.spot.h / c.spot.w), pr(u, 0, 0.4), c.img, false, u * 0.2, playerId)
      })
      pilePulse(g, to, t, 0.55, '') // the shuffle right after it says its own word here
    },
  }
}

/** your untap step: a band of light sweeps across your permanents, and each that untaps glows as it passes */
export function untapBeat(all: string[]): Beat {
  // a board of a hundred tokens untaps every turn: the light runs over the first few dozen
  const ids = all.slice(0, 24)
  return {
    name: `untap ${all.length}`,
    dur: 1.3,
    draw(g, t) {
      const spots = ids.map(cardAt).filter((s): s is Spot => !!s)
      if (!spots.length) return
      const left = Math.min(...spots.map((s) => s.x - s.w / 2)) - 80
      const right = Math.max(...spots.map((s) => s.x + s.w / 2)) + 80
      const top = Math.min(...spots.map((s) => s.y - s.h / 2)) - 16
      const bottom = Math.max(...spots.map((s) => s.y + s.h / 2)) + 16
      const k = pr(t, 0, 1.0)
      if (k > 0 && k < 1) {
        const X = lerp(left, right, eIO(k))
        const band = g.createLinearGradient(X - 90, 0, X + 30, 0)
        band.addColorStop(0, 'rgba(255,236,190,0)')
        band.addColorStop(0.75, 'rgba(255,236,190,.26)')
        band.addColorStop(1, 'rgba(255,236,190,0)')
        g.fillStyle = band
        g.fillRect(X - 90, top, 120, bottom - top)
        for (const s of spots) glow(g, s.x, s.y, Math.max(s.w, s.h) * 0.7, 'rgba(255,236,190,.9)', 0.5 * (1 - Math.min(1, Math.abs(X - 20 - s.x) / 70)))
      }
      glowText(g, 'Untap', left + 70, top - 4, 20, '#ffe4a3', pr(t, 0, 0.2) * (1 - pr(t, 0.9, 1.3)))
    },
  }
}
