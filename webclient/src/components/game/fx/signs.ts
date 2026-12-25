import { calmOn } from '../../../lib/fx/useFx'
import { TAU, clamp, eBack, eIO, eIn, eOut, lerp, pr } from '../intro/kit'
import { cardBack, cardPicture, glowText, hash, ring } from './paint'
import { burst, hump, many, puff, streak, wash, type P2 } from './pen'
import { sparks, type Beat } from './runner'
import { cardAt, in3d, middle, squash, type Spot } from './where'

/** Moments with a picture of their own: control taken, a scry, a search, the Ring, an ultimate, low life, proliferate, storm, a spacecraft, a card asleep. */

type At = () => Spot | null
type G = CanvasRenderingContext2D
const dim = (g: G, w: number, h: number, a: number) => calmOn() || wash(g, w, h, a)

/** when a stolen permanent snaps into its new row, in seconds: its flight and its sound land then */
export const STEAL_S = 1.15
/** where it is on its way, 0 to 1 */
export const STEAL_FROM = 0.48

/** threads reach from the new controller, tug the permanent loose and snap it into their row */
export function stealBeat(id: string, from: Spot | null, taker: At, label: string): Beat {
  return {
    name: 'control',
    dur: 2.1,
    draw(g, t, w, h) {
      const to = cardAt(id)
      const hand = taker()
      if (!to) return
      const k = eIO(pr(t, STEAL_S * STEAL_FROM, STEAL_S))
      const b = from ? { x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k) } : to
      const pull = pr(t, 0.1, 0.5)
      const off = 1 - pr(t, 1.2, 1.5)
      dim(g, w, h, 0.25 * pull * off)
      if (hand)
        for (let i = 0; i < 5; i++) {
          const p: P2[] = []
          for (let q = 0; q <= 20 * pull; q++) {
            const u = q / 20
            p.push([lerp(hand.x, b.x + (i - 2) * 9, u), lerp(hand.y, b.y + (i - 2) * 15, u) + hump(u) * (-70 + i * 26) * (1 - 0.6 * k) + Math.sin(u * 14 + t * 16 + i) * 4 * (1 - k)])
          }
          streak(g, p, 2.4, i % 2 ? '#e2a2ff' : '#9d5cff', off)
        }
      puff(g, b.x, b.y, Math.max(to.w, to.h) * 0.95, '#a75cff', 0.45 * pull * off)
      const u = pr(t, STEAL_S, 1.65)
      ring(g, to.x, to.y, Math.max(to.w, to.h) * 1.2 * eOut(u), 4, '#d9a4ff', u > 0 ? 1 - u : 0, squash())
      burst(g, 5, t - STEAL_S, to.x, to.y, sparks(30), ['#d9a4ff', '#8d4dff'], { v: 330 })
      glowText(g, label, to.x, to.y - to.h / 2 - 18, 22, '#ecd3ff', pr(t, 1.2, 1.35) * (1 - pr(t, 1.9, 2.1)))
    },
  }
}

/** a pile's size to draw its cards at: an opponent's is only a chip */
const pileCard = (b: Spot) => {
  const w = clamp(Math.min(b.w, b.h / 1.4), 44, 110)
  return { w, h: w * 1.4 }
}
/** toward the middle of the screen, where there is room */
const inward = (b: Spot) => ({ x: b.x > innerWidth / 2 ? -1 : 1, y: b.y > innerHeight / 2 ? -1 : 1 })

/** the top cards lift off the library under an open eye, and go back. Nobody sees a face: the question shows them to their player */
export function scryBeat(playerId: string, library: At, count: number, label: string): Beat {
  const n = clamp(count, 1, 4)
  return {
    name: 'scry',
    dur: 2.1,
    draw(g, t) {
      const b = library()
      if (!b) return
      const { w, h } = pileCard(b)
      const way = inward(b)
      const up = eOut(pr(t, 0, 0.5))
      for (let i = 0; i < n; i++) {
        const k = up * (1 - eIO(pr(t, 1.1 + i * 0.12, 1.5 + i * 0.12)))
        if (k <= 0) continue
        g.save()
        g.translate(b.x + way.x * i * w * 0.85 * k, b.y + way.y * h * 1.15 * k)
        g.rotate((i - (n - 1) / 2) * 0.1 * k)
        puff(g, 0, 0, h * 0.9, '#6fc3ff', 0.4 * k)
        cardBack(g, { x: 0, y: 0, w, h }, Math.min(1, k * 4), playerId)
        g.restore()
      }
      const seen = up * (1 - pr(t, 1, 1.3))
      const x = b.x + (way.x * (n - 1) * w * 0.85) / 2
      const y = b.y + way.y * h * 2.05
      if (seen > 0) {
        const o = w * 0.3 * pr(t, 0.3, 0.6)
        const e = w * 0.62
        puff(g, x, y, w * 0.9, '#6fc3ff', 0.5 * seen)
        g.save()
        g.globalAlpha = seen
        g.strokeStyle = g.fillStyle = '#d5efff'
        g.lineWidth = 2.5
        g.beginPath()
        g.moveTo(x - e, y)
        g.quadraticCurveTo(x, y - o * 2, x + e, y)
        g.quadraticCurveTo(x, y + o * 2, x - e, y)
        g.stroke()
        g.beginPath()
        g.arc(x + Math.sin(t * 5) * w * 0.12, y, o * 0.55, 0, TAU)
        g.fill()
        g.restore()
      }
      glowText(g, label, x, y - w * 0.42 - 12, 22, '#cfeaff', pr(t, 0.3, 0.5) * (1 - pr(t, 1.6, 2)))
    },
  }
}

/** when the card searched for comes out of the pile, in seconds: its flight to the hand starts then */
export const FOUND_S = 1.02
/** where the pile is held while it is searched */
export function riffleAt(b: Spot): Spot {
  const c = pileCard(b)
  const way = inward(b)
  return { x: b.x + way.x * c.w * 0.6, y: b.y + way.y * c.h * 0.75, ...c }
}

/** a player flicks through their library, slower and slower, until the right card comes up */
export function riffleBeat(playerId: string, library: At): Beat {
  return {
    name: 'tutor',
    dur: 1.6,
    draw(g, t) {
      const b = library()
      if (!b) return
      const held = riffleAt(b)
      const { w, h } = held
      const up = eOut(pr(t, 0, 0.22)) * (1 - eIO(pr(t, 1.2, 1.5)))
      if (up <= 0) return
      g.save()
      g.translate(lerp(b.x, held.x, up), lerp(b.y, held.y, up))
      g.rotate(-0.06 * up)
      const card = (x: number, y: number) => cardBack(g, { x, y, w, h }, Math.min(1, up * 3), playerId)
      for (let i = 5; i >= 0; i--) card(i * w * 0.027, i * w * 0.023)
      let a = 0.1
      for (let i = 0; i < 16; i++) {
        const d = 0.03 + 0.09 * (i / 16) ** 2.4
        const u = pr(t, a, a + d * 2.2)
        a += d
        if (u <= 0 || u >= 1) continue
        // it turns over its left edge, like a page
        const wide = Math.cos(Math.PI * u)
        g.save()
        g.translate(-w / 2, 0)
        g.scale(Math.max(0.04, Math.abs(wide)), 1)
        card(((wide > 0 ? 1 : -1) * w) / 2, 0)
        g.restore()
      }
      puff(g, 0, 0, h, '#ffd766', 0.45 * hump(pr(t, 0.95, 1.4)))
      g.restore()
    },
  }
}

/** the Ring falls, spins upright while fire writes along it, and goes to the player it tempts */
export function ringBeat(owner: At, label: string): Beat {
  return {
    name: 'ring',
    dur: 2.8,
    draw(g, t, w, h) {
      const m = middle()
      const to = owner() ?? m
      dim(g, w, h, 0.5 * pr(t, 0, 0.4) * (1 - pr(t, 2.2, 2.7)))
      const go = eIO(pr(t, 2.05, 2.6))
      const big = clamp(Math.min(w, h) * 0.13, 46, 92)
      const x = lerp(m.x, to.x, go)
      const y = lerp(lerp(-big * 2, m.y - big * 0.4, eIn(pr(t, 0, 0.72))), to.y, go) - 60 * hump(go)
      const tilt = t < 0.72 ? Math.abs(Math.cos(t * 15)) : lerp(0.18, 0.94, eBack(pr(t, 0.8, 1.15)))
      const R = lerp(big, 22, go)
      const heat = pr(t, 0.9, 1.5) * (1 - pr(t, 2.1, 2.6))
      puff(g, x, y, R * 2.6, '#ff7a1e', 0.55 * heat)
      g.save()
      g.globalAlpha = 1 - pr(t, 2.55, 2.75)
      g.translate(x, y)
      g.scale(1, Math.max(0.08, tilt))
      for (const [wide, c] of [[0.34, '#5c3a08'], [0.27, '#d79a2b'], [0.12, '#ffe9a4']] as const) {
        g.strokeStyle = c
        g.lineWidth = R * wide
        g.beginPath()
        g.arc(0, 0, R, 0, TAU)
        g.stroke()
      }
      if (heat > 0) {
        g.globalAlpha = heat
        g.strokeStyle = '#ff4d0a'
        g.lineWidth = Math.max(1, R * 0.05)
        many(9, 26, (r, i) => {
          const a = (i / 26) * TAU
          if (i / 26 > pr(t, 0.9, 1.6)) return
          g.beginPath()
          g.arc(0, 0, R + (r() - 0.5) * R * 0.1, a, a + 0.1 + r() * 0.1)
          g.stroke()
          g.beginPath()
          g.moveTo(Math.cos(a) * R * 0.93, Math.sin(a) * R * 0.93)
          g.lineTo(Math.cos(a + 0.06) * R * 1.08, Math.sin(a + 0.06) * R * 1.08)
          g.stroke()
        })
      }
      g.restore()
      const floor = m.y + big * 0.4
      ring(g, m.x, floor, big * 2.8 * eOut(pr(t, 0.72, 1.3)), 3, '#ffcf6b', t > 0.72 ? 1 - pr(t, 0.72, 1.3) : 0, 0.25)
      burst(g, 3, t - 0.72, m.x, floor, sparks(26), ['#ffcf6b', '#ff8a2a'], { v: 380, z: 5, dir: -1.57, arc: 2.8, grav: 240 })
      burst(g, 4, t - 2.58, to.x, to.y, sparks(18), ['#ffcf6b', '#ff8a2a'], { v: 180 })
      glowText(g, label, m.x, m.y + big * 1.35, 28, '#ffdf9b', pr(t, 1, 1.3) * (1 - pr(t, 2, 2.3)))
    },
  }
}

/** a planeswalker's ultimate: light gathers, then a column and rays break from the card and a wave rolls over the table */
export function ultimateBeat(id: string, was: Spot | null, img: HTMLImageElement | null, name: string): Beat {
  const HIT = 0.95
  return {
    name: 'ultimate',
    dur: 2.6,
    draw(g, t, w, h) {
      // it may have spent its last loyalty and be gone
      const here = cardAt(id)
      const b = here ?? was
      if (!b) return
      const off = 1 - pr(t, 1.7, 2.5)
      dim(g, w, h, 0.6 * pr(t, 0, 0.5) * off)
      const far = Math.max(w, h)
      if (t < HIT) {
        many(12, sparks(34), (r) => {
          const a = r() * TAU
          const k = pr(t, r() * 0.4, HIT)
          const R = 230 * (1 - eIn(k))
          puff(g, b.x + Math.cos(a + k * 2) * R, b.y + Math.sin(a + k * 2) * R, 6, r() > 0.5 ? '#ffd98a' : '#d58bff', k)
        })
      } else if (!calmOn()) {
        g.save()
        g.translate(b.x, b.y)
        g.rotate(t * 0.35)
        g.globalCompositeOperation = 'lighter'
        const L = far * 0.5 * eOut(pr(t, HIT, 1.4))
        for (let i = 0; i < 14; i++) {
          g.rotate(TAU / 14)
          const d = g.createLinearGradient(0, 0, L, 0)
          d.addColorStop(0, '#ffd98acc')
          d.addColorStop(1, '#d56bff00')
          g.globalAlpha = off * (i % 2 ? 0.4 : 0.7)
          g.fillStyle = d
          g.beginPath()
          g.moveTo(0, 0)
          g.lineTo(L, -L * 0.07)
          g.lineTo(L, L * 0.07)
          g.fill()
        }
        g.restore()
        for (const [wide, a] of [[64, 0.35], [26, 0.7]]) {
          g.save()
          g.globalCompositeOperation = 'lighter'
          g.globalAlpha = a * off
          const d = g.createLinearGradient(b.x - wide, 0, b.x + wide, 0)
          d.addColorStop(0, '#ffe9b000')
          d.addColorStop(0.5, '#fff6d8')
          d.addColorStop(1, '#ffe9b000')
          g.fillStyle = d
          g.fillRect(b.x - wide, 0, 2 * wide, b.y)
          g.restore()
        }
      }
      for (const d of [0, 0.18]) ring(g, b.x, b.y, far * 0.6 * eOut(pr(t, HIT + d, 1.75 + d)), 6, '#ffe3a0', t > HIT + d ? 1 - pr(t, HIT + d, 1.75 + d) : 0, 0.6)
      burst(g, 6, t - HIT, b.x, b.y, sparks(60), ['#ffe3a0', '#d58bff', '#ffffff'], { v: 700, z: 7, life: 1.2 })
      // the card stands in front of its light
      if (img || !here) cardPicture(g, b, img, 0, here ? off : off * pr(t, 0, 0.1))
      const above = b.y > h * 0.4
      glowText(g, name, b.x, b.y + (above ? -1 : 1) * (b.h / 2 + 34), 34, '#fff0c4', pr(t, 1, 1.2) * (1 - pr(t, 1.9, 2.3)))
    },
  }
}

/** your life fell to 5 or less: the edge of the screen glows with two heartbeats, once */
export function lowLifeBeat(life: At): Beat {
  return {
    name: 'low life',
    dur: 2.4,
    draw(g, t, w, h) {
      const b = Math.max(hump(pr(t, 0.2, 0.5)), 0.6 * hump(pr(t, 0.46, 0.75)), hump(pr(t, 1.25, 1.55)), 0.6 * hump(pr(t, 1.5, 1.8)))
      const d = g.createRadialGradient(w / 2, h / 2, Math.max(w, h) * 0.38, w / 2, h / 2, Math.hypot(w, h) / 2)
      d.addColorStop(0, '#c0160a00')
      d.addColorStop(1, '#c0160a')
      g.save()
      g.globalAlpha = (calmOn() ? 0.2 : 0.42) * b
      g.fillStyle = d
      g.fillRect(0, 0, w, h)
      g.restore()
      const at = life()
      if (!at) return
      const r = Math.max(at.w, at.h) / 2
      puff(g, at.x, at.y, r * 2.2, '#ff3b22', 0.4 * b)
      ring(g, at.x, at.y, r + 8 + 16 * b, 3, '#ff6a4d', 0.8 * b)
    },
  }
}

/** a spark runs from counter to counter, and each one it reaches lights up */
export function proliferateBeat(ids: string[], at: (id: string) => Spot | null): Beat {
  const shown = ids.slice(0, 12)
  const step = Math.min(0.24, 1 / shown.length)
  return {
    name: 'proliferate',
    dur: 1.1 + shown.length * step,
    draw(g, t) {
      const spots = shown.flatMap((id) => at(id) ?? [])
      const off = 1 - pr(t, 0.3 + spots.length * step, 0.8 + spots.length * step)
      const run: P2[] = []
      for (let i = 0; i < spots.length - 1; i++)
        for (let q = 0; q <= 12; q++) {
          const u = q / 12
          if (i + u <= (t - 0.1) / step) run.push([lerp(spots[i].x, spots[i + 1].x, u), lerp(spots[i].y, spots[i + 1].y, u) - 34 * hump(u)])
        }
      streak(g, run, 3, '#6df0c2', off)
      spots.forEach((b, i) => {
        const u = t - 0.1 - i * step
        if (u <= 0) return
        puff(g, b.x, b.y, 70 * eOut(pr(u, 0, 0.4)), '#4fe0b0', 0.7 * (1 - pr(u, 0.1, 0.8)))
        for (const d of [0, 0.12]) ring(g, b.x, b.y, 80 * eOut(pr(u - d, 0, 0.6)), 3, '#8effd8', u > d ? 1 - pr(u - d, 0, 0.6) : 0)
      })
    },
  }
}

/** a storm spell: clouds close over the table, its copies fall each with lightning, and the count climbs */
export function stormBeat(copies: number, img: HTMLImageElement | null): Beat {
  const total = copies + 1
  const n = Math.min(5, total)
  return {
    name: `storm ${total}`,
    dur: 2.9,
    draw(g, t, w, h) {
      const m = middle()
      const inn = pr(t, 0, 0.5)
      const off = 1 - pr(t, 2.4, 2.9)
      dim(g, w, h, 0.5 * inn * off)
      many(21, 26, (r) => puff(g, r() * w + Math.sin(t * 0.9 + r() * 6) * 22, r() * h * 0.12, w * (0.08 + r() * 0.08), r() > 0.5 ? '#26324f' : '#141b30', 0.7 * inn * off, true))
      const cw = clamp(w / 11, 40, 92)
      let hits = 0
      for (let i = 0; i < n; i++) {
        const u = t - 0.6 - i * 0.3
        if (u < 0) continue
        hits++
        const x = m.x + (i - (n - 1) / 2) * cw * 1.4
        const y = m.y + Math.abs(i - (n - 1) / 2) * 12
        const lit = calmOn() ? 0 : 1 - pr(u, 0.08, 0.26)
        if (lit > 0) {
          const p: P2[] = [[x + 30, 0]]
          many(40 + i * 7, 8, (r, j) => p.push([lerp(x + 30, x, (j + 1) / 9) + (r() - 0.5) * 36, lerp(0, y - cw * 0.5, (j + 1) / 9) + (r() - 0.5) * 20]))
          p.push([x, y - cw * 0.5])
          streak(g, p, 7, '#5b8bff', lit * 0.5)
          streak(g, p, 3.2, '#cfe4ff', lit)
        }
        puff(g, x, y, cw * 1.3, '#7fb0ff', (0.7 * (1 - pr(u, 0, 0.6)) + 0.08) * off)
        const k = eOut(pr(u, 0, 0.22))
        cardPicture(g, { x: lerp(m.x, x, k), y, w: cw * lerp(1.25, 1, k), h: cw * 1.4 * lerp(1.25, 1, k) }, img, 0, off)
        burst(g, 60 + i, u, x, y + cw * 0.5, sparks(16), ['#dbe9ff', '#6d9bff'], { v: 260, z: 4 })
      }
      // more copies than cards drawn: the last one brings the count to all of them
      if (hits) glowText(g, `Storm ${hits === n ? total : hits}`, m.x, m.y + cw * 1.3, 36 + 6 * hump(pr((t - 0.6) % 0.3, 0, 0.2)) * Number(hits < n || t < 2), '#dbe9ff', off)
    },
  }
}

/** a spacecraft is charged: energy flows in and the bar round it fills; when it is ready the engines light */
export function stationBeat(id: string, by: string[], from: number, to: number, goal: number, ready: boolean): Beat {
  return {
    // only one that is ready has the engines' sound
    name: ready ? 'station' : 'station charge',
    dur: ready ? 3 : 1.6,
    draw(g, t) {
      const b = cardAt(id)
      if (!b) return
      const full = 1.1
      const crew = by.flatMap((c) => cardAt(c) ?? [])
      many(hash(id), 28, (r, i) => {
        const a = r() * TAU
        const src = crew.length ? crew[i % crew.length] : { x: b.x + Math.cos(a) * b.w * 1.6, y: b.y + Math.sin(a) * b.w * 1.6 }
        const q = eIO(pr(t, r() * 0.5, 0.5 + r() * 0.5))
        if (q > 0 && q < 1) puff(g, lerp(src.x, b.x, q), lerp(src.y, b.y, q) - 40 * hump(q) * r(), 9, '#7fe3ff')
      })
      const lift = ready ? eOut(pr(t, 1.5, 2)) * (1 - pr(t, 2.6, 3)) : 0
      if (lift > 0) {
        for (const s of [-0.27, 0.27]) {
          puff(g, b.x + s * b.w, b.y + b.h * 0.55, b.w * 0.6, '#53c8ff', lift * (0.75 + 0.2 * Math.sin(t * (calmOn() ? 6 : 40))))
          puff(g, b.x + s * b.w, b.y + b.h * 0.5, b.w * 0.27, '#e6fbff', lift)
        }
        ring(g, b.x, b.y + b.h * 0.5, b.w * 1.9 * eOut(pr(t, 1.5, 2.2)), 4, '#7fe3ff', 1 - pr(t, 1.5, 2.2), 0.3)
        burst(g, 5, t - 1.5, b.x, b.y + b.h * 0.45, sparks(34), ['#7fe3ff', '#ffffff', '#c3ced6'], { v: 340, dir: 1.57, arc: 2.8, z: 5 })
      }
      const fade = 1 - (ready ? pr(t, 2.6, 3) : pr(t, 1.3, 1.6))
      const f = clamp(lerp(from, to, eIO(pr(t, 0.3, full))) / goal)
      const [w, h] = [b.w + 10, b.h + 10]
      g.save()
      g.globalAlpha = fade
      g.lineWidth = 5
      g.strokeStyle = '#0a1a22'
      g.beginPath()
      g.roundRect(b.x - w / 2, b.y - h / 2, w, h, 9)
      g.stroke()
      g.strokeStyle = '#7fe3ff'
      g.setLineDash([2 * (w + h) * f, 2 * (w + h)])
      g.stroke()
      g.restore()
      glowText(g, ready && t > 1.4 ? 'All systems ready' : `Charge ${Math.round(lerp(from, to, pr(t, 0.3, full)))} of ${goal}`, b.x, b.y - b.h / 2 - 20, 18, '#d2f4ff', pr(t, 0.2, 0.4) * fade)
    },
  }
}

/** permanents that stayed tapped sink into shadow under a moon; the card keeps a dark rim until it untaps */
export function asleepBeat(ids: string[]): Beat {
  const shown = ids.slice(0, 12)
  return {
    name: `asleep ${ids.length}`,
    dur: 1.6,
    draw(g, t) {
      const k = eOut(pr(t, 0.05, 0.5))
      const off = 1 - pr(t, 1.1, 1.6)
      for (const id of shown) {
        const b = cardAt(id)
        if (!b) continue
        g.save()
        // the 3D table shows its cards at an angle, which a flat shade would not cover
        if (!in3d()) {
          g.globalAlpha = 0.6 * k * off
          g.fillStyle = '#0a1030'
          g.beginPath()
          g.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 5)
          g.fill()
        }
        const r = Math.min(b.w, b.h) * 0.2 * eBack(pr(t, 0.05, 0.5))
        g.globalAlpha = k * off
        g.fillStyle = '#d9e2ff'
        if (r > 0) {
          g.translate(b.x, b.y)
          g.beginPath()
          g.arc(0, 0, r, 0.6, 5.1)
          g.arc(r * 0.47, -r * 0.26, r * 0.79, 4.5, 1.2, true)
          g.fill()
        }
        g.restore()
      }
    },
  }
}
