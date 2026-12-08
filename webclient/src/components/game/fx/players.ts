import { TAU, eBack, eOut, pr, seeded } from '../intro/kit'
import type { Beat } from './runner'
import { glow, glowText, hash } from './paint'
import { playerAt, seatAt } from './where'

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
      glowText(g, `${name} is out`, s.x, s.y - 10 * pop, 24 * pop, '#ffb49a', eOut(k))
      glowText(g, `${nth(place)} of ${of} · turn ${turn}`, s.x, s.y + 18 * pop, 15 * pop, '#e8d6c0', eOut(k))
    },
  }
}
