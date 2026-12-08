import { eBack, eOut, pr, seeded } from '../intro/kit'
import type { Beat } from './runner'
import { glow, glowText, hash, ring } from './paint'
import { cardAt, cardEl, in3d, playerAt, type Spot } from './where'

/** Declaring attackers and blockers: the attackers rear up with a horn blast toward what they attack, blockers brace. */

/** what is attacked: a player, or a planeswalker or battle on the battlefield */
const defenderAt = (id: string): Spot | null => playerAt(id) ?? cardAt(id)

export function attackBeat(attackers: { id: string; defender: string }[], total: Record<string, number>, k: number): Beat {
  const shown = attackers.slice(0, 12)
  // the cards themselves rear up and glow on the flat board; the 3D table steps them forward on its own
  if (!in3d())
    shown.forEach((a, i) => {
      cardEl(a.id)?.animate(
        [
          { translate: '0 0', boxShadow: '0 0 0 0 transparent' },
          { translate: '0 -18px', boxShadow: '0 0 0 2px rgba(255,196,110,1), 0 12px 30px rgba(255,90,40,.55)', offset: 0.2 },
          { translate: '0 -12px', boxShadow: '0 0 0 2px rgba(255,196,110,.8), 0 12px 30px rgba(255,90,40,.4)', offset: 0.6 },
          { translate: '0 0', boxShadow: '0 0 0 0 transparent' },
        ],
        { duration: 1800 * k, delay: i * 80 * k, easing: 'cubic-bezier(.3,1.4,.5,1)' },
      )
    })
  const defenders = [...new Set(shown.map((a) => a.defender))]
  return {
    name: `attack ${attackers.length}`,
    dur: 2.0,
    draw(g, t) {
      shown.forEach((a, n) => {
        const b = cardAt(a.id)
        const d = defenderAt(a.defender)
        if (!b || !d) return
        const lift = in3d() ? 0 : 18 * eBack(pr(t, n * 0.08, n * 0.08 + 0.35))
        const from = { x: b.x, y: b.y - lift }
        const dir = Math.atan2(d.y - from.y, d.x - from.x)
        // the horn blast: arcs rolling out toward the defender
        for (let i = 0; i < 3; i++) {
          const u = pr(t, 0.1 + n * 0.08 + i * 0.1, 0.7 + n * 0.08 + i * 0.1)
          if (u <= 0 || u >= 1) continue
          for (const [width, alpha] of [[8, 0.25], [3 - i * 0.6, 1]] as const) {
            g.globalAlpha = (1 - u) * alpha
            g.strokeStyle = i ? '#ffb347' : '#fff0c8'
            g.lineWidth = width
            g.beginPath()
            g.arc(from.x, from.y, 30 + 120 * eOut(u), dir - 0.6, dir + 0.6)
            g.stroke()
          }
        }
        // speed streaks along the line of attack
        const rnd = seeded(hash(a.id))
        g.strokeStyle = '#ffd9a0'
        g.lineWidth = 1.6
        for (let i = 0; i < 6; i++) {
          const off = (rnd() - 0.5) * b.w * 0.8
          const ph = (t * 1.6 + rnd()) % 1
          const al = pr(t, 0.25, 0.45) * (1 - pr(t, 1.2, 1.8)) * Math.sin(Math.PI * ph)
          if (al <= 0) continue
          const sx = from.x + Math.cos(dir + Math.PI / 2) * off + Math.cos(dir) * (b.h * 0.3 + ph * 120)
          const sy = from.y + Math.sin(dir + Math.PI / 2) * off + Math.sin(dir) * (b.h * 0.3 + ph * 120)
          g.globalAlpha = al * 0.8
          g.beginPath()
          g.moveTo(sx, sy)
          g.lineTo(sx + Math.cos(dir) * 26, sy + Math.sin(dir) * 26)
          g.stroke()
        }
        g.globalAlpha = 1
      })
      // each defender braces behind a steel ring, and the count of what comes at it shows beside it
      for (const id of defenders) {
        const d = defenderAt(id)
        if (!d) continue
        const u = pr(t, 0.55, 1.1)
        const r = Math.min(d.w, d.h) / 2
        ring(g, d.x, d.y, r + 6 + 10 * eOut(u), 4, '#dfe8f2', u > 0 ? 1 - u : 0)
        glow(g, d.x, d.y, r + 40, 'rgba(200,220,255,.8)', u > 0 ? 0.6 * (1 - u) : 0)
        // on the flat board a player is their panel: the count goes past its edge, clear of the life total
        const panel = in3d() ? null : document.querySelector(`[data-player-id="${CSS.escape(id)}"] .pp-avatar`)?.closest('[data-player-id]')?.getBoundingClientRect()
        const side = d.x < innerWidth / 2 ? 1 : -1
        const x = panel ? (side > 0 ? panel.right : panel.left) + side * 80 : d.x + side * (d.w / 2 + 70)
        glowText(g, `${total[id] ?? 1} attacking`, x, d.y + 4, 20, '#ffd9a0', pr(t, 0.6, 0.8) * (1 - pr(t, 1.6, 2)))
      }
    },
  }
}

/** blockers brace: a steel glint runs over each, and sparks fly where it meets its attacker */
export function blockBeat(blockers: { id: string; attacker: string }[]): Beat {
  const shown = blockers.slice(0, 12)
  return {
    name: `block ${blockers.length}`,
    dur: 1.4,
    draw(g, t) {
      shown.forEach((b, n) => {
        const me = cardAt(b.id)
        if (!me) return
        const u = pr(t, n * 0.08, n * 0.08 + 0.6)
        const r = Math.max(me.w, me.h) / 2
        ring(g, me.x, me.y, r * 0.7 + 14 * eOut(u), 3, '#dfe8f2', u > 0 ? 1 - u : 0)
        glow(g, me.x, me.y, r + 20, 'rgba(210,225,245,.7)', u > 0 ? 0.55 * (1 - u) : 0)
        const them = cardAt(b.attacker)
        if (!them) return
        // where they meet
        const mx = (me.x + them.x) / 2
        const my = (me.y + them.y) / 2
        const v = pr(t, 0.3 + n * 0.08, 0.9 + n * 0.08)
        if (v <= 0 || v >= 1) return
        glow(g, mx, my, 16 + 30 * v, '#fff4d6', 1 - v)
        const rnd = seeded(hash(b.id))
        g.strokeStyle = '#ffe2a8'
        g.lineWidth = 1.6
        g.globalAlpha = 1 - v
        for (let i = 0; i < 8; i++) {
          const a = rnd() * Math.PI * 2
          const d0 = 8 + 26 * eOut(v)
          g.beginPath()
          g.moveTo(mx + Math.cos(a) * d0, my + Math.sin(a) * d0)
          g.lineTo(mx + Math.cos(a) * (d0 + 9), my + Math.sin(a) * (d0 + 9))
          g.stroke()
        }
        g.globalAlpha = 1
      })
    },
  }
}
