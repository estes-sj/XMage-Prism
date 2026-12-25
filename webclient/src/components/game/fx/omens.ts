import { calmOn } from '../../../lib/fx/useFx'
import type { SignEvent } from '../../../lib/fx/signs'
import { TAU, clamp, eIO, eIn, eOut, lerp, pr } from '../intro/kit'
import { cardBack, cardPicture, glowText, hash, ring } from './paint'
import { burst, hump, many, puff, streak, wash, type P2 } from './pen'
import { sparks, type Beat } from './runner'
import { cardAt, handAt, middle, stackAt, zoneAt, type Spot } from './where'

/** The pictures of lib/fx/signs.ts, and of a few moments the table shows without a word: a Treasure, a dungeon room, a stun. */

type G = CanvasRenderingContext2D
export type At = () => Spot | null
export type Img = HTMLImageElement | null
export const dim = (g: G, w: number, h: number, a: number) => calmOn() || wash(g, w, h, a)
export const off = (t: number, a: number, b: number) => 1 - pr(t, a, b)
/** a permanent's size against the one these were drawn for */
const unit = (b: Spot) => Math.min(b.w, b.h) / 90
export const beat = (name: string, dur: number, draw: Beat['draw']): Beat => ({ name, dur, draw })
/** a card to draw large in the middle */
export const shown = (scale = 1) => {
  const w = clamp(innerWidth / 11, 54, 110) * scale
  return { w, h: w * 1.4 }
}
/** a ring that opens and fades between two moments */
export const wave = (g: G, t: number, a: number, b: number, x: number, y: number, r: number, color: string, flat = 1) => t > a && ring(g, x, y, r * eOut(pr(t, a, b)), 3, color, off(t, a, b), flat)
/** each of these permanents that is still on the table */
export const each = (ids: string[], f: (b: Spot, u: number, id: string) => void) => {
  for (const id of ids.slice(0, 8)) {
    const b = cardAt(id)
    if (b) f(b, unit(b), id)
  }
}
function clock(g: G, x: number, y: number, r: number, hand: number, a: number) {
  if (a <= 0) return
  g.save()
  g.globalAlpha = a
  g.translate(x, y)
  g.fillStyle = '#17110bdd'
  g.strokeStyle = '#cfe0ff'
  g.lineWidth = r * 0.09
  g.beginPath()
  g.arc(0, 0, r, 0, TAU)
  g.fill()
  g.stroke()
  for (let i = 0; i < 12; i++) {
    const q = (i * TAU) / 12
    g.lineWidth = i % 3 ? 1.5 : 3.5
    g.beginPath()
    g.moveTo(Math.cos(q) * r * 0.78, Math.sin(q) * r * 0.78)
    g.lineTo(Math.cos(q) * r * 0.9, Math.sin(q) * r * 0.9)
    g.stroke()
  }
  g.lineCap = 'round'
  for (const [q, l, w] of [[hand, 0.72, 0.06], [hand / 12, 0.46, 0.1]]) {
    g.lineWidth = r * w
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(Math.sin(q) * r * l, -Math.cos(q) * r * l)
    g.stroke()
  }
  g.restore()
}
function sword(g: G, x: number, y: number, turn: number, s: number, a: number) {
  g.save()
  g.globalAlpha = a
  g.translate(x, y)
  g.rotate(turn)
  g.scale(s, s)
  g.fillStyle = '#e8edf2'
  g.beginPath()
  for (const [px, py] of [[-7, 30], [-7, -90], [0, -110], [7, -90], [7, 30]]) g.lineTo(px, py)
  g.fill()
  g.fillStyle = '#8d99a6'
  g.fillRect(0, -90, 7, 120)
  g.fillStyle = '#5b3517'
  g.fillRect(-5, 39, 10, 30)
  g.fillStyle = '#d9a441'
  g.fillRect(-26, 30, 52, 9)
  g.beginPath()
  g.arc(0, 74, 8, 0, TAU)
  g.fill()
  g.restore()
}
const star = (g: G, x: number, y: number, r: number, color: string, a: number) => {
  g.save()
  g.globalAlpha = a
  g.fillStyle = color
  g.beginPath()
  for (let i = 0; i < 10; i++) g.lineTo(x + Math.sin((i * TAU) / 10) * r * (i % 2 ? 0.45 : 1), y - Math.cos((i * TAU) / 10) * r * (i % 2 ? 0.45 : 1))
  g.fill()
  g.restore()
}

/** cards leave a pile for another place, one after the other, in an arc */
export const arc = (a: { x: number; y: number }, b: { x: number; y: number }, k: number, lift: number) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - lift * hump(k) })

/** The picture of a sign. `life` is its player's shield, `name` their name ("You" for you), `yours` when it is you. */
export function signBeat(e: SignEvent, img: Img, life: At, name: string, yours: boolean): Beat | null {
  const { ids } = e
  const owner = e.playerId ?? ''
  // yours lies along the bottom, another's is a count
  const hand = () => (yours ? handAt() : zoneAt(owner, 'hand')) ?? life()
  switch (e.what) {
    case 'phaseOut':
    case 'phaseIn': {
      const out = e.what === 'phaseOut'
      return beat(out ? 'phase out' : 'phase in', 1.1, (g, t) =>
        each(ids, (b, u) => {
          const k = out ? eIO(pr(t, 0.05, 0.8)) : 1 - eIO(pr(t, 0.05, 0.8))
          const a = hump(pr(t, 0, 1.1))
          puff(g, b.x, b.y, 110 * u, '#7fd8ff', 0.5 * a)
          for (const s of [-1, 1]) {
            g.save()
            g.globalAlpha = 0.55 * a
            g.strokeStyle = '#a9e8ff'
            g.lineWidth = 2.5
            g.beginPath()
            g.roundRect(b.x - b.w / 2 + s * 46 * u * k, b.y - b.h / 2 + Math.sin(t * 6 + s * 2) * 5 * k, b.w, b.h, 6)
            g.stroke()
            g.restore()
          }
          for (let i = 0; i < 5; i++) {
            const y = b.y - b.h * 0.4 + i * b.h * 0.2
            streak(g, [[b.x - b.w * 0.6, y + Math.sin(t * 9 + i) * 4], [b.x + b.w * 0.6, y + Math.sin(t * 9 + i + 2) * 4]], 1.6, '#a9e8ff', a * 0.6)
          }
          if (!out) wave(g, t, 0.7, 1.1, b.x, b.y, 110 * u, '#a9e8ff')
        }))
    }
    case 'goad':
      return beat('goad', 1.75, (g, t) =>
        each(ids, (b, u, id) => {
          const from = life()
          const k = pr(t, 0.12, 0.42)
          if (from && t < 0.75) {
            const p: P2[] = []
            for (let i = 0; i <= 24 * k; i++) {
              const q = i / 24
              const at = arc(from, b, q, 120)
              p.push([at.x, at.y + Math.sin(q * 14 - t * 22) * 22 * (1 - q)])
            }
            streak(g, p, 4, '#ff6a45', off(t, 0.42, 0.75))
          }
          if (t < 0.42) return
          const lit = off(t, 1.2, 1.7)
          puff(g, b.x, b.y, 100 * u, '#ff4a32', 0.55 * lit)
          burst(g, hash(id), t - 0.42, b.x, b.y, sparks(22), ['#ff8a5c', '#ff4a32'], { v: 240, z: 4 })
          wave(g, t, 0.42, 0.85, b.x, b.y, 110 * u, '#ff5a3c')
          g.save()
          g.globalAlpha = lit
          g.strokeStyle = '#ff5a3c'
          g.lineWidth = 3
          g.beginPath()
          g.roundRect(b.x - b.w / 2 - 3 + (calmOn() ? 0 : Math.sin(t * 60) * 5 * off(t, 0.42, 0.9)), b.y - b.h / 2 - 3, b.w + 6, b.h + 6, 8)
          g.stroke()
          g.restore()
          glowText(g, 'Goaded', b.x, b.y + b.h / 2 + 18, 20, '#ffb39e', pr(t, 0.5, 0.65) * off(t, 1.4, 1.75))
        }))
    case 'blessing':
      return beat('blessing', 2.8, (g, t, w, h) => {
        const m = middle()
        const a = pr(t, 0, 0.35) * off(t, 2.2, 2.7)
        const s = clamp(w / 1100, 0.45, 1.1)
        dim(g, w, h, 0.42 * a)
        puff(g, m.x, m.y, 330 * s, '#ffd98a', 0.55 * a)
        many(7, 13, (r, i) => {
          const d = Math.abs(i - 6)
          const wide = (26 + r() * 16) * s
          const high = (60 + r() * 110) * s * (1 - d / 11) * eOut(pr(t, 0.1 + d * 0.07, 0.75 + d * 0.07))
          const x = m.x + (i - 6) * 42 * s
          const y = m.y + 60 * s
          const l = g.createLinearGradient(0, y - high, 0, y)
          l.addColorStop(0, '#ffe9b0')
          l.addColorStop(1, '#a8772c22')
          g.save()
          g.globalAlpha = a
          g.fillStyle = l
          g.fillRect(x - wide / 2, y - high, wide, high)
          g.beginPath()
          if (i % 3) g.arc(x, y - high, wide * 0.42, Math.PI, 0)
          else for (const [px, py] of [[-wide / 2, 0], [0, -wide], [wide / 2, 0]]) g.lineTo(x + px, y - high + py)
          g.fill()
          g.restore()
        })
        const to = life()
        const go = eIO(pr(t, 1.75, 2.3))
        if (to) puff(g, lerp(m.x, to.x, go), lerp(m.y, to.y, go), 60, '#ffe3a0', pr(t, 1.6, 1.8) * off(t, 2.3, 2.7))
        glowText(g, 'The city’s blessing', m.x, m.y + 104 * s, 34 * s + 4, '#ffeec4', a * pr(t, 0.5, 0.8))
      })
    case 'speed': {
      const n = clamp(e.n ?? 1, 1, 4)
      return beat('speed', 2.4, (g, t, w, h) => {
        const b = life()
        const a = pr(t, 0, 0.2) * off(t, 2, 2.4)
        many(8, calmOn() ? 0 : 26, (r) => {
          const p = (r() + t * (1.3 + r())) % 1
          const y = r() * h
          const x = p * (w + 300) - 200
          streak(g, [[x, y], [x + 60 + r() * 150, y]], 1.4, '#ffd9a0', 0.45 * a * pr(t, 0.25, 0.9) * off(t, 1.2, 1.7))
        })
        if (!b) return
        const R = Math.max(b.w, b.h) * 0.6 + 8
        const full = lerp(n - 1, n, eOut(pr(t, 0.15, 0.95)))
        g.save()
        g.globalAlpha = a
        g.lineCap = 'round'
        for (let i = 0; i < 4; i++) {
          const s = Math.PI * (0.8 + i * 0.35) + 0.05
          const end = Math.PI * (1.15 + i * 0.35) - 0.05
          const f = clamp(full - i)
          g.lineWidth = 9
          g.strokeStyle = '#0009'
          g.beginPath()
          g.arc(b.x, b.y, R, s, end)
          g.stroke()
          if (!f) continue
          g.lineWidth = 6
          g.strokeStyle = ['#ffd98a', '#ffb555', '#ff8436', '#ff4327'][i]
          g.beginPath()
          g.arc(b.x, b.y, R, s, s + (end - s) * f)
          g.stroke()
        }
        g.restore()
        const q = Math.PI * (0.8 + full * 0.35)
        burst(g, 6, t - 0.92, b.x + Math.cos(q) * R, b.y + Math.sin(q) * R, sparks(20), ['#ffb555', '#ff4327'], { v: 230, z: 4 })
        // a panel at the top edge has its words below
        const above = b.y - R > 40
        glowText(g, n === 4 ? 'Max speed' : `Speed ${n}`, clamp(b.x, 70, w - 70), b.y + (above ? -R - 16 : R + 18), 24, '#ffd0a0', pr(t, 0.9, 1.05) * off(t, 1.9, 2.3))
      })
    }
    case 'door':
      return beat('door', 2.1, (g, t) =>
        each(ids, (b, u) => {
          const k = eIO(pr(t, 0.45, 1.15))
          const a = off(t, 1.7, 2.1)
          const [w, h] = [b.w / 2 - 2, b.h * 0.9]
          const lit = k * a
          g.save()
          g.translate(b.x, b.y - h / 2)
          g.globalAlpha = a
          g.fillStyle = '#060403'
          g.fillRect(0, 0, w, h)
          const l = g.createLinearGradient(0, 0, w, 0)
          l.addColorStop(0, '#fff2c8')
          l.addColorStop(1, '#d9902e')
          g.globalAlpha = lit
          g.fillStyle = l
          g.fillRect(0, 0, w, h)
          // the door turns on its right edge
          g.globalAlpha = a
          g.translate(w, 0)
          g.transform(-Math.cos(k * 1.25), -0.16 * Math.sin(k * 1.25), 0, 1, 0, 0)
          g.fillStyle = '#5b3a20'
          g.fillRect(0, 0, w, h)
          g.strokeStyle = '#2c190c'
          g.lineWidth = 2
          g.strokeRect(w * 0.12, h * 0.07, w * 0.76, h * 0.38)
          g.strokeRect(w * 0.12, h * 0.55, w * 0.76, h * 0.38)
          g.fillStyle = '#e0b557'
          g.beginPath()
          g.arc(w * 0.84, h / 2, 3.5 * u, 0, TAU)
          g.fill()
          g.restore()
          puff(g, b.x + w / 2, b.y, 90 * u, '#ffe0a0', 0.5 * lit)
          burst(g, 2, t - 0.18, b.x + w, b.y, sparks(7), ['#ffe6a8'], { v: 90, z: 3, life: 0.3 })
          glowText(g, 'Unlocked', b.x, b.y - b.h / 2 - 16, 20, '#ffe9bd', pr(t, 0.7, 0.9) * off(t, 1.6, 2))
        }))
    case 'explore':
      return beat('explore', 2.2, (g, t) =>
        each(ids, (b, u) => {
          const lib = zoneAt(owner, 'library')
          puff(g, b.x, b.y, 90 * u, '#a9d58c', 0.6 * hump(pr(t, 0, 0.5)) + 0.6 * hump(pr(t, 1.7, 2.2)))
          if (!lib) return
          const go = pr(t, 0.05, 0.75)
          for (let i = 0; i <= 22 * go; i++) {
            const at = arc(b, lib, i / 22, 90)
            g.save()
            g.globalAlpha = 0.9 * off(t, 1.8, 2.1)
            g.fillStyle = '#e9d59a'
            g.beginPath()
            g.arc(at.x, at.y, i % 2 ? 2.5 : 4, 0, TAU)
            g.fill()
            g.restore()
          }
          const at = arc(b, lib, go, 90)
          if (go < 1) puff(g, at.x, at.y, 40, '#ffc66b', 0.9)
          // the top card is lifted, and what it was worth comes back along the trail
          const c = shown(0.7)
          const up = eOut(pr(t, 0.7, 1.05))
          const way = lib.y > innerHeight / 2 ? -1 : 1
          if (up) cardBack(g, { x: lib.x, y: lib.y + way * c.h * 0.8 * up, ...c }, up * off(t, 1.5, 1.7), owner)
          const home = eIO(pr(t, 1.45, 1.9))
          const back = arc(lib, b, home, 90)
          if (home && home < 1) puff(g, back.x, back.y, 36, '#bfe8a0', 0.9)
        }))
    case 'prevent':
      return beat('prevent', 1.7, (g, t) => {
        const b = e.playerId ? life() : cardAt(ids[0])
        if (!b) return
        const R = Math.max(b.w, b.h) * 0.6 + 6
        const a = eOut(pr(t, 0, 0.2)) * off(t, 1.2, 1.7)
        const push = t > 0.2 ? hump(pr(t, 0.2, 0.6)) : 0
        puff(g, b.x, b.y, R * 1.6, '#ffe7a8', 0.45 * a)
        for (let i = 0; i < 3; i++) ring(g, b.x, b.y, R + i * 8 + push * (8 + i * 9), 4 - i, '#fff0c0', a * (1 - i * 0.28))
        burst(g, 3, t - 0.2, b.x, b.y - R, sparks(20), ['#fff0c0', '#ffd27a'], { v: 230, z: 4 })
        const above = b.y - R > 40
        glowText(g, `${e.text ?? 'Prevented'}${e.n ? ` ${e.n}` : ''}`, clamp(b.x, 80, innerWidth - 80), b.y + (above ? -R - 18 : R + 20), 22, '#fff0c8', pr(t, 0.25, 0.4) * off(t, 1.35, 1.7))
      })
    case 'combat':
      return beat('combat again', 2.2, (g, t, w, h) => {
        const m = middle()
        const s = clamp(w / 1100, 0.5, 1.15)
        const k = eOut(pr(t, 0.1, 0.42))
        const a = pr(t, 0.05, 0.2) * off(t, 1.7, 2.2)
        const turn = 0.75 + (t > 0.42 && !calmOn() ? Math.sin(t * 55) * 0.05 * off(t, 0.42, 0.8) : 0)
        dim(g, w, h, 0.45 * a)
        puff(g, m.x, m.y, 220 * s, '#ff7a3a', 0.5 * a * pr(t, 0.4, 0.5))
        for (const d of [-1, 1]) sword(g, m.x + d * lerp(300, 25, k) * s, m.y + lerp(-135, 10, k) * s, -d * turn, 1.15 * s, a)
        burst(g, 7, t - 0.42, m.x, m.y - 35 * s, sparks(34), ['#fff2c8', '#ffb04a'], { v: 420, z: 4, life: 0.7, grav: 260 })
        wave(g, t, 0.42, 0.9, m.x, m.y - 35 * s, 240 * s, '#ffcf8a')
        glowText(g, 'Attack again', m.x, m.y + 155 * s, 32, '#ffe0b0', a * pr(t, 0.55, 0.75))
      })
    case 'skip':
      return beat('skip turn', 2.1, (g, t, w, h) => {
        const m = middle()
        const half = Math.min(w * 0.45, 330)
        const a = pr(t, 0, 0.2)
        const cut = eIO(pr(t, 0.7, 1.35))
        dim(g, w, h, 0.4 * a * off(t, 1.2, 1.6))
        const EDGE = [[14, -40], [-10, -12], [12, 10], [-12, 40]]
        for (const s of [-1, 1]) {
          g.save()
          g.globalAlpha = a * off(t, 1, 1.5)
          g.translate(m.x + s * cut * 70, m.y + cut * cut * 120 * (s > 0 ? 1 : 0.7))
          g.rotate(s * cut * 0.35)
          g.beginPath()
          for (const [x, y] of [[s * half, -40], ...EDGE, [s * half, 40]]) g.lineTo(x, y)
          g.clip()
          const l = g.createLinearGradient(-half, 0, half, 0)
          for (const [at, c] of [[0, '#1f171000'], [0.2, '#1f1710'], [0.8, '#1f1710'], [1, '#1f171000']] as const) l.addColorStop(at, c)
          g.fillStyle = l
          g.fillRect(-half, -40, 2 * half, 80)
          g.fillStyle = '#d9a441'
          g.fillRect(-half * 0.75, -40, half * 1.5, 2)
          g.fillRect(-half * 0.75, 38, half * 1.5, 2)
          glowText(g, e.text ?? (yours ? 'Your turn' : `${name}’s turn`), 0, 0, 30, '#ffe9bd', a * off(t, 1, 1.5))
          g.restore()
        }
        streak(g, EDGE.map(([x, y]) => [m.x + x, m.y + y] as const), 3, '#fff2d0', hump(pr(t, 0.55, 0.95)))
        glowText(g, 'Skipped', m.x, m.y + 105, 28, '#cdbf9c', pr(t, 1, 1.2) * off(t, 1.7, 2.1))
      })
    case 'rewind':
      return beat('rewind', 2.3, (g, t, w, h) => {
        const m = middle()
        const a = pr(t, 0, 0.25) * off(t, 1.8, 2.3)
        const R = clamp(Math.min(w, h) * 0.16, 46, 92)
        for (let i = 0; i < (calmOn() ? 0 : 14); i++) {
          const x = w * (1 - ((t * 1.7 + i * 0.137) % 1))
          streak(g, [[x, (h * (i + 0.5)) / 14], [x + 130, (h * (i + 0.5)) / 14]], 1.5, '#bcd7ff', hump(pr(t, 0.1, 1.6)) * 0.5)
        }
        dim(g, w, h, 0.45 * a)
        puff(g, m.x, m.y, R * 2, '#8fb8ff', 0.35 * a)
        clock(g, m.x, m.y, R, -eIO(pr(t, 0.15, 1.55)) * TAU * 2.5, a)
        glowText(g, `Back to turn ${e.n}`, m.x, m.y + R + 34, 30, '#dbe8ff', a * pr(t, 1.3, 1.55))
      })
    case 'level':
      return levelBeat(ids[0], e.n ?? 1)
    case 'suspend': {
      const last = !e.n
      return beat(last ? 'suspend last' : 'suspend', last ? 1.8 : 1.3, (g, t) => {
        const b = zoneAt(owner, 'exile') ?? life()
        if (!b) return
        const c = shown(0.9)
        const x = clamp(b.x + (b.x < innerWidth / 2 ? 1 : -1) * c.w * 1.1, c.w, innerWidth - c.w)
        const y = clamp(b.y, c.h * 0.7, innerHeight - c.h * 0.7)
        const a = pr(t, 0, 0.2) * off(t, last ? 1.4 : 0.95, last ? 1.8 : 1.3)
        puff(g, x, y, c.w * 1.3, '#9fc7ff', (0.4 + 0.5 * Number(last) * pr(t, 0.4, 0.6)) * a)
        cardPicture(g, { x, y, ...c }, img, 0, a * 0.9)
        clock(g, x, y, c.w * 0.36, (eOut(pr(t, 0.3, 0.5)) * TAU) / 6, a * 0.92)
        glowText(g, last ? 'Ready' : String(e.n), x, y - c.h / 2 - 14, 24, '#cfe0ff', a)
        if (last) wave(g, t, 0.45, 1, x, y, c.w * 1.6, '#cfe0ff')
      })
    }
    case 'ninja':
      return beat('ninja', 1.4, (g, t) =>
        each(ids, (b, u, id) => {
          many(hash(id), 22, (r) => {
            const q = r() * TAU
            const k = eOut(pr(t, 0, 0.6)) * r() * 1.3
            puff(g, b.x + Math.cos(q) * 78 * u * k, b.y + Math.sin(q) * 70 * u * k, (30 + r() * 34) * u, '#3a3246', 0.8 * pr(t, 0, 0.12) * off(t, 0.4, 1.1), true)
          })
          for (const d of [-1, 1]) {
            const k = pr(t, 0.42, 0.59)
            if (k) streak(g, [[b.x - 60 * d * u, b.y - 60 * u], [lerp(b.x - 60 * d * u, b.x + 60 * d * u, k), lerp(b.y - 60 * u, b.y + 60 * u, k)]], 4, '#e6d2ff', off(t, 0.6, 0.9))
          }
        }))
    case 'cycle':
      return beat('cycle', 1.6, (g, t) => {
        const b = hand()
        if (!b) return
        const c = shown()
        const x = clamp(b.x, c.w * 1.4, innerWidth - c.w * 1.4)
        const y = b.y > innerHeight / 2 ? b.y - b.h / 2 - c.h * 0.8 : b.y + b.h / 2 + c.h * 0.8
        const k = eIO(pr(t, 0.15, 1.05))
        const a = pr(t, 0, 0.15) * off(t, 1.2, 1.55)
        puff(g, x, y, c.w * 1.5, '#9fe8d0', 0.4 * a * hump(k))
        for (const z of [0, Math.PI]) {
          const q = k * Math.PI + z
          const s = 0.75 + 0.3 * Math.max(0, Math.cos(q))
          const at = { x: x - Math.sin(q) * c.w * 1.1, y: y + Math.sin(q) * 16, w: c.w * s, h: c.h * s }
          // the old card goes round and away, the back of the new one comes in its place
          if (z) cardBack(g, at, a * pr(k, 0.35, 0.7), owner)
          else cardPicture(g, at, img, 0, a * (1 - pr(k, 0.35, 0.7)))
        }
      })
    case 'convoke':
      return beat('convoke', 2, (g, t) => {
        const top = document.querySelector<HTMLElement>('[data-stack-id]')?.dataset.stackId
        const to = (top && stackAt(top)) || middle()
        ids.slice(0, 8).forEach((id, i) => {
          const b = cardAt(id)
          const k = eOut(pr(t, 0.1 + i * 0.12, 0.55 + i * 0.12))
          if (!b || !k) return
          const p: P2[] = []
          for (let j = 0; j <= 16; j++) {
            const q = (j / 16) * k
            p.push([lerp(b.x, to.x, q) + Math.sin(q * 9 + t * 6 + i) * 7 * hump(q), lerp(b.y, to.y, q)])
          }
          streak(g, p, 3.5, ['#fff0c0', '#c5f0a0', '#a8dcff'][i % 3], off(t, 1.2, 1.6))
          puff(g, b.x, b.y, 80 * unit(b), '#fff0c0', 0.5 * hump(pr(t, i * 0.12, 0.8 + i * 0.12)))
        })
        puff(g, to.x, to.y, 90, '#fff0c0', 0.7 * pr(t, 0.3, 1.2) * off(t, 1.3, 1.8))
        wave(g, t, 1.2, 1.7, to.x, to.y, 130, '#fff0c0')
      })
    case 'target':
      // a card in a window or a hand has no place on the table: nothing is drawn there
      return beat('target', 0.9, (g, t) => {
        const b = e.playerId ? life() : cardAt(ids[0])
        if (!b) return
        const k = pr(t, 0, 0.22)
        const s = lerp(1.6, 1, eOut(k))
        const [x, y] = [(b.w / 2 + 6) * s, (b.h / 2 + 6) * s]
        const arm = Math.min(x, y) * 0.45
        g.save()
        g.translate(b.x, b.y)
        g.globalAlpha = k * off(t, 0.6, 0.85)
        g.strokeStyle = '#ffb090'
        g.lineWidth = 3
        for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          g.beginPath()
          g.moveTo(i * x, j * (y - arm))
          g.lineTo(i * x, j * y)
          g.lineTo(i * (x - arm), j * y)
          g.stroke()
        }
        g.restore()
        puff(g, b.x, b.y, Math.max(b.w, b.h), '#ff8a5c', 0.4 * hump(pr(t, 0.15, 0.7)))
      })
    case 'regrow':
      return beat('regrow', 1.6, (g, t) => {
        const from = zoneAt(owner, 'graveyard')
        const to = hand()
        if (!from || !to) return
        const c = shown(0.85)
        const k = eIO(pr(t, 0.2, 0.95))
        const at = (q: number) => arc(from, { x: to.x, y: clamp(to.y, 0, innerHeight - c.h * 0.4) }, q, 90)
        puff(g, from.x, from.y, 70, '#a9e88c', 0.7 * hump(pr(t, 0, 0.8)))
        for (let i = 1; i < 7 && k > 0 && k < 1; i++) {
          const p = at(Math.max(0, k - i * 0.05))
          puff(g, p.x, p.y, 20 - i * 2, '#c8ffa8', 0.5)
        }
        const p = at(k)
        puff(g, p.x, p.y, c.w, '#a9e88c', 0.6 * off(t, 0.95, 1.4))
        cardPicture(g, { ...p, ...c }, img, 0, pr(t, 0, 0.15) * off(t, 1, 1.3))
      })
    case 'graveExiled':
      return beat('grave exiled', 1.6, (g, t) => {
        const b = zoneAt(owner, 'graveyard')
        if (!b) return
        const c = shown(0.55)
        const n = Math.min(9, e.n ?? 1)
        puff(g, b.x, b.y, 110, '#8a5cff', 0.6 * hump(pr(t, 0, 1.5)))
        ring(g, b.x, b.y, 24 + 34 * hump(pr(t, 0.2, 1.25)), 3, '#c7a4ff', hump(pr(t, 0.05, 1.4)))
        for (let i = 0; i < n; i++) {
          const p = pr(t, 0.15 + i * 0.07, 0.7 + i * 0.07)
          if (p <= 0 || p >= 1) continue
          const q = (i * TAU) / n + p * 5
          const R = 95 * (1 - eIn(p))
          g.save()
          g.translate(b.x + Math.cos(q) * R, b.y + Math.sin(q) * R * 0.8)
          g.rotate(q)
          cardBack(g, { x: 0, y: 0, w: c.w * (1 - p * 0.8), h: c.h * (1 - p * 0.8) }, 1 - p * p, owner)
          g.restore()
        }
      })
  }
  return null
}

/** a Class, or a creature that levels up, climbs one step */
export function levelBeat(id: string, level: number): Beat {
  return beat('level', 1.9, (g, t) =>
    each([id], (b, u) => {
      const a = off(t, 1.5, 1.9)
      puff(g, b.x, b.y, 95 * u, '#9fd3f2', 0.6 * hump(pr(t, 0.4, 1.4)))
      const steps = Math.max(3, Math.min(5, level))
      for (let i = 0; i < steps; i++) {
        const fresh = i === level - 1
        const on = i < level - 1 || (fresh && t > 0.5)
        const x = b.x + b.w / 2 + 14 * u
        const y = b.y + b.h * 0.34 - i * 26 * u
        g.save()
        g.globalAlpha = a * pr(t, 0, 0.2)
        g.fillStyle = on ? '#ffe0a0' : '#2a2119'
        g.strokeStyle = '#d9a441'
        g.lineWidth = 1.5
        g.beginPath()
        for (const [px, py] of [[-9, 6], [0, -4], [9, 6], [9, 13], [0, 3], [-9, 13]]) g.lineTo(x + px * u, y + py * u)
        g.closePath()
        g.fill()
        g.stroke()
        g.restore()
        if (fresh) puff(g, x, y, 34 * u, '#ffe0a0', a * hump(pr(t, 0.5, 0.75)))
      }
      for (const d of [0, 0.14]) ring(g, b.x, lerp(b.y + b.h * 0.45, b.y - b.h * 0.5, pr(t, 0.45 + d, 1.05 + d)), b.w * 0.62, 2.5, '#cfeaff', hump(pr(t, 0.45 + d, 1.05 + d)), 0.22)
      glowText(g, `Level ${level}`, b.x, b.y - b.h / 2 - 16, 20, '#dff2ff', pr(t, 0.75, 0.9) * off(t, 1.4, 1.8))
    }))
}

/** a stun counter: a spark hits, and stars go round over the card */
export const stunBeat = (id: string): Beat =>
  beat('stun', 1.7, (g, t) =>
    each([id], (b, u) => {
      const a = pr(t, 0.3, 0.45) * off(t, 1.3, 1.7)
      if (t < 0.3) puff(g, b.x, lerp(b.y - b.h * 1.4, b.y - b.h * 0.3, eIn(pr(t, 0, 0.3))), 40 * u, '#8fb8ff', 0.9)
      puff(g, b.x, b.y, 90 * u, '#8fb8ff', t > 0.3 ? 0.6 * off(t, 0.3, 0.8) : 0)
      wave(g, t, 0.3, 0.65, b.x, b.y, 80 * u, '#cfe0ff')
      for (let i = 0; i < 4; i++) {
        const q = t * (calmOn() ? 1.5 : 4.5) + (i * TAU) / 4
        const f = 0.65 + 0.35 * Math.sin(q)
        star(g, b.x + Math.cos(q) * b.w * 0.5, b.y - b.h * 0.42 + Math.sin(q) * 12 * u, 13 * u * f, '#ffe9a4', a * f)
      }
    }))

/** rad counters: a sign of radiation glows over the player */
export const radBeat = (life: At, count: number): Beat =>
  beat('rad', 1.8, (g, t) => {
    const b = life()
    if (!b) return
    const R = Math.max(b.w, b.h) * 0.5
    const f = calmOn() ? 0.8 : 0.8 + 0.2 * Math.sin(t * 17) * Math.sin(t * 11)
    const a = pr(t, 0, 0.25) * off(t, 1.35, 1.8)
    puff(g, b.x, b.y, R * 2.1, '#8dff3a', 0.55 * a * f)
    g.save()
    g.globalAlpha = a * f
    g.translate(b.x, b.y)
    g.rotate(t * 0.7)
    g.fillStyle = '#c8ff4a'
    for (let i = 0; i < 3; i++) {
      g.beginPath()
      g.arc(0, 0, R, (i * TAU) / 3 - 0.5, (i * TAU) / 3 + 0.5)
      g.arc(0, 0, R * 0.3, (i * TAU) / 3 + 0.5, (i * TAU) / 3 - 0.5, true)
      g.fill()
    }
    g.beginPath()
    g.arc(0, 0, R * 0.17, 0, TAU)
    g.fill()
    g.restore()
    many(12, sparks(18), (r) => {
      const p = (t * (0.5 + r()) + r()) % 1
      puff(g, b.x + (r() - 0.5) * R * 2, b.y + R - p * R * 2.3, 6, '#c8ff4a', a * (1 - p))
    })
    glowText(g, `${count} rad`, b.x, b.y + R + 18, 20, '#dcff9a', a * pr(t, 0.3, 0.5))
  })

/** Treasures: one shine runs over each new token */
export const glintBeat = (ids: string[]): Beat =>
  beat('glint', 1, (g, t) =>
    each(ids, (b) => {
      const k = pr(t, 0.2, 0.62)
      puff(g, b.x, b.y, b.w * 0.8, '#ffd766', 0.35 * hump(pr(t, 0, 0.9)))
      if (k <= 0 || k >= 1) return
      g.save()
      g.beginPath()
      g.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 6)
      g.clip()
      const x = lerp(b.x - b.w, b.x + b.w, k)
      streak(g, [[x - b.w * 0.2, b.y + b.h * 0.6], [x + b.w * 0.2, b.y - b.h * 0.6]], b.w * 0.12, '#fff6d0', 0.55 * hump(k))
      g.restore()
    }))

/** a spell cast out of a graveyard: pale fire on the pile, and round the card as it is shown */
export const graveCastBeat = (pile: At, over: Spot): Beat =>
  beat('grave cast', 1.7, (g, t) => {
    const b = pile()
    const cold = (x: number, y: number, r: number, a: number, seed: number) =>
      many(seed, sparks(24), (r1) => {
        const p = (t * (0.7 + r1() * 0.6) + r1()) % 1
        puff(g, x + (r1() - 0.5) * r * 1.6 * (1 - p * 0.4), y - p * r * 1.6, r * 0.34 * (1 - p * 0.7), ['#5ff0c0', '#2fae9a', '#b7ffe6'][Math.floor(r1() * 3)], a * (1 - p))
      })
    if (b) cold(b.x, b.y + b.h * 0.3, clamp(b.w * 0.6, 30, 60), pr(t, 0, 0.3) * off(t, 0.8, 1.3), 5)
    cold(over.x, over.y + over.h * 0.5, over.w * 0.6, 0.8 * pr(t, 0.25, 0.5) * off(t, 0.8, 1.2), 8)
  })

/** a permanent goes into its owner's library: it turns face down and slides into the pile */
export const tuckBeat = (from: Spot, img: Img, owner: string): Beat =>
  beat('tuck', 1.4, (g, t) => {
    const to = zoneAt(owner, 'library')
    if (!to) return
    const k = eIO(pr(t, 0.1, 0.85))
    const turn = Math.cos(Math.PI * pr(t, 0.25, 0.6))
    const w = lerp(from.w, Math.min(from.w, Math.max(to.w, 40)), k)
    const at = { ...arc(from, to, k, 60), w: Math.max(2, w * Math.abs(turn)), h: (w * from.h) / from.w }
    const a = off(t, 0.85, 1)
    if (turn > 0) cardPicture(g, at, img, 0, a)
    else cardBack(g, at, a, owner)
    if (t > 0.9) ring(g, to.x, to.y, Math.max(to.w, to.h) * 0.6 + 34 * pr(t, 0.9, 1.35), 2.5, '#ffe0a0', off(t, 0.9, 1.35))
  })

/** a player goes into the next room of a dungeon: a light moves over a small map */
export const roomBeat = (room: string, first: boolean): Beat =>
  beat('room', 2.4, (g, t, w, h) => {
    const m = middle()
    const s = clamp(Math.min(w / 700, h / 620), 0.5, 1)
    const a = pr(t, 0, 0.3) * off(t, 2, 2.4)
    const ROOMS = [[0, -130], [-90, -45], [90, -45], [-90, 50], [90, 50], [0, 135]].map(([x, y]) => [m.x + x * s, m.y - 10 + y * s])
    dim(g, w, h, 0.6 * a)
    g.save()
    g.globalAlpha = a
    g.strokeStyle = '#b99a63'
    g.lineWidth = 3
    g.setLineDash([7, 8])
    for (const [i, j] of [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5]]) {
      g.beginPath()
      g.moveTo(ROOMS[i][0], ROOMS[i][1])
      g.lineTo(ROOMS[j][0], ROOMS[j][1])
      g.stroke()
    }
    g.setLineDash([])
    const k = eIO(pr(t, 0.45, 1.3))
    const [a0, b0] = first ? [[ROOMS[0][0], ROOMS[0][1] - 70 * s], ROOMS[0]] : [ROOMS[0], ROOMS[2]]
    ROOMS.forEach(([x, y], i) => {
      const goal = i === (first ? 0 : 2)
      const on = (goal && k > 0.95) || (!first && i === 0)
      if (goal) puff(g, x, y, 95 * s, '#ffb555', 0.7 * pr(t, 1.25, 1.45))
      g.fillStyle = on ? '#7a5526' : '#2a2119'
      g.strokeStyle = on ? '#ffd98a' : '#7d6a48'
      g.beginPath()
      g.roundRect(x - 52 * s, y - 24 * s, 104 * s, 48 * s, 8)
      g.fill()
      g.stroke()
      g.fillStyle = on ? '#ffe9bd' : '#8f7c58'
      g.beginPath()
      g.moveTo(x - 9 * s, y + 15 * s)
      g.arc(x, y - 4 * s, 9 * s, Math.PI, 0)
      g.lineTo(x + 9 * s, y + 15 * s)
      g.fill()
    })
    const [x, y] = [lerp(a0[0], b0[0], k), lerp(a0[1], b0[1], k) - 8 * Math.abs(Math.sin(k * Math.PI * 3))]
    puff(g, x, y, 40 * s, '#fff0c0', 0.9 * a)
    g.fillStyle = '#fff6dc'
    g.beginPath()
    g.arc(x, y, 8 * s, 0, TAU)
    g.fill()
    g.restore()
    glowText(g, room, m.x, m.y + 190 * s, 28, '#ffe9bd', a * pr(t, 1.2, 1.45))
  })
