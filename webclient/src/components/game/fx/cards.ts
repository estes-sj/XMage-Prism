import { TAU, clamp, eBack, eIn, eOut, lerp, pr, seeded } from '../intro/kit'
import type { FxEvent } from '../../../lib/fx/diff'
import type { Beat } from './runner'
import { MOTES, embers, glow, glowText, hash, ring } from './paint'
import { cardAt, middle, squash, zoneAt, type Spot } from './where'

/**
 * What a card does on the battlefield: how a creature hits, lands, comes back, holds, wakes and changes size. Drawn on
 * the shared canvas, so each plays on the flat board and the 3D table alike.
 */
type G = CanvasRenderingContext2D
type P = { x: number; y: number }

/** specks thrown out from a point, `u` from 0 to 1 */
function burst(g: G, p: P, seed: number, u: number, n: number, color: string, reach: number, { flat = 1, fall = 0, size = 4 } = {}) {
  if (u <= 0 || u >= 1) return
  const rnd = seeded(seed)
  g.fillStyle = color
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU
    const d = reach * (0.3 + 0.7 * rnd()) * eOut(u)
    g.globalAlpha = 1 - u
    g.beginPath()
    g.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * flat + fall * u * u, (1 + rnd() * size) * (1 - u * 0.6), 0, TAU)
    g.fill()
  }
  g.globalAlpha = 1
}

/** lights that fly from round `a` to `b`, one after another, from `start` s */
function stream(g: G, a: Spot, b: P, seed: number, t: number, start: number, n: number, color: string, gap = 0.03, lasts = 0.8) {
  const rnd = seeded(seed)
  g.fillStyle = color
  for (let i = 0; i < n; i++) {
    const ox = (rnd() - 0.5) * a.w * 0.6
    const oy = (rnd() - 0.5) * a.h * 0.6
    const lift = 20 + rnd() * 70
    const r = 2 + rnd() * 2.5
    const u = pr(t, start + i * gap, start + i * gap + lasts)
    if (u <= 0 || u >= 1) continue
    const e = u * u * (3 - 2 * u)
    g.globalAlpha = Math.min(1, u * 5, (1 - u) * 5)
    g.beginPath()
    g.arc(lerp(a.x + ox, b.x, e), lerp(a.y + oy, b.y, e) - Math.sin(Math.PI * e) * lift, r, 0, TAU)
    g.fill()
  }
  g.globalAlpha = 1
}

/** keeps what `f` draws inside the card */
function inside(g: G, b: Spot, f: () => void) {
  g.save()
  g.beginPath()
  g.rect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h)
  g.clip()
  f()
  g.restore()
}

/** a band of light that runs across a card */
function glint(g: G, b: Spot, u: number, alpha = 0.8, color = '255,255,255') {
  if (u <= 0 || u >= 1) return
  inside(g, b, () => {
    const x = b.x - b.w + 2 * b.w * u
    const l = g.createLinearGradient(x - b.w * 0.3, b.y, x + b.w * 0.3, b.y + b.w * 0.15)
    l.addColorStop(0, `rgba(${color},0)`)
    l.addColorStop(0.5, `rgba(${color},${alpha})`)
    l.addColorStop(1, `rgba(${color},0)`)
    g.fillStyle = l
    g.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h)
  })
}

/** a cut drawn across a card from corner to corner */
function cut(g: G, b: Spot, u: number, color: string, glowing: string) {
  if (u <= 0 || u >= 1) return
  const l = Math.min(b.w, b.h) * 1.4
  const e = Math.min(1, u * 2.4)
  g.save()
  g.globalAlpha = u < 0.5 ? 1 : 2 * (1 - u)
  g.strokeStyle = color
  g.shadowColor = glowing
  g.shadowBlur = 14
  g.lineCap = 'round'
  g.lineWidth = 5 * (1 - u) + 1
  g.beginPath()
  g.moveTo(b.x + l / 2, b.y - l / 2)
  g.lineTo(b.x + l / 2 - l * e, b.y - l / 2 + l * e)
  g.stroke()
  g.restore()
}

/** green veins that spread from the bite */
function veins(g: G, b: Spot, seed: number, u: number) {
  if (u <= 0 || u >= 1) return
  const rnd = seeded(seed)
  inside(g, b, () => {
    g.fillStyle = '#16210a'
    g.globalAlpha = 0.55 * Math.min(1, u * 1.6) * (u < 0.7 ? 1 : (1 - u) / 0.3)
    g.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h)
    g.globalAlpha = u < 0.7 ? 1 : (1 - u) / 0.3
    g.strokeStyle = '#9ccc3c'
    g.shadowColor = '#5f8a12'
    g.shadowBlur = 8
    g.lineWidth = Math.max(1.4, b.w * 0.02)
    const shown = Math.floor(14 * Math.min(1, u * 1.8))
    for (let v = 0; v < 9; v++) {
      let a = v * 0.7 + rnd() * 0.5
      let x = b.x - b.w * 0.4
      let y = b.y
      g.beginPath()
      g.moveTo(x, y)
      for (let i = 0; i < 14; i++) {
        a += (rnd() - 0.5) * 1.1
        x += Math.cos(a) * b.w * 0.09
        y += Math.sin(a) * b.w * 0.09
        if (i < shown) g.lineTo(x, y)
      }
      g.stroke()
    }
  })
}

const fadeOut = (t: number, from: number, to: number) => 1 - pr(t, from, to)

export type Strike = Extract<FxEvent, { kind: 'strike' }>

/**
 * What the attackers' keywords add to a strike, timed to each hit: `gap` between hits and `impact` in a lunge are the
 * strike's own, in seconds. `at` finds a creature or a player where it was as the damage was dealt.
 */
export function keywordBeat(e: Strike, at: (id: string) => Spot | null, gap: number, impact: number): Beat | null {
  const shown = e.hits.flatMap((hit, i) => {
    const how = e.how?.[hit.attacker]
    const to = at(hit.target)
    return how && to ? [{ ...hit, ...how, to, on: i * gap + impact, seed: hash(hit.attacker) }] : []
  })
  if (!shown.length) return null
  return {
    name: `keywords ${[...new Set(shown.flatMap((s) => [s.first && 'first', s.trample && 'trample', s.lifelink && 'lifelink', s.deathtouch && 'deathtouch'].filter(Boolean)))].join(' ')}`,
    dur: shown.at(-1)!.on + 1.8,
    draw(g, t) {
      for (const s of shown) {
        const u = t - s.on
        if (u <= 0) continue
        if (s.first) {
          cut(g, s.to, pr(u, 0, 0.42), '#f4f8ff', '#bcd4ff')
          burst(g, s.to, s.seed, pr(u, 0.05, 0.6), 14, '#e9f1ff', s.to.w * 0.8)
        }
        if (s.deathtouch) veins(g, s.to, s.seed, pr(u, 0, 1.3))
        if (s.trample) {
          // the shock carries on through the blocker to the player behind it
          const b = at(s.trample)
          burst(g, s.to, s.seed, pr(u, 0, 0.7), 26, '#ffd58a', s.to.w)
          const v = pr(u, 0.05, 0.42)
          if (b && v > 0 && v < 1) {
            const dir = Math.atan2(b.y - s.to.y, b.x - s.to.x)
            g.strokeStyle = '#ffb35a'
            g.lineCap = 'round'
            for (let i = 0; i < 4; i++) {
              g.globalAlpha = (1 - i / 4) * 0.9
              g.lineWidth = 8 - i * 2
              g.beginPath()
              g.arc(lerp(s.to.x, b.x, v) - Math.cos(dir) * (46 + i * 16), lerp(s.to.y, b.y, v) - Math.sin(dir) * (46 + i * 16), 46, dir - 0.75, dir + 0.75)
              g.stroke()
            }
            g.globalAlpha = 1
          }
          if (b) burst(g, b, s.seed + 1, pr(u, 0.4, 1.1), 20, '#ff8a5a', 70)
        }
        if (s.lifelink) {
          const b = at(s.lifelink)
          ring(g, s.to.x, s.to.y, 60 * eOut(pr(u, 0, 0.5)), 3, '#fff1c4', 1 - pr(u, 0, 0.5), squash())
          if (b) {
            stream(g, s.to, b, s.seed + 2, u, 0.12, 26, '#ffe08a')
            glow(g, b.x, b.y, 60, 'rgba(255,224,138,.8)', 0.7 * Math.sin(Math.PI * pr(u, 0.8, 1.7)))
          }
        }
      }
    },
  }
}

/** a creature of 7 power or more lands: a shadow grows under it, then a slam and dust. `land` s into the beat it is down. */
export const SLAM_S = 0.62
export function slamBeat(id: string): Beat {
  const seed = hash(id)
  return {
    name: 'slam',
    dur: SLAM_S + 0.9,
    draw(g, t) {
      const b = cardAt(id)
      if (!b) return
      const u = t / SLAM_S
      if (u < 1) {
        g.save()
        g.translate(b.x, b.y + b.h * 0.1)
        g.scale(1, 0.9)
        glow(g, 0, 0, b.w * (0.3 + 0.7 * u), 'rgba(0,0,0,.85)', u)
        g.restore()
        return
      }
      const v = pr(t, SLAM_S, SLAM_S + 0.75)
      const foot = { x: b.x, y: b.y + b.h * 0.35 }
      ring(g, foot.x, foot.y, b.w * (0.5 + 1.3 * eOut(v)), 6 * (1 - v) + 1, '#d9c7a0', 1 - v, 0.34)
      burst(g, foot, seed, v, 50, '#b9a883', b.w * 1.6, { flat: 0.35, size: 6 })
    },
  }
}

/** cold light climbs out of a graveyard to the permanent it gives back */
export function risenBeat(id: string, owner: string): Beat {
  const seed = hash(id)
  let from = zoneAt(owner, 'graveyard')
  return {
    name: 'risen',
    dur: 1.7,
    draw(g, t) {
      from = zoneAt(owner, 'graveyard') ?? from
      const b = cardAt(id)
      if (from) ring(g, from.x, from.y, 14 + 36 * eOut(pr(t, 0, 0.6)), 3, '#8fb8a8', 1 - pr(t, 0, 0.6), squash())
      if (from && b) stream(g, from, b, seed, t, 0.05, 24, '#9fd6c0', 0.03, 0.75)
      if (!b) return
      const v = pr(t, 1, 1.6)
      ring(g, b.x, b.y, b.w * (0.5 + 0.6 * eOut(v)), 3, '#e9c46a', v > 0 ? 1 - v : 0, squash())
      burst(g, b, seed + 1, v, 14, '#e9c46a', b.w)
    },
  }
}

/** a blow that should have killed glances off: a steel ring, a glint and sparks */
export function holdBeat(id: string): Beat {
  const seed = hash(id)
  return {
    name: 'hold',
    dur: 1.1,
    draw(g, t) {
      const b = cardAt(id)
      if (!b) return
      cut(g, b, pr(t, 0, 0.3), '#e2b4ff', '#c96bff')
      const v = pr(t, 0.18, 0.75)
      ring(g, b.x, b.y, b.w * (0.5 + 0.5 * eOut(v)), 4, '#dfe8f2', v > 0 ? 1 - v : 0, squash())
      glint(g, b, pr(t, 0.2, 0.8))
      burst(g, { x: b.x + b.w * 0.3, y: b.y - b.h * 0.2 }, seed, pr(t, 0.18, 1), 30, '#ffe2a0', b.w, { fall: 50 })
    },
  }
}

/** loyalty gathers into a planeswalker as lights, or is spent and leaves it */
export function loyaltyBeat(id: string, delta: number): Beat {
  const seed = hash(id)
  const n = clamp(Math.abs(delta) * 2 + 2, 4, 18)
  return {
    name: `loyalty ${delta > 0 ? 'up' : 'down'}`,
    dur: 1.2,
    draw(g, t) {
      const b = cardAt(id)
      if (!b) return
      const gem = { x: b.x + b.w * 0.38, y: b.y + b.h * 0.41 }
      g.save()
      g.fillStyle = delta > 0 ? '#a9d6ff' : '#8cc6ff'
      g.shadowColor = '#4fa3ff'
      g.shadowBlur = 10
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + (delta > 0 ? t * 4 : 0)
        const out = { x: b.x + Math.cos(a) * b.w * 0.8, y: b.y + Math.sin(a) * b.w * 0.8 * (delta > 0 ? 1 : 1.3) }
        const e = delta > 0 ? eIn(pr(t, 0.45, 0.85)) : 1 - eOut(pr(t, i * 0.02, i * 0.02 + 0.8))
        const alpha = delta > 0 ? Math.min(1, t * 5) * (t < 0.85 ? 1 : 0) : e
        if (alpha <= 0) continue
        g.globalAlpha = alpha
        g.beginPath()
        g.arc(lerp(out.x, gem.x, e), lerp(out.y, gem.y, e), 4 - 1.5 * e, 0, TAU)
        g.fill()
      }
      g.restore()
      if (delta > 0) burst(g, gem, seed, pr(t, 0.85, 1.2), 12, '#8cc6ff', 40)
    },
  }
}

/** the summoning glass breaks off creatures that are ready now */
export function wakeBeat(ids: string[]): Beat {
  const shown = ids.slice(0, 16)
  return {
    name: `wake ${ids.length}`,
    dur: 1.1,
    draw(g, t) {
      for (const [n, id] of shown.entries()) {
        const b = cardAt(id)
        if (!b) continue
        const rnd = seeded(hash(id))
        const u = pr(t, n * 0.04, n * 0.04 + 0.8)
        if (u <= 0 || u >= 1) continue
        glow(g, b.x, b.y, b.w * 0.8, 'rgba(255,236,190,.7)', 0.5 * (1 - u))
        g.globalAlpha = 1 - u
        for (let i = 0; i < 14; i++) {
          const x = b.x + (rnd() - 0.5) * b.w * 0.7 + (rnd() - 0.5) * 60 * u
          const y = b.y + (rnd() - 0.5) * b.h * 0.6 - 26 * rnd() * u + 90 * u * u
          const s = 2 + rnd() * 5
          const a = rnd() * TAU + u * 6 * (rnd() - 0.5)
          g.fillStyle = i % 2 ? '#dff1ff' : '#8fc4e8'
          g.beginPath()
          for (let k = 0; k < 3; k++) g.lineTo(x + Math.cos(a + (k * TAU) / 3) * s, y + Math.sin(a + (k * TAU) / 3) * s)
          g.fill()
        }
        g.globalAlpha = 1
      }
    },
  }
}

/** the light behind a creature that grows, the shade over one that shrinks; the card itself swells or sags */
export function sizeBeat(changes: { id: string; delta: number }[]): Beat {
  const shown = changes.slice(0, 16)
  return {
    name: `size ${shown[0].delta > 0 ? 'up' : 'down'}`,
    dur: 0.9,
    draw(g, t) {
      for (const { id, delta } of shown) {
        const b = cardAt(id)
        if (!b) continue
        const u = pr(t, 0, 0.8)
        if (delta > 0) {
          ring(g, b.x, b.y, b.w * (0.45 + 0.45 * eOut(u)), 3, '#b9f0a8', 1 - u, squash())
          embers(g, b, hash(id), 0, t, 8, ['#d6ffc4', '#8fd07a', '#4c7a44'])
        } else glow(g, b.x, b.y, b.w * 0.8, 'rgba(60,10,20,.9)', 0.7 * Math.sin(Math.PI * u))
      }
    },
  }
}

/** a Treasure bursts into coins that fly to its owner's mana, a Clue flashes open, Food crumbles into warm crumbs */
const CRACKS: Record<string, { color: string; to: 'mana' | 'library' | 'life' }> = { Treasure: { color: '#ffd766', to: 'mana' }, Clue: { color: '#bfe0ff', to: 'library' }, Food: { color: '#f0b070', to: 'life' } }
export const cracks = (name: string) => CRACKS[name] ?? null

export function crackBeat(id: string, name: string, spot: Spot, goal: () => P | null): Beat {
  const seed = hash(id)
  const { color } = CRACKS[name]
  return {
    name: `crack ${name.toLowerCase()}`,
    dur: 1.6,
    draw(g, t) {
      const to = goal()
      glow(g, spot.x, spot.y, spot.w * 0.9, color, 1 - pr(t, 0, 0.35))
      burst(g, spot, seed, pr(t, 0, 0.7), name === 'Clue' ? 12 : 22, color, spot.w * 0.9, { fall: name === 'Clue' ? 0 : 50, size: name === 'Treasure' ? 5 : 3 })
      if (!to) return
      stream(g, spot, to, seed + 1, t, 0.15, name === 'Treasure' ? 7 : 5, color, 0.05)
      const v = pr(t, 1, 1.5)
      ring(g, to.x, to.y, 8 + 26 * eOut(v), 3, color, v > 0 ? 1 - v : 0)
    },
  }
}

/** a faint light crosses a commander as it arrives */
export const gleamBeat = (id: string, delay: number): Beat => ({
  name: 'gleam',
  dur: 1.1,
  delay,
  draw(g, t) {
    const b = cardAt(id)
    if (b) glint(g, b, t / 1.1, 0.45, '255,226,150')
  },
})

/** frost creeps in from the edges of permanents that stayed tapped; the card keeps a rim of it until it untaps */
export function frostBeat(ids: string[]): Beat {
  const shown = ids.slice(0, 12)
  return {
    name: `frost ${ids.length}`,
    dur: 1.3,
    draw(g, t) {
      for (const id of shown) {
        const b = cardAt(id)
        if (!b) continue
        const u = pr(t, 0, 1)
        const rnd = seeded(hash(id))
        inside(g, b, () => {
          g.strokeStyle = '#d9f1ff'
          g.lineWidth = 1.2
          g.globalAlpha = Math.min(1, u * 4) * fadeOut(t, 0.9, 1.3)
          for (let i = 0; i < 26; i++) {
            const side = i % 4
            const s = rnd() - 0.5
            const x = b.x + (side < 2 ? s * b.w : (side - 2.5) * b.w)
            const y = b.y + (side < 2 ? (side - 0.5) * b.h : s * b.h)
            const a = Math.atan2(b.y - y, b.x - x) + (rnd() - 0.5) * 0.9
            const l = b.w * (0.12 + 0.2 * rnd()) * eOut(u)
            g.beginPath()
            g.moveTo(x, y)
            g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
            g.stroke()
          }
        })
      }
    },
  }
}

/** another turn for the same player: an hourglass turns over in the middle of the table */
export function extraTurnBeat(label: string): Beat {
  return {
    name: 'extra turn',
    dur: 2.1,
    draw(g, t) {
      const m = middle()
      const alpha = pr(t, 0, 0.25) * fadeOut(t, 1.7, 2.1)
      const s = 44
      glow(g, m.x, m.y, 130, 'rgba(230,196,122,.5)', alpha * 0.7)
      g.save()
      g.globalAlpha = alpha
      g.translate(m.x, m.y - 14)
      g.rotate(Math.PI * eBack(pr(t, 0.25, 0.85)))
      g.strokeStyle = '#f1dfae'
      g.fillStyle = '#e6c47a'
      g.lineWidth = 3
      g.lineJoin = 'round'
      g.beginPath()
      g.moveTo(-s * 0.6, -s)
      g.lineTo(s * 0.6, -s)
      g.lineTo(-s * 0.6, s)
      g.lineTo(s * 0.6, s)
      g.closePath()
      g.stroke()
      // turned over, the sand that was at the bottom is on top and runs down
      const sand = pr(t, 0.85, 1.9)
      const cone = (level: number, up: number) => {
        g.beginPath()
        g.moveTo(-s * 0.6 * level, up * s)
        g.lineTo(s * 0.6 * level, up * s)
        g.lineTo(0, up * s * (1 - level))
        g.fill()
      }
      cone(1 - sand, 1)
      cone(sand, -1)
      g.restore()
      // a plate behind the words, which would be lost over a row of cards
      g.save()
      g.globalAlpha = alpha * 0.88
      g.font = '700 26px "Cormorant SC", serif'
      const wide = g.measureText(label).width + 36
      g.fillStyle = '#120d08'
      g.strokeStyle = '#b8924e'
      g.beginPath()
      g.roundRect(m.x - wide / 2, m.y + s + 2, wide, 40, 6)
      g.fill()
      g.stroke()
      g.restore()
      glowText(g, label, m.x, m.y + s + 22, 26, '#ffe6b0', alpha)
    },
  }
}

/** a copy peels away from what it copied: an outline slides from the one to the other */
export function copyBeat(from: () => Spot | null, to: () => Spot | null): Beat {
  return {
    name: 'copy',
    dur: 0.9,
    draw(g, t) {
      const a = from()
      const b = to()
      if (!a || !b) return
      for (let i = 0; i < 3; i++) {
        const u = pr(t, i * 0.07, 0.6 + i * 0.07)
        if (u <= 0 || u >= 1) continue
        const e = eOut(u)
        const w = lerp(a.w, b.w, e)
        const h = lerp(a.h, b.h, e)
        g.globalAlpha = (1 - u) * (0.9 - i * 0.25)
        g.strokeStyle = '#bfe0ff'
        g.lineWidth = 2.5
        g.beginPath()
        g.roundRect(lerp(a.x, b.x, e) - w / 2, lerp(a.y, b.y, e) - h / 2, w, h, w * 0.05)
        g.stroke()
        g.fillStyle = 'rgba(140,198,255,.16)'
        g.fill()
      }
      g.globalAlpha = 1
    },
  }
}

/** light runs down a Saga to the chapter it reached */
export function sagaBeat(id: string, chapter: number): Beat {
  const numeral = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][chapter - 1] ?? String(chapter)
  return {
    name: `chapter ${chapter}`,
    dur: 1.6,
    draw(g, t) {
      const b = cardAt(id)
      if (!b) return
      const goal = b.y - b.h * 0.36 + b.h * 0.2 * clamp(chapter, 1, 4)
      const y = lerp(b.y - b.h / 2, goal, eOut(pr(t, 0, 0.7)))
      const alpha = Math.min(1, t * 5) * fadeOut(t, 1.1, 1.6)
      inside(g, b, () => {
        const l = g.createLinearGradient(0, b.y - b.h / 2, 0, y)
        l.addColorStop(0, 'rgba(255,226,150,0)')
        l.addColorStop(1, 'rgba(255,240,200,.75)')
        g.globalAlpha = alpha
        g.fillStyle = l
        g.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, y - (b.y - b.h / 2))
      })
      glowText(g, numeral, b.x - b.w / 2 - 14, goal, 22, '#ffe6b0', pr(t, 0.5, 0.7) * fadeOut(t, 1.1, 1.6))
    },
  }
}

const HUES: Record<string, string[]> = {
  W: ['#fffbe8', '#f3e6b8', '#b8a878'],
  B: ['#b89ac8', '#6d5378', '#2f2436'],
  R: ['#ffb347', '#e0553a', '#6b3a2a'],
  G: ['#d6ffc4', '#7ec86a', '#3f6b3a'],
}
const HUE_OF: Record<string, string> = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' }

/** a faint touch of a permanent's first colour as it lands: ripples for blue, rising specks for the others */
export function colourBeat(id: string, color: string, delay: number): Beat | null {
  const c = HUE_OF[color.toLowerCase()] ?? color
  if (c !== 'U' && !HUES[c]) return null
  return {
    name: `arrival ${c}`,
    dur: 1.2,
    delay,
    draw(g, t) {
      const b = cardAt(id)
      if (!b) return
      if (c !== 'U') return embers(g, b, hash(id), 0, t * 1.2, 9, HUES[c])
      for (let i = 0; i < 2; i++) {
        const u = pr(t, i * 0.18, 0.9 + i * 0.18)
        ring(g, b.x, b.y, b.w * (0.5 + 0.5 * eOut(u)), 1.6, '#8cc6ff', u > 0 ? 0.6 * (1 - u) : 0, squash())
      }
    },
  }
}

/** priority comes to you: an ember travels from the player who had it to the bar you answer in */
export function emberBeat(from: () => Spot | null, to: () => Spot | null): Beat {
  return {
    name: 'ember',
    dur: 0.8,
    draw(g, t) {
      const a = from()
      const b = to()
      if (!a || !b) return
      const goal = { x: b.x - b.w / 2 + 24, y: b.y }
      for (let i = 7; i >= 0; i--) {
        const u = pr(t - i * 0.022, 0, 0.6)
        if (u <= 0 || (u >= 1 && i)) continue
        const e = u * u * (3 - 2 * u)
        const x = lerp(a.x, goal.x, e)
        const y = lerp(a.y, goal.y, e) - Math.sin(Math.PI * e) * 30
        glow(g, x, y, 16 - i * 1.4, i ? '#e0843a' : '#ffe2a0', (1 - i / 8) * fadeOut(t, 0.6, 0.8))
      }
      ring(g, goal.x, goal.y, 6 + 20 * eOut(pr(t, 0.58, 0.8)), 2, '#ffcf6b', t > 0.58 ? 1 - pr(t, 0.58, 0.8) : 0)
    },
  }
}

/** chips fly as another crack opens in a life shield; the shield itself keeps the crack */
export const shieldBeat = (at: () => Spot | null, seed: number): Beat => ({
  name: 'shield crack',
  dur: 0.8,
  draw(g, t) {
    const b = at()
    if (b) burst(g, b, seed, pr(t, 0, 0.8), 18, '#e9a08f', 60, { fall: 40 })
    if (b) burst(g, b, seed + 1, pr(t, 0, 0.6), 8, MOTES[2], 46, { fall: 30 })
  },
})
