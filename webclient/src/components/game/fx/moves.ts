import type { SignEvent } from '../../../lib/fx/signs'
import { TAU, clamp, eBack, eIO, eIn, eOut, lerp, pr } from '../intro/kit'
import { arc, beat, dim, each, off, shown, wave, type At, type Img } from './omens'
import { cardBack, cardPicture, glowText, hash, ring } from './paint'
import { burst, hump, many, puff, streak, type P2 } from './pen'
import { sparks, type Beat } from './runner'
import { handAt, middle, zoneAt, type Spot } from './where'

/** The pictures of lib/fx/signs.ts for cards that change places, permanents that change, and news of the table. */

type G = CanvasRenderingContext2D
/** a card that turns over about its upright axis: its back until `k` is half */
function flip(g: G, at: Spot, img: Img, owner: string, k: number, a: number, faceFirst = false) {
  const c = Math.cos(Math.PI * k)
  const b = { ...at, w: Math.max(2, at.w * Math.abs(c)) }
  if (c > 0 === faceFirst) cardPicture(g, b, img, 0, a)
  else cardBack(g, b, a, owner)
}
/** beside a pile, toward the middle of the screen, whole on it */
const beside = (b: Spot, c: { w: number; h: number }) => ({
  x: clamp(b.x + (b.x < innerWidth / 2 ? 1 : -1) * c.w * 1.1, c.w * 0.7, innerWidth - c.w * 0.7),
  y: clamp(b.y + (b.y < innerHeight / 2 ? 1 : -1) * c.h * 0.4, c.h * 0.7, innerHeight - c.h * 0.7),
})
const label = (g: G, text: string, x: number, y: number, size: number, color: string, a: number) => {
  // glowText's own font, to keep a long name on the screen
  g.font = `700 ${size}px "Xm Display", serif`
  const half = g.measureText(text).width / 2 + 8
  glowText(g, text, clamp(x, half, innerWidth - half), clamp(y, 18, innerHeight - 18), size, color, a)
}

export function moveBeat(e: SignEvent, img: Img, life: At, yours: boolean): Beat | null {
  const { ids } = e
  const owner = e.playerId ?? ''
  const hand = () => (yours ? handAt() : zoneAt(owner, 'hand')) ?? life()
  switch (e.what) {
    case 'impulse':
      return beat('impulse', 2.1, (g, t) => {
        const b = zoneAt(owner, 'library')
        if (!b) return
        const c = shown()
        const to = beside(b, c)
        const k = eOut(pr(t, 0.15, 0.65))
        const a = off(t, 1.8, 2.1)
        const [x, y] = [lerp(b.x, to.x, k), lerp(b.y, to.y, k)]
        const lit = pr(t, 0.6, 0.9) * a
        puff(g, x, y, c.w * 1.4, '#ff9a4a', 0.7 * lit)
        for (let i = 0; i < 3; i++) ring(g, x, y, c.w * 0.75 + i * 8 + 4 * Math.sin(t * 6 + i), 2, '#ffb96a', lit * (1 - i * 0.3))
        flip(g, { x, y, w: c.w * lerp(0.7, 1, k), h: c.h * lerp(0.7, 1, k) }, img, owner, pr(t, 0.4, 0.75), a * pr(t, 0.1, 0.2))
        // `n` is set when the card that did it lets you play what it exiled
        if (e.n) label(g, yours ? 'You may play it' : 'May be played', x, y - c.h / 2 - 16, 22, '#ffd9ae', pr(t, 0.8, 1) * a)
      })
    case 'handLibrary':
      return beat('hand to library', 1.3, (g, t) => {
        const [from, to] = [hand(), zoneAt(owner, 'library')]
        if (!from || !to) return
        const c = shown(0.7)
        const n = Math.min(4, e.n ?? 1)
        for (let i = 0; i < n; i++) {
          const k = eIO(pr(t, 0.1 + i * 0.07, 0.75 + i * 0.07))
          if (k > 0 && k < 1) flip(g, { ...arc(from, to, k, 70), ...c }, img, owner, img ? pr(k, 0.2, 0.7) : 1, 1, !!img)
        }
        ring(g, to.x, to.y, Math.max(to.w, to.h) * 0.6 + 34 * pr(t, 0.95, 1.3), 2.5, '#cfe0ff', t > 0.95 ? off(t, 0.95, 1.3) : 0)
      })
    case 'handExile':
      return beat('hand to exile', 1.9, (g, t) => {
        const [from, pile] = [hand(), zoneAt(owner, 'exile')]
        if (!from || !pile) return
        const c = shown(0.85)
        const k = eIO(pr(t, 0.15, 0.8))
        const at = arc(from, beside(pile, c), k, 60)
        const a = off(t, 1.5, 1.9)
        puff(g, at.x, at.y, c.w * 1.2, '#8fc7ff', 0.5 * k * a)
        flip(g, { ...at, ...c }, img, owner, pr(t, 0.3, 0.65), a)
        const q = pr(t, 0.8, 1.1) * a
        if (q <= 0) return
        g.save()
        g.globalAlpha = q
        g.strokeStyle = '#bfe0ff'
        g.lineWidth = 3
        g.setLineDash([10, 7])
        g.lineDashOffset = -t * 30
        g.beginPath()
        g.roundRect(at.x - c.w / 2 - 6, at.y - c.h / 2 - 6, c.w + 12, c.h + 12, 10)
        g.stroke()
        g.restore()
      })
    case 'graveLibrary':
      return beat('grave to library', 1.6, (g, t) => {
        const [from, to] = [zoneAt(owner, 'graveyard'), zoneAt(owner, 'library')]
        if (!from || !to) return
        const c = shown(0.6)
        const n = Math.min(4, e.n ?? 1)
        for (let i = 0; i < n; i++) {
          const k = eIO(pr(t, 0.15 + i * 0.13, 0.75 + i * 0.13))
          if (k <= 0 || k >= 1) continue
          const at = arc(from, to, k, 80)
          g.save()
          g.translate(at.x, at.y)
          g.rotate(-0.5 * hump(k))
          cardBack(g, { x: 0, y: 0, ...c }, 1, owner)
          g.restore()
        }
        puff(g, to.x, to.y, 80, '#ffe0a0', 0.6 * hump(pr(t, 1, 1.5)))
        ring(g, to.x, to.y, Math.max(to.w, to.h) * 0.6 + 36 * pr(t, 1.1, 1.5), 2.5, '#ffe0a0', t > 1.1 ? off(t, 1.1, 1.5) : 0)
      })
    case 'blink':
      return beat('blink', 1.4, (g, t) =>
        each(ids, (b, u, id) => {
          const s = hump(pr(t, 0.05, 0.6)) * b.h * 0.8
          puff(g, b.x, b.y, 110 * u, '#eaf4ff', 0.8 * hump(pr(t, 0.1, 1)))
          streak(g, [[b.x, b.y - s], [b.x, b.y + s]], 5, '#ffffff', hump(pr(t, 0.05, 0.6)))
          many(hash(id), sparks(14), (r) => {
            const p = pr(t, 0.4 + r() * 0.2, 1.1 + r() * 0.3)
            if (p > 0 && p < 1) puff(g, b.x + (r() - 0.5) * 115 * u, b.y + (50 - p * 130) * u, 5, '#eaf4ff', 1 - p)
          })
        }))
    case 'animate':
      return beat('animate', 1.8, (g, t) =>
        each(ids, (b, u, id) => {
          puff(g, b.x, b.y, 100 * u, '#a9e88c', 0.55 * Math.max(hump(pr(t, 0.2, 0.55)), hump(pr(t, 0.6, 1.4))))
          many(hash(id), sparks(18), (r) => {
            const p = t - 0.62 - r() * 0.1
            if (p > 0 && p < 0.7) puff(g, b.x + (r() - 0.5) * (90 + p * 120) * u, b.y + b.h * 0.45 - p * (30 + r() * 60) * u, 9 * u, r() > 0.5 ? '#8a6a42' : '#a9e88c', (1 - p / 0.7) * 0.8)
          })
          for (const at of [0.26, 0.62]) if (t > at) ring(g, b.x, b.y + b.h * 0.42, (40 + 80 * pr(t, at, at + 0.5)) * u, 3, '#c8f0a8', off(t, at, at + 0.5), 0.35)
          if (e.text) label(g, e.text, b.x, b.y - b.h / 2 - 16, 22, '#c8f0a8', pr(t, 0.7, 0.85) * off(t, 1.5, 1.8))
        }))
    case 'become':
      return beat('become', 1.5, (g, t) =>
        each(ids, (b, u) => {
          // what it was slips off sideways in strips, and what it is now lies under it
          const k = eIO(pr(t, 0.1, 0.9))
          puff(g, b.x, b.y, 105 * u, '#c79bff', 0.6 * hump(pr(t, 0, 1.3)))
          for (let i = 0; i < 9 && k < 1; i++) {
            const h = b.h / 9
            g.save()
            g.beginPath()
            g.rect(b.x - b.w * 2, b.y - b.h / 2 + i * h, b.w * 4, h + 0.6)
            g.clip()
            cardPicture(g, { ...b, x: b.x + Math.sin(t * 9 + i * 1.1) * 22 * u * hump(k) + (i % 2 ? 1 : -1) * k * b.w * 0.5 }, img, 0, 1 - k)
            g.restore()
          }
          wave(g, t, 0.95, 1.35, b.x, b.y, 95 * u, '#dcc2ff')
        }))
    case 'cloak':
      return beat('cloak', 1.7, (g, t) =>
        each(ids, (b, u, id) => {
          many(hash(id), 16, (r) => puff(g, b.x + (r() - 0.5) * 110 * u, b.y + (r() - 0.5) * 120 * u, (24 + r() * 20) * u, '#2b2f42', 0.55 * pr(t, 0, 0.2) * off(t, 0.7, 1.5), true))
          glowText(g, '?', b.x, b.y, 48 * u, '#dfe6ff', eOut(pr(t, 0.55, 0.8)) * off(t, 1.3, 1.7))
        }))
    case 'falloff':
      return beat('falls off', 1.1, (g, t) =>
        each(ids, (b, u, id) => {
          // it drops into its own place, rocks, and lies still
          const d = off(t, 0.1, 0.62)
          const tilt = t < 0.62 ? d * 0.9 : 0.12 * Math.sin((t - 0.62) * 30) * off(t, 0.62, 1)
          if (t < 1)
            streak(g, [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([i, j]) => {
              const [x, y] = [(i * b.w) / 2, (j * b.h) / 2]
              return [b.x + x * Math.cos(tilt) - y * Math.sin(tilt), b.y - 70 * u * d + x * Math.sin(tilt) + y * Math.cos(tilt)] as const
            }), 2.5, '#d8dee8', 0.8 * off(t, 0.7, 1))
          many(hash(id), sparks(8), (r) => {
            const p = t - 0.62 - r() * 0.05
            if (p > 0 && p < 0.4) puff(g, b.x + (r() - 0.5) * (80 + p * 140) * u, b.y + b.h * 0.46, 8, '#b9a888', 0.6 * (1 - p / 0.4))
          })
        }))
    case 'regen':
      return beat('regenerate', 1.8, (g, t) =>
        each(ids, (b, u, id) => {
          const heal = 1 - eIO(pr(t, 0.55, 1.15))
          puff(g, b.x, b.y, 105 * u, '#8dff9a', 0.5 * hump(pr(t, 0.4, 1.6)))
          if (heal > 0)
            many(hash(id), 6, (r) => {
              const q = r() * TAU
              const p: P2[] = [[b.x, b.y]]
              for (let j = 1; j < 5; j++) p.push([b.x + (Math.cos(q) * j * 13 + (r() - 0.5) * 14) * u, b.y + (Math.sin(q) * j * 13 + (r() - 0.5) * 14) * u])
              streak(g, p, 3, '#ff5a4a', heal * pr(t, 0.1, 0.25))
            })
          many(hash(id) + 1, sparks(20), (r) => {
            const q = r() * TAU
            const p = pr(t, 0.35 + r() * 0.3, 0.85 + r() * 0.4)
            const R = 105 * u * (1 - eIn(p))
            if (p > 0 && p < 1) puff(g, b.x + Math.cos(q + p * 2) * R, b.y + Math.sin(q + p * 2) * R, 8 * u, '#8dff9a', p)
          })
          wave(g, t, 1.15, 1.6, b.x, b.y, 105 * u, '#b8ffc0')
        }))
    case 'mark':
      return beat('mark', 1.7, (g, t) =>
        each(ids, (b, u) => {
          const a = pr(t, 0.05, 0.15) * off(t, 1.3, 1.7)
          const s = lerp(2.4, 1, eIn(pr(t, 0.05, 0.35))) * u
          g.save()
          g.translate(b.x, b.y)
          g.rotate(-0.18)
          g.scale(s, s)
          g.globalAlpha = a
          g.strokeStyle = '#e8b04a'
          g.fillStyle = '#e8b04a22'
          g.lineWidth = 4
          g.beginPath()
          g.arc(0, 0, 32, 0, TAU)
          g.fill()
          g.stroke()
          // an eye
          g.beginPath()
          g.moveTo(-21, 0)
          g.quadraticCurveTo(0, -20, 21, 0)
          g.quadraticCurveTo(0, 20, -21, 0)
          g.stroke()
          g.fillStyle = '#ffd98a'
          g.beginPath()
          g.arc(0, 0, 6, 0, TAU)
          g.fill()
          g.restore()
          burst(g, 3, t - 0.35, b.x, b.y, sparks(14), ['#ffd98a'], { v: 150, z: 3, life: 0.5 })
          label(g, e.text ?? '', b.x, b.y + b.h / 2 + 18, 21, '#ffe3b0', pr(t, 0.45, 0.6) * off(t, 1.3, 1.6))
        }))
    case 'reveal':
      return beat('reveal', 2, (g, t, w, h) => {
        const m = middle()
        const c = shown(1.5)
        const k = eOut(pr(t, 0, 0.45))
        const a = off(t, 1.6, 2)
        dim(g, w, h, 0.35 * k * a)
        const y = m.y + lerp(c.h * 0.8, 0, k)
        puff(g, m.x, m.y, c.w * 1.3, '#fff0c0', 0.4 * pr(t, 0.45, 0.7) * a)
        flip(g, { x: m.x, y, w: c.w * lerp(0.6, 1, k), h: c.h * lerp(0.6, 1, k) }, img, owner, pr(t, 0.2, 0.55), a * pr(t, 0, 0.12))
        const more = (e.n ?? 1) - 1
        glowText(g, more > 0 ? `Revealed, with ${more} more` : 'Revealed', m.x, m.y + c.h / 2 + 24, 26, '#fff0c8', pr(t, 0.55, 0.75) * a)
      })
    case 'vote': {
      const rows = (e.text ?? '').split('\n').map((r) => /^(\*?)(.*): (\d+)$/.exec(r)).filter((m) => m !== null)
      return beat('vote', 2.6, (g, t, w, h) => {
        const m = middle()
        const a = pr(t, 0, 0.2) * off(t, 2.2, 2.6)
        dim(g, w, h, 0.5 * a)
        const shownRows = rows.slice(0, 5)
        const top = m.y - ((shownRows.length - 1) * 46) / 2
        shownRows.forEach(([, won, what, n], i) => {
          const y = top + i * 46
          const win = won ? pr(t, 1.3, 1.5) : 0
          puff(g, m.x, y, 120, '#ffd98a', 0.45 * win * a)
          glowText(g, what.length > 30 ? `${what.slice(0, 29)}…` : what, m.x, y - 6, 24 + 4 * win, win ? '#ffe9bd' : '#cdbf9c', a)
          const count = Math.min(8, Number(n))
          for (let j = 0; j < count; j++) {
            const k = eBack(pr(t, 0.2 + j * 0.18 + i * 0.08, 0.5 + j * 0.18 + i * 0.08))
            if (k <= 0) continue
            g.save()
            g.globalAlpha = a
            g.fillStyle = won ? '#ffcf6b' : '#a56bff'
            g.beginPath()
            g.arc(m.x + (j - (count - 1) / 2) * 18, y + 17, 6 * k, 0, TAU)
            g.fill()
            g.restore()
          }
        })
      })
    }
    case 'thin':
      return beat('thin library', 1.9, (g, t) => {
        const b = zoneAt(owner, 'library')
        if (!b) return
        const p = hump(pr(t, 0.1, 0.6)) + hump(pr(t, 0.7, 1.2))
        const R = Math.max(b.w, b.h) * 0.65 + 8
        puff(g, b.x, b.y, R * 1.8, '#ff8a4a', 0.6 * p)
        ring(g, b.x, b.y, R + 8 * p, 3, '#ffab6a', 0.8 * Math.min(1, p))
        label(g, `${e.n} card${e.n === 1 ? '' : 's'} left`, b.x, b.y - R - 14, 21, '#ffd9b0', eOut(pr(t, 0.1, 0.3)) * off(t, 1.5, 1.9))
      })
    case 'away':
    case 'back': {
      const back = e.what === 'back'
      return beat(back ? 'back again' : 'away', back ? 1.5 : 2.2, (g, t) => {
        const b = life()
        if (!b) return
        const a = pr(t, 0, 0.3) * off(t, back ? 1.1 : 1.8, back ? 1.5 : 2.2)
        const R = Math.max(b.w, b.h) * 0.6
        const color = back ? '#a8f0c8' : '#b9c3c0'
        if (back) puff(g, b.x, b.y, R * 1.8, color, 0.6 * hump(pr(t, 0, 1)))
        for (let i = 0; i < 3; i++) {
          const u = (t * 0.8 + i / 3) % 1
          ring(g, b.x, b.y, R * (0.8 + u), 2.5, color, a * (1 - u))
        }
        label(g, e.text ?? '', b.x, b.y + R + 18, 20, back ? '#c9f5dc' : '#d6dcda', a)
      })
    }
    case 'solved':
      return beat('solved', 2.2, (g, t, w, h) => {
        const m = middle()
        const a = pr(t, 0, 0.2) * off(t, 1.8, 2.2)
        dim(g, w, h, 0.45 * a)
        const k = eIO(pr(t, 0.2, 0.62))
        const P: P2[] = [[-46, 8], [-18, 38], [50, -40]]
        const line: P2[] = []
        for (let i = 0; i <= 20 * k; i++) {
          const u = i / 20
          const [p, q, f] = u < 0.35 ? [P[0], P[1], u / 0.35] : [P[1], P[2], (u - 0.35) / 0.65]
          line.push([m.x + lerp(p[0], q[0], f), m.y - 25 + lerp(p[1], q[1], f)])
        }
        puff(g, m.x, m.y - 25, 130, '#a8f0c8', 0.5 * k * a)
        streak(g, line, 11, '#a8f0c8', a, true)
        burst(g, 6, t - 0.62, m.x + 50, m.y - 65, sparks(26), ['#ffe3a0', '#a8f0c8'], { v: 300, z: 4 })
        glowText(g, 'Solved', m.x, m.y + 58, 36, '#dff8ea', pr(t, 0.65, 0.85) * a)
      })
    case 'puppet':
      return beat('turn control', 2, (g, t) => {
        const b = life()
        if (!b) return
        const a = pr(t, 0, 0.3) * off(t, 1.6, 2)
        const R = Math.max(b.w, b.h) * 0.6
        for (let i = 0; i < 5; i++) streak(g, [[b.x + (i - 2) * R * 0.7, b.y - R * 2.6], [b.x + (i - 2) * R * 0.35 + Math.sin(t * 5 + i) * 3, b.y]], 2, i % 2 ? '#e2a2ff' : '#9d5cff', a * pr(t, i * 0.06, 0.3 + i * 0.06))
        puff(g, b.x, b.y, R * 1.9, '#a75cff', 0.5 * a)
        ring(g, b.x, b.y, R * 1.1, 3, '#d9a4ff', a)
        label(g, e.text ?? '', b.x, b.y + R + 18, 21, '#ecd3ff', pr(t, 0.3, 0.5) * a)
      })
  }
  return null
}

/** a spell cast from exile comes through a tear in the night sky */
export const portalBeat = (pile: At): Beat =>
  beat('portal', 1.6, (g, t) => {
    const b = pile()
    if (!b) return
    const o = eOut(pr(t, 0.02, 0.35)) * off(t, 1, 1.4)
    const R = clamp(Math.max(b.w, b.h) * 0.7, 34, 80)
    puff(g, b.x, b.y, R * 1.5, '#6aa8ff', 0.8 * o)
    g.save()
    g.translate(b.x, b.y)
    g.rotate(0.15)
    g.globalAlpha = o
    g.fillStyle = '#0a1024'
    g.strokeStyle = '#a9ccff'
    g.lineWidth = 3
    g.beginPath()
    g.ellipse(0, 0, R * 0.56 * o, R, 0, 0, TAU)
    g.fill()
    g.stroke()
    g.restore()
    many(9, sparks(14), (r) => {
      const q = r() * TAU + t * 3
      const s = R * (0.75 + r() * 0.4)
      puff(g, b.x + Math.cos(q) * s * 0.6, b.y + Math.sin(q) * s, 5, '#cfe2ff', o)
    })
  })

/** an emblem is struck in the middle and flies to its player */
export const emblemBeat = (home: At, name: string): Beat =>
  beat('emblem', 2.4, (g, t, w, h) => {
    const m = middle()
    const to = home() ?? m
    const go = eIO(pr(t, 1.35, 1.9))
    const k = eOut(pr(t, 0.1, 0.6))
    const x = lerp(m.x, to.x, go)
    const y = lerp(m.y, to.y, go)
    const s = lerp(1, 0.3, go) * k
    const a = off(t, 2.1, 2.4)
    dim(g, w, h, 0.45 * k * off(t, 1.5, 2))
    puff(g, x, y, 170 * s + 20, '#ffd98a', 0.6 * a)
    g.save()
    g.translate(x, y)
    g.scale(s, s)
    g.globalAlpha = a
    g.fillStyle = '#2a1d10'
    g.strokeStyle = '#e0b557'
    g.lineWidth = 6
    g.beginPath()
    for (const [px, py] of [[0, -78], [60, -48], [52, 34], [0, 80], [-52, 34], [-60, -48]]) g.lineTo(px, py)
    g.closePath()
    g.fill()
    g.stroke()
    g.fillStyle = '#ffe3a0'
    g.beginPath()
    for (let i = 0; i < 16; i++) g.lineTo(Math.sin((i * TAU) / 16) * (i % 2 ? 15 : 40), -Math.cos((i * TAU) / 16) * (i % 2 ? 15 : 40))
    g.fill()
    g.restore()
    glowText(g, name, m.x, m.y + 112, 28, '#ffe9bd', pr(t, 0.6, 0.8) * off(t, 1.25, 1.5))
  })
