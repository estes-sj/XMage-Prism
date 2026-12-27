import { TAU, eBack, eIn, eIO, eOut, lerp, pr, seeded } from '../intro/kit'
import type { Beat } from './runner'
import { glow, glowText, hash, ring } from './paint'
import { besidePlayer, cardAt, playerAt, seatAt, spotOf } from './where'

/** 1st, 2nd, 3rd, 4th… */
export const nth = (n: number) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`

/**
 * A player is out while the game goes on: their medallion flashes red and cracks, and a card over their seat says where
 * they placed and on which turn. The seat greying and the name struck in the turn strip follow from the state.
 */
export function outBeat(playerId: string, name: string, place: number, of: number, turn: number): Beat {
  const rnd0 = hash(playerId)
  return {
    name: `out ${nth(place)}`,
    dur: 3.4,
    draw(g, t) {
      const a = playerAt(playerId)
      if (a) {
        glow(g, a.x, a.y, Math.max(a.w, a.h) * 0.9 + 20, 'rgba(255,60,40,.9)', pr(t, 0, 0.12) * (1 - pr(t, 0.2, 0.8)))
        // the cracks run out from the middle, inside the medallion (the life plate on the table)
        const grow = pr(t, 0.08, 0.5)
        const fade = 1 - pr(t, 2.4, 3.2)
        if (grow > 0 && fade > 0) {
          const rnd = seeded(rnd0)
          const size = Math.min(a.w, a.h)
          g.save()
          g.beginPath()
          g.ellipse(a.x, a.y, a.w / 2 + 1, a.h / 2 + 1, 0, 0, TAU)
          g.clip()
          g.globalAlpha = fade
          g.strokeStyle = 'rgba(255,240,220,.9)'
          g.lineWidth = 1.3
          for (let i = 0; i < 7; i++) {
            let ang = rnd() * TAU
            let x = a.x
            let y = a.y
            g.beginPath()
            g.moveTo(x, y)
            for (let k = 0; k < 5 * grow; k++) {
              ang += (rnd() - 0.5) * 1.1
              x += Math.cos(ang) * size * 0.16
              y += Math.sin(ang) * size * 0.16
              g.lineTo(x, y)
            }
            g.stroke()
          }
          g.restore()
        }
      }
      // where they placed, over their seat
      const s = seatAt(playerId) ?? a
      if (!s) return
      const k = pr(t, 0.6, 1.0) * (1 - pr(t, 2.8, 3.4))
      if (k <= 0) return
      const pop = 0.9 + 0.1 * eBack(pr(t, 0.6, 1.1))
      g.save()
      g.translate(s.x, s.y)
      g.scale(pop, pop)
      g.globalAlpha = eOut(k)
      g.fillStyle = 'rgba(14,10,8,.82)'
      g.strokeStyle = 'rgba(255,138,106,.55)'
      g.lineWidth = 1.5
      g.beginPath()
      g.roundRect(-150, -38, 300, 76, 10)
      g.fill()
      g.stroke()
      g.restore()
      glowText(g, `${name} is out`, s.x, s.y - 17 * pop, 24 * pop, '#ffb49a', eOut(k))
      glowText(g, `${nth(place)} of ${of} · turn ${turn}`, s.x, s.y + 20 * pop, 15 * pop, '#e8d6c0', eOut(k))
    },
  }
}

type Pt = { x: number; y: number }
const arc = (a: Pt, b: Pt, k: number, lift: number): Pt => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - Math.sin(Math.PI * k) * lift })

/** a crown: gold for the monarch, steel for the initiative */
function crown(g: CanvasRenderingContext2D, x: number, y: number, s: number, alpha: number, steel: boolean) {
  if (alpha <= 0) return
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  g.globalAlpha = alpha
  const grd = g.createLinearGradient(0, -14, 0, 12)
  ;(steel ? ['#ffffff', '#b9c8da', '#56677c'] : ['#fff4cf', '#e2b764', '#9a6a1c']).forEach((c, i) => grd.addColorStop(i / 2, c))
  g.fillStyle = grd
  g.strokeStyle = 'rgba(30,20,6,.9)'
  g.lineWidth = 1.4
  g.beginPath()
  g.moveTo(-18, 10)
  g.lineTo(-20, -8)
  g.lineTo(-9, 1)
  g.lineTo(0, -14)
  g.lineTo(9, 1)
  g.lineTo(20, -8)
  g.lineTo(18, 10)
  g.closePath()
  g.fill()
  g.stroke()
  g.fillStyle = steel ? '#4f97e8' : '#c0392b'
  g.beginPath()
  g.arc(0, 4, 2.6, 0, TAU)
  g.fill()
  g.restore()
}

/**
 * The monarch's crown (or the initiative) changes hands: it lifts off its holder, flies over the table and settles on
 * the new one, with a ring where it lands. Without a holder before, it comes down from above.
 */
export function crownBeat(what: 'monarch' | 'initiative', from: string | null, to: string, label: string): Beat {
  const steel = what === 'initiative'
  const color = steel ? '#cfe0f5' : '#ffd27a'
  return {
    name: `crown ${what}`,
    dur: 2.4,
    draw(g, t) {
      const b = playerAt(to)
      if (!b) return
      const top = (s: { x: number; y: number; h: number }) => ({ x: s.x, y: s.y - s.h / 2 - 16 })
      const end = top(b)
      const a = from ? playerAt(from) : null
      const start = a ? top(a) : { x: end.x, y: end.y - 160 }
      const fly = eIO(pr(t, 0.3, 1.2))
      const drop = eBack(pr(t, 1.2, 1.5))
      let p = start
      if (fly > 0) p = arc(start, end, fly, a ? 160 : 0)
      if (fly >= 1) p = { x: end.x, y: end.y - 10 + 10 * drop }
      for (let i = 1; i < 14 && fly > 0 && fly < 1; i++) {
        const pp = arc(start, end, Math.max(0, fly - i * 0.025), a ? 160 : 0)
        glow(g, pp.x, pp.y, 12 - i * 0.6, color, 0.55 - i * 0.035)
      }
      glow(g, p.x, p.y, 34, color, 0.5 * pr(t, 0, 0.3) * (1 - pr(t, 1.6, 2.4)))
      crown(g, p.x, p.y, 1.2 + 0.5 * Math.sin(Math.PI * fly), eOut(pr(t, 0, 0.3)) * (1 - pr(t, 1.7, 2.4)), steel)
      if (a) ring(g, a.x, a.y, Math.min(a.w, a.h) / 2 + 6, 3, color, 0.8 * pr(t, 0, 0.2) * (1 - pr(t, 0.3, 0.8)))
      const land = pr(t, 1.4, 2.0)
      ring(g, b.x, b.y, Math.min(b.w, b.h) / 2 + 4 + 18 * eOut(land), 3, color, land > 0 ? 1 - land : 0)
      const at = besidePlayer(to, 110)
      if (at) glowText(g, label, at.x, at.y, 20, steel ? '#e2ecfa' : '#ffe4a3', pr(t, 1.4, 1.6) * (1 - pr(t, 2.0, 2.4)))
    },
  }
}

/**
 * Day turns to night (or back): a band of light sweeps across the screen, stars come out behind it at night, and the
 * sun sets as the moon rises by the day and night tag (the other way round at day). The faint night tint stays, from
 * the state.
 */
export function dayNightBeat(to: 'day' | 'night'): Beat {
  const night = to === 'night'
  return {
    name: `daynight ${to}`,
    dur: 2.6,
    draw(g, t, w, h) {
      const X = night ? lerp(-0.25 * w, 1.25 * w, eIO(pr(t, 0, 1.6))) : lerp(1.25 * w, -0.25 * w, eIO(pr(t, 0, 1.6)))
      const band = g.createLinearGradient(X - 120, 0, X + 120, 0)
      const lit = night ? 'rgba(170,190,255,.22)' : 'rgba(255,214,150,.22)'
      band.addColorStop(0, night ? 'rgba(120,150,255,0)' : 'rgba(255,200,120,0)')
      band.addColorStop(0.5, lit)
      band.addColorStop(1, night ? 'rgba(255,214,150,0)' : 'rgba(120,150,255,0)')
      g.globalAlpha = 1 - pr(t, 1.6, 2.2)
      g.fillStyle = band
      g.fillRect(X - 120, 0, 240, h)
      g.globalAlpha = 1
      if (night) {
        const rnd = seeded(31)
        for (let i = 0; i < 46; i++) {
          const x = rnd() * w
          const y = rnd() * h * 0.6
          const r = 0.8 + rnd()
          if (x > X) continue
          const tw = 0.5 + 0.5 * Math.sin(t * 6 + i)
          g.globalAlpha = pr(t, x / w + 0.2, x / w + 0.5) * tw * (1 - pr(t, 1.9, 2.6))
          g.fillStyle = '#eef2ff'
          g.beginPath()
          g.arc(x, y, r, 0, TAU)
          g.fill()
        }
        g.globalAlpha = 1
      }
      // by the tag in the top bar: the old light sinks, the new one rises
      const tag = document.querySelector('[data-testid="day-night"]')?.getBoundingClientRect()
      const x = tag ? tag.right + 30 : w / 2
      const base = tag ? tag.top + tag.height / 2 : 24
      const sink = pr(t, 0, 0.9)
      const rise = eOut(pr(t, 0.8, 1.8)) * (1 - pr(t, 2.0, 2.6))
      body(g, x, base + 40 * eIn(sink), !night, 1 - sink)
      body(g, x, base + 46 - 46 * eOut(pr(t, 0.8, 1.8)), night, rise)
      glowText(g, night ? 'Night' : 'Day', x + 40, base + 2, 18, night ? '#dfe6ff' : '#ffe4a3', rise)
    },
  }
}

/** the moon (a crescent) or the sun */
function body(g: CanvasRenderingContext2D, x: number, y: number, moon: boolean, alpha: number) {
  if (alpha <= 0) return
  glow(g, x, y, 34, moon ? 'rgba(170,190,255,.8)' : 'rgba(255,190,90,.95)', alpha * 0.7)
  g.save()
  g.globalAlpha = alpha
  g.fillStyle = moon ? '#eef2ff' : '#ffe0a0'
  g.beginPath()
  g.arc(x, y, 10, 0, TAU)
  g.fill()
  if (moon) {
    g.globalCompositeOperation = 'destination-out'
    g.beginPath()
    g.arc(x + 5, y - 3, 8.5, 0, TAU)
    g.fill()
  }
  g.restore()
}

/**
 * A commander dealt combat damage: an ember flies from it to its badge on the player it hit, which pops as its ring
 * fills (red from 18), with the damage beside it.
 */
export function cmdDamageBeat(id: string, name: string, to: string, delta: number, total: number, k: number): Beat {
  const badge = () => {
    const el = document.querySelector(`[data-player-id="${CSS.escape(to)}"] .cmdr-badge[data-commander="${CSS.escape(name)}"]`)
    const r = el?.getBoundingClientRect()
    // the badge is folded away at the 3D table
    return r?.width ? spotOf(r) : playerAt(to)
  }
  const red = total >= 18
  const color = red ? '#ff5a3a' : '#ffb347'
  // the badge pops as the ember reaches it
  setTimeout(() => {
    const el = document.querySelector(`[data-player-id="${CSS.escape(to)}"] .cmdr-badge[data-commander="${CSS.escape(name)}"]`)
    el?.animate([{ scale: '1' }, { scale: '1.35' }, { scale: '1' }], { duration: 500 * k, easing: 'ease-out' })
  }, 450 * k)
  return {
    name: `commander damage ${total}`,
    dur: 2.1,
    draw(g, t) {
      const b = badge()
      if (!b) return
      const from = cardAt(id) ?? b
      const u = eIO(pr(t, 0.05, 0.5))
      if (u > 0 && u < 1) {
        for (let i = 0; i < 9; i++) {
          const p = arc(from, b, Math.max(0, u - i * 0.03), 90)
          glow(g, p.x, p.y, i ? 12 - i : 22, i ? color : '#ffd9b0', i ? 0.5 - i * 0.05 : 1)
        }
      }
      const hit = pr(t, 0.45, 1.1)
      ring(g, b.x, b.y, b.w / 2 + 2 + 22 * eOut(hit), 3, color, hit > 0 ? 1 - hit : 0)
      const at = besidePlayer(to, 110) ?? { x: b.x + 100, y: b.y }
      glowText(g, `+${delta} commander damage`, at.x, at.y + 24 - 16 * eOut(pr(t, 0.5, 1.6)), 17, red ? '#ffb49a' : '#ffd9a0', pr(t, 0.45, 0.6) * (1 - pr(t, 1.6, 2.1)))
    },
  }
}
