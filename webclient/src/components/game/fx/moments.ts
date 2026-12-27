import { TAU, clamp, eOut, pr, seeded } from '../intro/kit'
import type { Beat } from './runner'
import { edged, glow, overLight, ring } from './paint'
import { cardAt, middle, playerAt, squash, stackAt, type Spot } from './where'

/** The rare moments: a commander's first cast, the hit that ends the game, and a card somebody points at. */

const TINT: Record<string, string> = { W: '#fff3cf', U: '#8fc7ec', B: '#c4a6e0', R: '#ff9a6a', G: '#a7d98f' }

/** a commander's name across the table, spread first and then drawn together; `short` for the casts after the first */
export function entranceBeat(name: string, colors: string, short: boolean): Beat {
  const tint = TINT[colors[0]] ?? '#f0d9a0'
  const [title, ...rest] = name.split(/, | \/\/ /)
  const dur = short ? 1.2 : 2.1
  return {
    name: `entrance ${name}`,
    dur,
    draw(g, t, w) {
      const mid = middle()
      const size = Math.min(w * 0.085, short ? 34 : 64, (w * 1.5) / title.length)
      const y = mid.y + (short ? 0 : mid.h * 0.24)
      const alpha = eOut(pr(t, 0, 0.35)) * (1 - pr(t, dur - 0.5, dur))
      const letters = (g: CanvasRenderingContext2D) => {
      if (!short) {
        // a dark band, so the name reads over any board
        const band = g.createLinearGradient(0, y - size * 1.3, 0, y + size * 1.5)
        for (const [at, a] of [[0, 0], [0.35, 0.72], [0.65, 0.72], [1, 0]] as const) band.addColorStop(at, `rgba(8,6,3,${a * alpha})`)
        g.fillStyle = band
        g.fillRect(0, y - size * 1.3, w, size * 2.8)
        const half = Math.min(w * 0.42, title.length * size * 0.42) * eOut(pr(t, 0.1, 0.9))
        g.globalAlpha = alpha * 0.8
        g.fillStyle = tint
        g.fillRect(mid.x - half, y + size * 0.62, half * 2, 1.5)
        g.globalAlpha = 1
      }
      g.save()
      g.globalAlpha = alpha
      g.font = `700 ${size}px "Xm Display", serif`
      g.textBaseline = 'middle'
      g.fillStyle = tint
      const spread = size * (0.42 * (1 - eOut(pr(t, 0, short ? 0.4 : 0.8))) + 0.03)
      const widths = [...title].map((c) => g.measureText(c).width + spread)
      let x = mid.x - (widths.reduce((a, b) => a + b, 0) - spread) / 2
      ;[...title].forEach((c, i) => (edged(g, c, x, y, size, tint), (x += widths[i])))
      if (!short && rest.length) {
        g.textAlign = 'center'
        g.globalAlpha = alpha * pr(t, 0.4, 0.8)
        const small = Math.max(20, size * 0.36)
        g.font = `600 ${small}px "Xm Text", sans-serif`
        edged(g, rest.join(', '), mid.x, y + size * 0.95, small, '#e8dcc4')
      }
      g.restore()
      }
      overLight(g, { letters })
    },
  }
}

/** the last hit of a game: a white flash, and the life shield of the beaten seat flies apart */
export function finalBlowBeat(playerId: string, at: () => Spot | null): Beat {
  const rnd = seeded(playerId.length * 31 + 7)
  const shards = Array.from({ length: 11 }, (_, i) => ({ a: (i / 11) * TAU + rnd() * 0.3, v: 110 + rnd() * 170, spin: (rnd() - 0.5) * 9, s: 0.5 + rnd() * 0.6 }))
  return {
    name: 'final blow',
    dur: 1.7,
    draw(g, t, w, h) {
      const p = at() ?? playerAt(playerId)
      if (!p) return
      const r = clamp(Math.max(p.w, p.h) / 2, 22, 60)
      g.fillStyle = `rgba(8,4,2,${0.55 * eOut(pr(t, 0, 0.15)) * (1 - pr(t, 1.1, 1.7))})`
      g.fillRect(0, 0, w, h)
      glow(g, p.x, p.y, r * 6 * eOut(pr(t, 0, 0.25)), '#fff1d6', 1 - pr(t, 0.12, 0.6))
      ring(g, p.x, p.y, r + 260 * eOut(pr(t, 0, 0.9)), 7, '#ffd9a0', 1 - pr(t, 0.1, 0.9), squash())
      const u = pr(t, 0.05, 1.7)
      for (const s of shards) {
        const d = r * 0.4 + s.v * eOut(u)
        g.save()
        g.translate(p.x + Math.cos(s.a) * d, p.y + Math.sin(s.a) * d + 130 * u * u)
        g.rotate(s.a + s.spin * u)
        g.globalAlpha = 1 - u
        g.fillStyle = '#b5322a'
        g.strokeStyle = '#ffd9a0'
        g.lineWidth = 1.5
        g.beginPath()
        g.moveTo(0, -r * s.s)
        g.lineTo(r * 0.5 * s.s, r * 0.4 * s.s)
        g.lineTo(-r * 0.45 * s.s, r * 0.55 * s.s)
        g.closePath()
        g.fill()
        g.stroke()
        g.restore()
      }
    },
  }
}

/** somebody points at a card, a spell or a player: three rings in the colour of their seat */
export function pointBeat(id: string, color: string): Beat {
  return {
    name: 'point',
    dur: 1.9,
    draw(g, t) {
      const b = cardAt(id) ?? stackAt(id) ?? playerAt(id)
      if (!b) return
      for (let i = 0; i < 3; i++) {
        const u = pr(t, i * 0.5, i * 0.5 + 0.8)
        if (u <= 0 || u >= 1) continue
        const grow = 1 + 0.4 * eOut(u)
        g.globalAlpha = 1 - u
        g.strokeStyle = color
        g.shadowColor = color
        g.shadowBlur = 12
        g.lineWidth = 4
        g.beginPath()
        g.roundRect(b.x - (b.w * grow) / 2, b.y - (b.h * grow) / 2, b.w * grow, b.h * grow, 8)
        g.stroke()
        g.shadowBlur = 0
        g.globalAlpha = 1
      }
    },
  }
}
