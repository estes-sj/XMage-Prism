import { TAU, clamp, eOut, pr, seeded } from '../intro/kit'
import type { Card } from '../../../protocol/messages'
import type { Left, LeaveTo } from '../../../lib/fx/diff'
import type { Beat } from './runner'
import { MOTES, cardPicture, embers, glow, hash, pilePulse, ring, runeCircle } from './paint'
import { cardAt, cardEl, in3d, middle, pictureOf, squash, zoneAt, type Spot } from './where'

/** Beats that sweep the whole table: a board wipe, a swarm of tokens. */

// cards past this many burn without a fire line and embers of their own
const DETAILED = 36

export interface WipePlan {
  o: Spot
  sq: number
  far: number
  victims: { id: string; spot: Spot; img: HTMLImageElement | null; to: LeaveTo; hit: number }[]
}

// the most cards of a wipe drawn one by one; the rest go with the wave unseen
const MAX_DRAWN = 120

/** on the 3D table, how long each wiped card stays before it sinks, so it goes as the wave reaches it (ms) */
export const sinkAfter = new Map<string, number>()

/**
 * Where the cards a wipe takes are and when the wave reaches each, worked out while the page still shows them (they
 * are gone from the board once the update is drawn).
 */
export function planWipe(cards: Left[], speed: number): WipePlan {
  const o = middle()
  const sq = squash()
  const step = Math.max(1, cards.length / MAX_DRAWN)
  const flat = !in3d()
  const found: { id: string; spot: Spot; img: HTMLImageElement | null; to: LeaveTo }[] = []
  for (let i = 0; i < cards.length; i += step) {
    const c = cards[Math.floor(i)]
    const spot = cardAt(c.id)
    if (spot) found.push({ id: c.id, spot, img: flat ? pictureOf(cardEl(c.id)) : null, to: c.to })
  }
  const dist = (b: Spot) => Math.hypot(b.x - o.x, (b.y - o.y) / sq)
  const far = Math.max(1, ...found.map((v) => dist(v.spot)))
  // a card burns when the wave's ring reaches it (the ring grows as eOut over 0.55 to 1.6 s out to far + 160)
  const victims = found.map((v) => ({ ...v, hit: 0.55 + (1 - Math.cbrt(1 - dist(v.spot) / (far + 160))) * 1.05 }))
  if (!flat) for (const v of victims) sinkAfter.set(v.id, (v.hit * 1000) / speed)
  return { o, sq, far, victims }
}

/**
 * A board wipe: a rune circle opens in the middle of the table, a shock wave rolls out, and each card burns away from
 * the bottom as the wave reaches it (exiled ones dissolve into motes, bounced ones lift away). The graveyards take the
 * dead with a ring and a count.
 */
export function wipeBeat(cards: Left[], plan: WipePlan): Beat {
  const { o, sq, far, victims } = plan
  const every = Math.max(1, Math.ceil(victims.length / DETAILED))
  const flat = !in3d()
  // the dead of each player for their graveyard, counted from all the cards (tokens just cease to exist)
  const graves = new Map<string, number>()
  for (const c of cards) if (c.to === 'graveyard') graves.set(c.playerId, (graves.get(c.playerId) ?? 0) + 1)
  return {
    name: `wipe ${cards.length}`,
    dur: 3.6,
    draw(g, t, w, h) {
      const dark = 0.5 * eOut(pr(t, 0, 0.4)) * (1 - pr(t, 2.6, 3.5))
      const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.75)
      v.addColorStop(0, 'rgba(0,0,0,0)')
      v.addColorStop(1, `rgba(8,4,2,${dark})`)
      g.fillStyle = v
      g.fillRect(0, 0, w, h)
      runeCircle(g, o.x, o.y, 40 + 70 * eOut(pr(t, 0, 0.55)), t * 1.4, pr(t, 0, 0.3) * (1 - pr(t, 0.6, 0.95)), sq)
      glow(g, o.x, o.y, 30 + 140 * pr(t, 0.3, 0.6), 'rgba(255,244,214,.95)', pr(t, 0.3, 0.55) * (1 - pr(t, 0.6, 1.0)))
      const R = eOut(pr(t, 0.55, 1.6)) * (far + 160)
      const fade = 1 - pr(t, 1.2, 1.75)
      if (R > 0 && fade > 0) {
        g.save()
        g.translate(o.x, o.y)
        g.scale(1, sq)
        const fill = g.createRadialGradient(0, 0, R * 0.6, 0, 0, R)
        fill.addColorStop(0, 'rgba(255,230,170,0)')
        fill.addColorStop(1, `rgba(255,230,170,${0.16 * fade})`)
        g.fillStyle = fill
        g.beginPath()
        g.arc(0, 0, R, 0, TAU)
        g.fill()
        g.restore()
        ring(g, o.x, o.y, R, 10, 'rgba(255,246,222,1)', 0.85 * fade, sq)
        ring(g, o.x, o.y, R * 0.93, 3, '#ffb347', 0.6 * fade, sq)
      }
      victims.forEach((vic, i) => {
        const b = vic.spot
        const u = t - vic.hit
        const detailed = i % every === 0
        const burn = clamp((u - 0.05) / 0.8)
        if (vic.to === 'exile') {
          // fades to light and drifts up as gold motes
          if (flat) cardPicture(g, { ...b, y: b.y - 14 * eOut(burn) }, vic.img, 0, 1 - burn)
          if (u >= 0 && u < 0.3) glow(g, b.x, b.y, b.w, '#fff6d8', 0.8 * (1 - u / 0.3))
          if (detailed) embers(g, b, hash(vic.id), vic.hit, t, 16, MOTES)
          return
        }
        if (vic.to === 'hand') {
          if (flat) cardPicture(g, { ...b, y: b.y - 40 * eOut(burn) }, vic.img, 0, 1 - burn)
          return
        }
        if (flat) cardPicture(g, b, vic.img, burn, 1, u > 0 ? 0.55 * clamp(u * 2) : 0)
        if (u < 0) return
        if (u < 0.16) {
          if (flat) {
            g.globalAlpha = 1 - u / 0.16
            g.fillStyle = '#fff6e0'
            g.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h)
            g.globalAlpha = 1
          } else glow(g, b.x, b.y, Math.max(40, b.w), '#fff6e0', 1 - u / 0.16)
        }
        if (!detailed) return
        if (flat && burn > 0 && burn < 1) {
          // the fire line, burning up the card
          const y = b.y + b.h / 2 - burn * b.h
          g.lineCap = 'round'
          for (const [width, color] of [[7, 'rgba(255,122,26,.35)'], [2.6, '#ffd27a']] as const) {
            g.strokeStyle = color
            g.lineWidth = width
            g.beginPath()
            for (let k = 0; k <= 12; k++) {
              const x = b.x - b.w / 2 + (b.w * k) / 12
              const yy = y + Math.sin(k * 1.7 + u * 20) * 2.5
              if (k) g.lineTo(x, yy)
              else g.moveTo(x, yy)
            }
            g.stroke()
          }
        }
        embers(g, b, hash(vic.id), vic.hit + 0.05, t)
      })
      for (const [pid, n] of graves) pilePulse(g, zoneAt(pid, 'graveyard'), t, 2.25, `+${n}`)
    },
  }
}

/** tokens one after another: a glow swells under each, a pillar of light, and it rises out of the smoke */
export function conjureBeat(cards: { id: string; card: Card }[], k = 1): Beat {
  const shown = cards.slice(0, 24)
  const at = (k: number) => 0.1 + k * Math.min(0.25, 1.2 / shown.length)
  const flat = !in3d()
  // the real cards rise on the flat board; on the 3D table they glide in on their own
  if (flat)
    shown.forEach((c, i) => {
      cardEl(c.id)?.animate(
        [
          { opacity: 0, translate: '0 22px', filter: 'brightness(2.3)' },
          { opacity: 0, translate: '0 22px', filter: 'brightness(2.3)', offset: 0.3 },
          { opacity: 1, translate: '0 -4px', filter: 'brightness(1.8)', offset: 0.6 },
          { opacity: 1, translate: '0 0', filter: 'brightness(1)' },
        ],
        { duration: 1000 * k, delay: at(i) * 1000 * k, easing: 'ease-out', fill: 'backwards' },
      )
    })
  return {
    name: `tokens ${cards.length}`,
    dur: at(shown.length - 1) + 1.4,
    draw(g, t) {
      shown.forEach((c, k) => {
        const u = t - at(k)
        if (u < 0) return
        const b = cardAt(c.id)
        if (!b) return
        const cy = flat ? b.y + b.h * 0.36 : b.y
        // a warm glow swells where it appears, under the pillar of light
        const r = (flat ? b.w * 0.9 : Math.max(40, b.w)) * eOut(pr(u, 0, 0.35))
        glow(g, b.x, cy, r, 'rgba(255,226,160,.85)', 0.7 * pr(u, 0, 0.15) * (1 - pr(u, 0.7, 1.2)))
        const beam = pr(u, 0.15, 0.35) * (1 - pr(u, 0.5, 0.9))
        const bh = flat ? b.h * 1.3 : 90
        const bw = flat ? b.w * 0.64 : Math.max(30, b.w * 0.6)
        if (beam > 0) {
          const grd = g.createLinearGradient(0, cy - bh, 0, cy)
          grd.addColorStop(0, 'rgba(255,236,190,0)')
          grd.addColorStop(1, `rgba(255,236,190,${0.75 * beam})`)
          g.fillStyle = grd
          g.fillRect(b.x - bw / 2, cy - bh, bw, bh)
        }
        const rnd = seeded(hash(c.id))
        const k2 = pr(u, 0.3, 1.2)
        if (k2 <= 0 || k2 >= 1) return
        for (let i = 0; i < 7; i++) {
          const a = rnd() * TAU
          const d = (20 + rnd() * 30) * eOut(k2)
          glow(g, b.x + Math.cos(a) * d * 1.4, cy + Math.sin(a) * d * 0.5 - 20 * k2, 26 + 26 * k2, 'rgba(200,190,175,.55)', 0.6 * (1 - k2))
        }
      })
    },
  }
}
