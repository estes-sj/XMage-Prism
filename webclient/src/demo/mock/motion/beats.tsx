import { useEffect, useLayoutEffect, type CSSProperties, type ReactNode } from 'react'
import { MANA, TAU, clamp, drawRune, eBack, eIn, eIO, eOut, goldStroke, lerp, makeRunes, pr, seeded } from '../../../components/game/intro/kit'
import type { Card, Player } from '../../../protocol/messages'
import { useStore } from '../../../state/store'
import {
  Ghost, Overlay, arc, avatarBox, avatarEl, cardBox, cardEl, creatures, glow, glowText, img, imgSrc, is3d, measure, paint, plaqueEl, q, ring,
  unpaintAll, useClock, useMeasure, usePlayers, zoneBox, type Box,
} from './kit'

/**
 * The in-game beats of the motion proposal (group A), drawn over the demo board. Each one is a function of t, the
 * seconds since it started, so `&t=` stills a frame. In 3D they sit on the cards' places on screen: the real 3D version
 * would move the meshes themselves.
 */

const NO_CARDS: Card[] = []
const RUNES = makeRunes(seeded(7), 24)
const me = (ps: Player[]) => ps.find((p) => p.you) ?? ps[0]
const opp = (ps: Player[], k = 0) => ps.filter((p) => !p.you)[k] ?? ps[0]
const hash = (s: string) => {
  let h = 7
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 2147483646
  return h + 1
}
/** the middle of the battlefields, or of the 3D table */
function tableMiddle(): { x: number; y: number } {
  const t3 = q('.table3d')
  if (t3) {
    const r = t3.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height * 0.48 }
  }
  const fields = [...document.querySelectorAll('.bf-canvas')].map((e) => e.getBoundingClientRect())
  if (!fields.length) return { x: innerWidth / 2, y: innerHeight / 2 }
  const l = Math.min(...fields.map((f) => f.left))
  const r = Math.max(...fields.map((f) => f.right))
  const t = Math.min(...fields.map((f) => f.top))
  const b = Math.max(...fields.map((f) => f.bottom))
  return { x: (l + r) / 2, y: (t + b) / 2 }
}
const stackArt = (id: string) => q(`.stack-item[data-stack-id="${CSS.escape(id)}"] .stack-art`)
const stackItem = (id: string) => q(`.stack-item[data-stack-id="${CSS.escape(id)}"]`)
const stackImg = (id: string) => stackArt(id)?.querySelector<HTMLImageElement>('img.card-img.loaded') ?? null
const stackBox = (id: string): Box | null => measure(stackArt(id))

function runeCircle(g: CanvasRenderingContext2D, x: number, y: number, r: number, spin: number, alpha: number, squash = 1) {
  if (alpha <= 0 || r <= 1) return
  g.save()
  g.translate(x, y)
  g.scale(1, squash)
  goldStroke(g, 0, 0, r, 2.4, 0, TAU, alpha)
  goldStroke(g, 0, 0, r * 0.76, 1.2, 0, TAU, alpha * 0.8)
  g.globalAlpha = alpha
  g.strokeStyle = 'rgba(255,226,150,.95)'
  g.lineWidth = 1.3
  g.shadowColor = '#ffcf6b'
  g.shadowBlur = 8
  const n = 12
  for (let i = 0; i < n; i++) {
    const a = spin + (i / n) * TAU
    g.save()
    g.translate(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88)
    g.rotate(a + Math.PI / 2)
    drawRune(g, RUNES[i % RUNES.length], r * 0.13)
    g.restore()
  }
  g.restore()
}

function embers(g: CanvasRenderingContext2D, b: Box, seed: number, start: number, t: number, count = 22, burnFrom = 1) {
  const rnd = seeded(seed)
  for (let i = 0; i < count; i++) {
    const s = rnd()
    const x0 = rnd() - 0.5
    const vx = rnd() - 0.5
    const life = 0.9 + rnd() * 0.6
    const a = t - (start + s * 0.8)
    if (a < 0 || a > life) continue
    const k = a / life
    const x = b.x + x0 * b.w + vx * a * 40 + Math.sin(a * 5 + i) * 5
    const y = b.y + (b.h / 2) * burnFrom - s * b.h * burnFrom - a * 80 - a * a * 30
    g.globalAlpha = 1 - k
    g.fillStyle = k < 0.35 ? '#ffb347' : k < 0.6 ? '#c9682a' : '#6b625a'
    g.beginPath()
    g.arc(x, y, 2.4 * (1 - k) + 0.6, 0, TAU)
    g.fill()
  }
  g.globalAlpha = 1
}

function pilePulse(g: CanvasRenderingContext2D, b: Box | null, t: number, from: number, label: string) {
  if (!b) return
  const k = pr(t, from, from + 0.7)
  if (k <= 0) return
  ring(g, b.x, b.y, Math.max(b.w, b.h) / 2 + 4 + 16 * eOut(k), 3, '#ffcf6b', 1 - k)
  glowText(g, label, b.x, b.y - b.h / 2 - 10 - 26 * eOut(pr(t, from, from + 1)), 22, '#ffe4a3', 1 - pr(t, from + 0.6, from + 1.2))
}

/* ---------- 1. board wipe: one shock wave, the creatures burn up from the bottom ---------- */

export function Wipe() {
  const ps = usePlayers()
  const t = useClock(3.6)
  const m = useMeasure(() => {
    const victims = ps.flatMap((p) => creatures(p).map((c) => ({ id: c.id, b: cardBox(c.id) }))).filter((v): v is { id: string; b: Box } => !!v.b)
    const o = tableMiddle()
    const far = Math.max(1, ...victims.map((v) => Math.hypot(v.b.x - o.x, v.b.y - o.y)))
    const graves = ps.map((p) => ({ n: creatures(p).length, b: zoneBox(p.id, 'graveyard') }))
    return { victims, o, far, graves }
  })
  const hit = (b: Box) => (m ? 0.55 + (Math.hypot(b.x - m.o.x, b.y - m.o.y) / m.far) * 0.9 : 9)
  useEffect(() => unpaintAll, [])
  useLayoutEffect(() => {
    if (!m || is3d()) return
    for (const v of m.victims) {
      const u = t - hit(v.b)
      const p = clamp((u - 0.05) / 0.8)
      paint(cardEl(v.id), { clipPath: p > 0 ? `inset(0 0 ${p * 100}% 0)` : '', filter: u > 0 ? `grayscale(${clamp(u * 3)}) brightness(${1 - 0.35 * clamp(u * 2)}) sepia(${0.4 * clamp(u * 2)})` : '' })
    }
  })
  if (!m) return null
  return (
    <Overlay
      t={t}
      draw={(g, t, w, h) => {
        const { o, far } = m
        const dark = 0.5 * eOut(pr(t, 0, 0.4)) * (1 - pr(t, 2.6, 3.5))
        const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.75)
        v.addColorStop(0, 'rgba(0,0,0,0)')
        v.addColorStop(1, `rgba(8,4,2,${dark})`)
        g.fillStyle = v
        g.fillRect(0, 0, w, h)
        const squash = is3d() ? 0.42 : 1
        runeCircle(g, o.x, o.y, 40 + 70 * eOut(pr(t, 0, 0.55)), t * 1.4, pr(t, 0, 0.3) * (1 - pr(t, 0.6, 0.95)), squash)
        glow(g, o.x, o.y, 30 + 140 * pr(t, 0.3, 0.6), 'rgba(255,244,214,.95)', pr(t, 0.3, 0.55) * (1 - pr(t, 0.6, 1.0)))
        const R = eOut(pr(t, 0.55, 1.6)) * (far + 160)
        const fade = 1 - pr(t, 1.2, 1.75)
        g.save()
        g.translate(o.x, o.y)
        g.scale(1, squash)
        if (R > 0 && fade > 0) {
          const fill = g.createRadialGradient(0, 0, R * 0.6, 0, 0, R)
          fill.addColorStop(0, 'rgba(255,230,170,0)')
          fill.addColorStop(1, `rgba(255,230,170,${0.16 * fade})`)
          g.fillStyle = fill
          g.beginPath()
          g.arc(0, 0, R, 0, TAU)
          g.fill()
          ring(g, 0, 0, R, 12, 'rgba(255,246,222,1)', 0.85 * fade)
          ring(g, 0, 0, R * 0.93, 4, '#ffb347', 0.6 * fade)
        }
        g.restore()
        for (const vic of m.victims) {
          const b = vic.b
          const u = t - hit(b)
          if (u < 0) continue
          if (u < 0.16) {
            g.globalAlpha = 1 - u / 0.16
            g.fillStyle = '#fff6e0'
            if (is3d()) glow(g, b.x, b.y, 60, '#fff6e0', 1 - u / 0.16)
            else g.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h)
            g.globalAlpha = 1
          }
          const p = clamp((u - 0.05) / 0.8)
          if (p > 0 && p < 1) {
            const y = b.y + b.h / 2 - p * b.h
            g.save()
            g.shadowColor = '#ff7a1a'
            g.shadowBlur = 14
            g.strokeStyle = '#ffd27a'
            g.lineWidth = 2.6
            g.beginPath()
            for (let i = 0; i <= 12; i++) {
              const x = b.x - b.w / 2 + (b.w * i) / 12
              const yy = y + Math.sin(i * 1.7 + u * 20) * 2.5
              if (i) g.lineTo(x, yy)
              else g.moveTo(x, yy)
            }
            g.stroke()
            g.restore()
          }
          embers(g, b, hash(vic.id), hit(b) + 0.05, t)
        }
        m.graves.forEach((gr) => gr.n && pilePulse(g, gr.b, t, 2.25, `+${gr.n}`))
      }}
    />
  )
}

/* ---------- 2. a spell resolves: its colour flares, the effect flies to the target, the card drops to the graveyard ---------- */

function useSpell() {
  return useStore((s) => s.game?.state?.stack ?? NO_CARDS)[0]
}

function lightning(g: CanvasRenderingContext2D, a: Box, b: { x: number; y: number }, head: number, alpha: number, seed: number, colors: [string, string]) {
  if (alpha <= 0 || head <= 0) return
  const rnd = seeded(seed)
  const pts: { x: number; y: number }[] = []
  const n = 16
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy)
  for (let i = 0; i <= n; i++) {
    const k = i / n
    const off = i === 0 || i === n ? 0 : (rnd() - 0.5) * Math.min(60, len * 0.08)
    pts.push({ x: a.x + dx * k - (dy / len) * off, y: a.y + dy * k + (dx / len) * off })
  }
  const upto = Math.max(1, Math.ceil(head * n))
  for (const [lw, col, al] of [[12, colors[0], 0.25], [5, colors[1], 0.8], [1.8, '#fffaf0', 1]] as const) {
    g.save()
    g.globalAlpha = alpha * al
    g.strokeStyle = col
    g.lineWidth = lw
    g.lineJoin = 'round'
    g.shadowColor = colors[0]
    g.shadowBlur = 16
    g.beginPath()
    pts.slice(0, upto + 1).forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)))
    g.stroke()
    g.restore()
  }
}

export function Resolve() {
  const ps = usePlayers()
  const spell = useSpell()
  const t = useClock(2.3)
  const m = useMeasure(() => {
    if (!spell) return null
    const s = stackBox(spell.id)
    const tgt = avatarBox(opp(ps).id)
    const grave = zoneBox(me(ps).id, 'graveyard')
    return s && tgt ? { s, tgt, grave, src: stackImg(spell.id)?.src ?? '', art: stackArt(spell.id), item: stackItem(spell.id) } : null
  })
  useEffect(() => unpaintAll, [])
  useLayoutEffect(() => {
    if (!m) return
    paint(m.art, { opacity: t > 0.02 ? '0' : '' })
    paint(m.item, { opacity: String(1 - 0.85 * pr(t, 0.9, 1.4)) })
    const shake = t > 0.78 ? Math.sin(t * 90) * 5 * (1 - pr(t, 0.78, 1.1)) : 0
    if (!is3d()) paint(avatarEl(opp(ps).id), { translate: `${shake}px 0`, filter: t > 0.78 && t < 1.05 ? 'brightness(1.6) sepia(.6) hue-rotate(-30deg)' : '' })
  })
  if (!m || !spell) return null
  const color = MANA[spell.colors[0] ?? 'R'] ?? MANA.R
  const lift = eOut(pr(t, 0, 0.35))
  const fall = eIn(pr(t, 0.95, 1.55))
  const pos = fall > 0 && m.grave ? arc({ ...m.s, y: m.s.y - 14 }, m.grave, fall, 70) : { x: m.s.x, y: m.s.y - 14 * lift }
  const scale = (1 + 0.16 * lift) * (1 - 0.62 * fall)
  return (
    <>
      <Overlay
        t={t}
        draw={(g, t) => {
          const { s, tgt } = m
          glow(g, s.x, s.y - 14, 120, color, 0.55 * pr(t, 0.1, 0.4) * (1 - pr(t, 0.8, 1.1)))
          runeCircle(g, s.x, s.y - 14, 30 + 46 * eOut(pr(t, 0.25, 0.6)), -t * 2, pr(t, 0.25, 0.4) * (1 - pr(t, 0.85, 1.1)))
          lightning(g, { ...s, y: s.y - 14 }, tgt, eOut(pr(t, 0.55, 0.76)), 1 - pr(t, 0.88, 1.08), Math.floor(t * 28) + 3, ['#ff5a2a', '#ffb066'])
          const k = pr(t, 0.74, 1.2)
          glow(g, tgt.x, tgt.y, 20 + 90 * k, '#ffdfb0', (1 - k) * (k > 0 ? 1 : 0))
          ring(g, tgt.x, tgt.y, 12 + 70 * eOut(k), 4, '#ff7a3a', 1 - k)
          if (k > 0) {
            const rnd = seeded(11)
            g.strokeStyle = '#ffd08a'
            g.lineWidth = 2
            for (let i = 0; i < 14; i++) {
              const a = rnd() * TAU
              const r0 = 20 + 60 * eOut(k)
              g.globalAlpha = 1 - k
              g.beginPath()
              g.moveTo(tgt.x + Math.cos(a) * r0, tgt.y + Math.sin(a) * r0)
              g.lineTo(tgt.x + Math.cos(a) * (r0 + 14), tgt.y + Math.sin(a) * (r0 + 14))
              g.stroke()
            }
            g.globalAlpha = 1
          }
          glowText(g, '−3', tgt.x + 46, tgt.y - 6 - 34 * eOut(pr(t, 0.8, 1.7)), 34, '#ff6a48', pr(t, 0.78, 0.85) * (1 - pr(t, 1.5, 2.0)))
          pilePulse(g, m.grave, t, 1.55, '+1')
        }}
      />
      {t > 0.02 && t < 1.6 && (
        <Ghost
          src={m.src}
          b={{ ...m.s, ...pos }}
          style={{ scale: String(scale), filter: `brightness(${1 + 0.5 * pr(t, 0.3, 0.6) * (1 - fall)}) grayscale(${fall})`, opacity: 1 - 0.6 * fall, boxShadow: `0 0 ${28 * lift * (1 - fall)}px ${color}` }}
        />
      )}
    </>
  )
}

/* ---------- 3. countered: a blue strike, cracks, the card shatters ---------- */

export function Shatter() {
  const ps = usePlayers()
  const spell = useSpell()
  const t = useClock(2.1)
  const m = useMeasure(() => {
    if (!spell) return null
    const el = stackArt(spell.id)
    const s = stackBox(spell.id)
    const from = avatarBox(opp(ps).id)
    return s && from ? { s, from, grave: zoneBox(me(ps).id, 'graveyard'), el, item: stackItem(spell.id), image: stackImg(spell.id) } : null
  })
  useEffect(() => unpaintAll, [])
  useLayoutEffect(() => {
    if (!m) return
    paint(m.el, { opacity: t > 0.56 ? '0' : '' })
    paint(m.item, { opacity: String(1 - 0.85 * pr(t, 0.9, 1.4)) })
  })
  if (!m) return null
  const { s } = m
  const P = { x: s.x + s.w * 0.12, y: s.y - s.h * 0.08 }
  return (
    <Overlay
      t={t}
      draw={(g, t) => {
        // the counterspell: a blue bolt from the player who cast it
        const head = eOut(pr(t, 0, 0.3))
        if (head > 0 && t < 0.5) {
          g.save()
          g.globalAlpha = 1 - pr(t, 0.3, 0.5)
          g.strokeStyle = '#8fd0ff'
          g.shadowColor = MANA.U
          g.shadowBlur = 18
          g.lineWidth = 4
          g.beginPath()
          g.moveTo(m.from.x, m.from.y)
          g.lineTo(lerp(m.from.x, P.x, head), lerp(m.from.y, P.y, head))
          g.stroke()
          g.restore()
        }
        ring(g, P.x, P.y, 10 + 50 * eOut(pr(t, 0.28, 0.6)), 3, '#8fd0ff', 1 - pr(t, 0.3, 0.7))
        // cracks spread from the impact
        const rnd = seeded(5)
        const cracks: { x: number; y: number }[][] = []
        for (let i = 0; i < 8; i++) {
          let a = (i / 8) * TAU + rnd() * 0.5
          let x = P.x
          let y = P.y
          const pts = [{ x, y }]
          for (let k = 0; k < 4; k++) {
            a += (rnd() - 0.5) * 0.9
            const step = (Math.max(s.w, s.h) / 6) * (0.7 + rnd() * 0.6)
            x = clamp(x + Math.cos(a) * step, s.x - s.w / 2, s.x + s.w / 2)
            y = clamp(y + Math.sin(a) * step, s.y - s.h / 2, s.y + s.h / 2)
            pts.push({ x, y })
          }
          cracks.push(pts)
        }
        const grow = pr(t, 0.3, 0.55)
        if (t < 0.56 && grow > 0) {
          g.save()
          g.strokeStyle = 'rgba(235,248,255,.95)'
          g.shadowColor = '#8fd0ff'
          g.shadowBlur = 8
          g.lineWidth = 1.6
          for (const pts of cracks) {
            g.beginPath()
            const upto = grow * (pts.length - 1)
            pts.forEach((p, i) => {
              if (i > upto + 1) return
              const k = clamp(upto - (i - 1))
              const prev = pts[Math.max(0, i - 1)]
              const x = i ? lerp(prev.x, p.x, k) : p.x
              const y = i ? lerp(prev.y, p.y, k) : p.y
              if (i) g.lineTo(x, y)
              else g.moveTo(x, y)
            })
            g.stroke()
          }
          g.restore()
        }
        // the shards: a fan of triangles around the impact, each flies off and falls
        const a = t - 0.56
        if (a >= 0) {
          const rim: { x: number; y: number }[] = []
          const L = s.x - s.w / 2
          const T = s.y - s.h / 2
          const r2 = seeded(9)
          const per = [5, 7, 5, 7]
          const sides = [
            (k: number) => ({ x: L + s.w * k, y: T }),
            (k: number) => ({ x: L + s.w, y: T + s.h * k }),
            (k: number) => ({ x: L + s.w * (1 - k), y: T + s.h }),
            (k: number) => ({ x: L, y: T + s.h * (1 - k) }),
          ]
          sides.forEach((f, si) => {
            for (let i = 0; i < per[si]; i++) rim.push(f((i + (i ? r2() * 0.6 - 0.3 : 0)) / per[si]))
          })
          const fadeK = 1 - pr(t, 1.0, 1.6)
          rim.forEach((p1, i) => {
            const p2 = rim[(i + 1) % rim.length]
            const cx = (P.x + p1.x + p2.x) / 3
            const cy = (P.y + p1.y + p2.y) / 3
            const dx = cx - P.x
            const dy = cy - P.y
            const d = Math.hypot(dx, dy) || 1
            const speed = 140 + r2() * 200
            const spin = (r2() - 0.5) * 7
            const ox = (dx / d) * speed * a
            const oy = (dy / d) * speed * a + 0.5 * 700 * a * a
            g.save()
            g.globalAlpha = fadeK
            g.translate(cx + ox, cy + oy)
            g.rotate(spin * a)
            g.translate(-cx, -cy)
            g.beginPath()
            g.moveTo(P.x, P.y)
            g.lineTo(p1.x, p1.y)
            g.lineTo(p2.x, p2.y)
            g.closePath()
            g.save()
            g.clip()
            if (m.image) g.drawImage(m.image, L, T, s.w, s.h)
            else {
              g.fillStyle = '#7a2a1a'
              g.fillRect(L, T, s.w, s.h)
            }
            g.fillStyle = `rgba(160,210,255,${0.25 * (1 - pr(t, 0.56, 0.9))})`
            g.fillRect(L, T, s.w, s.h)
            g.restore()
            g.strokeStyle = 'rgba(230,246,255,.8)'
            g.lineWidth = 1
            g.stroke()
            g.restore()
          })
          // what is left drifts to the graveyard as dust
          if (m.grave) {
            for (let i = 0; i < 10; i++) {
              const k = eIO(pr(t, 1.0 + i * 0.03, 1.55 + i * 0.03))
              if (k <= 0 || k >= 1) continue
              const p = arc(s, m.grave, k, 50 + i * 6)
              glow(g, p.x, p.y, 8, '#cfe9ff', 1 - k * 0.5)
            }
          }
          pilePulse(g, m.grave, t, 1.6, '+1')
        }
      }}
    />
  )
}

/* ---------- 4. leaving by destination: exile (motes), to hand (flip and fly), command zone (rune ring) ---------- */

export function Leave() {
  const ps = usePlayers()
  const t = useClock(2.7)
  const m = useMeasure(() => {
    const exile = creatures(opp(ps)).at(-1)
    const [cmd, bounce] = creatures(me(ps))
    if (!exile || !cmd || !bounce) return null
    const hand = measure(q('.hand'))
    return {
      exile: { id: exile.id, b: cardBox(exile.id), image: img(exile.id), zone: zoneBox(opp(ps).id, 'exile') ?? avatarBox(opp(ps).id) },
      bounce: { id: bounce.id, b: cardBox(bounce.id), src: imgSrc(bounce.id), hand: hand ? { ...hand, y: hand.y - hand.h * 0.2, w: 60, h: 84 } : null },
      cmd: { id: cmd.id, b: cardBox(cmd.id), src: imgSrc(cmd.id), avatar: avatarBox(me(ps).id) },
    }
  })
  useEffect(() => unpaintAll, [])
  useLayoutEffect(() => {
    if (!m || is3d()) return
    paint(cardEl(m.exile.id), { opacity: t > 0.3 ? '0' : '', boxShadow: t < 0.3 && t > 0 ? `0 0 0 2px rgba(255,236,190,${pr(t, 0, 0.2)}), 0 0 26px rgba(255,214,120,${pr(t, 0, 0.25)})` : '' })
    paint(cardEl(m.bounce.id), { opacity: t > 0.35 ? '0' : '' })
    paint(cardEl(m.cmd.id), { opacity: t > 0.9 ? '0' : '' })
  })
  if (!m) return null
  const { exile, bounce, cmd } = m
  const ub = t - 0.35
  const uc = t - 0.7
  const flip = eIO(pr(ub, 0.2, 0.5))
  const fly = eIO(pr(ub, 0.45, 1.1))
  const bPos = bounce.b && bounce.hand && fly > 0 ? arc({ ...bounce.b, y: bounce.b.y - 12 }, bounce.hand, fly, 90) : bounce.b ? { x: bounce.b.x, y: bounce.b.y - 12 * eOut(pr(ub, 0, 0.2)) } : null
  const sink = eIn(pr(uc, 0.2, 0.75))
  return (
    <>
      <Overlay
        t={t}
        draw={(g, t) => {
          // exile: the picture breaks into cells that rise and turn into gold motes
          const b = exile.b
          if (b && t > 0.3) {
            const cols = 7
            const rows = 10
            const rnd = seeded(hash(exile.id))
            const cw = b.w / cols
            const ch = b.h / rows
            const L = b.x - b.w / 2
            const T = b.y - b.h / 2
            const iw = exile.image?.naturalWidth ?? 1
            const ih = exile.image?.naturalHeight ?? 1
            for (let j = 0; j < rows; j++) {
              for (let i = 0; i < cols; i++) {
                const order = 0.65 * (j / rows) + 0.35 * rnd()
                const drift = rnd() - 0.5
                const tl = 0.32 + order * 0.85
                const a = t - tl
                const x = L + i * cw
                const y = T + j * ch
                if (a < 0) {
                  if (exile.image) g.drawImage(exile.image, (i / cols) * iw, (j / rows) * ih, iw / cols, ih / rows, x, y, cw + 0.5, ch + 0.5)
                  continue
                }
                const life = 1.1
                if (a > life) continue
                const k = a / life
                const target = exile.zone
                const rise = { x: x + cw / 2 + drift * 40 * k, y: y + ch / 2 - 90 * eOut(k) }
                const p = target && k > 0.45 ? { x: lerp(rise.x, target.x, eIn(pr(k, 0.45, 1))), y: lerp(rise.y, target.y, eIn(pr(k, 0.45, 1))) } : rise
                if (k < 0.22 && exile.image) {
                  g.globalAlpha = 1 - k / 0.22
                  g.drawImage(exile.image, (i / cols) * iw, (j / rows) * ih, iw / cols, ih / rows, p.x - cw / 2, p.y - ch / 2, cw, ch)
                }
                g.globalAlpha = Math.min(1, k * 4) * (1 - pr(k, 0.85, 1))
                glow(g, p.x, p.y, 7, '#ffe6a6', 1)
                g.fillStyle = '#fff6da'
                g.beginPath()
                g.arc(p.x, p.y, 1.4, 0, TAU)
                g.fill()
                g.globalAlpha = 1
              }
            }
          }
          pilePulse(g, exile.zone, t, 1.6, 'Exiled')
          // to hand
          if (bounce.hand) pilePulse(g, { ...bounce.hand, w: 40, h: 40 }, ub, 1.1, '+1')
          // command zone: a rune ring opens under the card and takes it, a spark carries it to its owner
          if (cmd.b) {
            const r = Math.max(cmd.b.w, cmd.b.h) * 0.55
            runeCircle(g, cmd.b.x, cmd.b.y, r * eOut(pr(uc, 0, 0.35)) * (1 - 0.8 * pr(uc, 0.7, 0.9)), uc * 2, pr(uc, 0, 0.2) * (1 - pr(uc, 0.75, 0.95)))
            const k = eIO(pr(uc, 0.85, 1.35))
            if (k > 0 && k < 1 && cmd.avatar) {
              const p = arc(cmd.b, cmd.avatar, k, 80)
              glow(g, p.x, p.y, 26, '#ffd27a', 1)
              for (let i = 1; i < 8; i++) {
                const pp = arc(cmd.b, cmd.avatar, Math.max(0, k - i * 0.03), 80)
                glow(g, pp.x, pp.y, 14 - i, '#ffb347', 0.5 - i * 0.05)
              }
            }
            if (cmd.avatar) ring(g, cmd.avatar.x, cmd.avatar.y, cmd.avatar.w / 2 + 4 + 14 * eOut(pr(uc, 1.35, 1.9)), 3, '#ffd27a', pr(uc, 1.35, 1.4) * (1 - pr(uc, 1.5, 1.95)))
          }
        }}
      />
      {bPos && bounce.b && ub > 0 && fly < 1 && (
        <div className="mm-flipper" style={{ left: bPos.x - bounce.b.w / 2, top: bPos.y - bounce.b.h / 2, width: bounce.b.w, height: bounce.b.h, scale: String(1 + 0.08 * eOut(pr(ub, 0, 0.2)) - 0.45 * fly), transform: `perspective(800px) rotateY(${flip * 180}deg)` }}>
          <img className="mm-face" src={bounce.src} alt="" referrerPolicy="no-referrer" />
          <div className="mm-face mm-back mm-rear" />
        </div>
      )}
      {cmd.b && uc > 0 && sink < 1 && (
        <Ghost src={cmd.src} b={cmd.b} style={{ scale: String(1 - 0.75 * sink), opacity: 1 - sink, filter: `brightness(${1 + 1.5 * sink}) sepia(${sink}) saturate(${1 + sink})`, translate: `0 ${sink * 10}px` }} />
      )}
    </>
  )
}

/* ---------- 5. tokens: rune circles open on the table and the tokens rise out of them ---------- */

export function Tokens() {
  const ps = usePlayers()
  const t = useClock(2.2)
  const m = useMeasure(() => creatures(me(ps)).slice(-3).map((c) => ({ id: c.id, b: cardBox(c.id), src: imgSrc(c.id) })).filter((x): x is { id: string; b: Box; src: string } => !!x.b))
  const at = (k: number) => 0.15 + k * 0.25
  useEffect(() => unpaintAll, [])
  useLayoutEffect(() => {
    if (!m || is3d()) return
    m.forEach((c, k) => {
      const u = t - at(k)
      const rise = eOut(pr(u, 0.3, 0.7))
      paint(cardEl(c.id), { opacity: String(rise), translate: `0 ${(1 - rise) * 22 - 6 * Math.sin(Math.PI * pr(u, 0.3, 0.9))}px`, filter: `brightness(${1 + 1.3 * (1 - pr(u, 0.4, 1.0))})` })
    })
  })
  if (!m) return null
  return (
    <>
      <Overlay
        t={t}
        draw={(g, t) => {
          m.forEach((c, k) => {
            const u = t - at(k)
            if (u < 0) return
            const { b } = c
            const cy = b.y + b.h * 0.36
            const r = b.w * 0.66 * eOut(pr(u, 0, 0.35))
            runeCircle(g, b.x, cy, r, u * 2.2, pr(u, 0, 0.15) * (1 - pr(u, 0.9, 1.3)), 0.36)
            // a pillar of light
            const beam = pr(u, 0.15, 0.35) * (1 - pr(u, 0.5, 0.9))
            if (beam > 0) {
              const grd = g.createLinearGradient(0, cy - b.h * 1.3, 0, cy)
              grd.addColorStop(0, 'rgba(255,236,190,0)')
              grd.addColorStop(1, `rgba(255,236,190,${0.75 * beam})`)
              g.fillStyle = grd
              g.fillRect(b.x - b.w * 0.32, cy - b.h * 1.3, b.w * 0.64, b.h * 1.3)
            }
            // smoke
            const rnd = seeded(hash(c.id))
            for (let i = 0; i < 7; i++) {
              const a = rnd() * TAU
              const k2 = pr(u, 0.3, 1.2)
              if (k2 <= 0 || k2 >= 1) continue
              const d = (20 + rnd() * 30) * eOut(k2)
              glow(g, b.x + Math.cos(a) * d * 1.4, cy + Math.sin(a) * d * 0.5 - 20 * k2, 26 + 26 * k2, 'rgba(200,190,175,.55)', 0.6 * (1 - k2))
            }
          })
        }}
      />
      {is3d() &&
        m.map((c, k) => {
          const u = t - at(k)
          const rise = eOut(pr(u, 0.3, 0.7))
          return u > 0.3 && c.src && <Ghost key={c.id} src={c.src} b={{ ...c.b, y: c.b.y - 30 * (1 - rise) }} style={{ opacity: rise * (1 - pr(u, 1.2, 1.6)), scale: String(0.7 + 0.3 * rise) }} />
        })}
    </>
  )
}

/* ---------- 6. declaring attackers: they rear up, a horn blast rolls toward the defender ---------- */

export function Charge() {
  const ps = usePlayers()
  const combat = useStore((s) => s.game?.state?.combat)
  const t = useClock(2.0)
  const m = useMeasure(() => {
    const defender = combat?.[0]?.defenderId ?? opp(ps).id
    const declared = combat?.flatMap((g) => g.attackers) ?? []
    const ids = [...new Set([...declared, ...creatures(me(ps)).map((c) => c.id)])].slice(0, 3)
    const d = avatarBox(defender)
    const atk = ids.map((id) => ({ id, b: cardBox(id) })).filter((a): a is { id: string; b: Box } => !!a.b)
    return d ? { d, atk } : null
  })
  useEffect(() => unpaintAll, [])
  useLayoutEffect(() => {
    if (!m || is3d()) return
    m.atk.forEach((a, k) => {
      const u = pr(t, k * 0.08, k * 0.08 + 0.35)
      const glowA = eOut(u) * (1 - 0.6 * pr(t, 1.2, 2))
      paint(cardEl(a.id), { translate: `0 ${-18 * eBack(u) + 8 * pr(t, 1.2, 2)}px`, boxShadow: u > 0 ? `0 0 0 2px rgba(255,196,110,${glowA}), 0 12px 30px rgba(255,90,40,${0.55 * glowA})` : '', zIndex: '5' })
    })
  })
  if (!m) return null
  return (
    <Overlay
      t={t}
      draw={(g, t) => {
        for (const [k, a] of m.atk.entries()) {
          const dir = Math.atan2(m.d.y - a.b.y, m.d.x - a.b.x)
          // the horn blast: arcs rolling out toward the defender
          for (let i = 0; i < 3; i++) {
            const u = pr(t, 0.1 + k * 0.08 + i * 0.1, 0.7 + k * 0.08 + i * 0.1)
            if (u <= 0 || u >= 1) continue
            g.save()
            g.globalAlpha = 1 - u
            g.strokeStyle = i ? '#ffb347' : '#fff0c8'
            g.lineWidth = 3 - i * 0.6
            g.shadowColor = '#ff6a2a'
            g.shadowBlur = 14
            g.beginPath()
            g.arc(a.b.x, a.b.y - 18, 30 + 120 * eOut(u), dir - 0.6, dir + 0.6)
            g.stroke()
            g.restore()
          }
          // speed streaks along the line of attack
          const rnd = seeded(hash(a.id))
          for (let i = 0; i < 6; i++) {
            const off = (rnd() - 0.5) * a.b.w * 0.8
            const ph = (t * 1.6 + rnd()) % 1
            const al = pr(t, 0.25, 0.45) * (1 - pr(t, 1.2, 1.8)) * Math.sin(Math.PI * ph)
            if (al <= 0) continue
            const sx = a.b.x + Math.cos(dir + Math.PI / 2) * off + Math.cos(dir) * (a.b.h * 0.3 + ph * 120)
            const sy = a.b.y - 18 + Math.sin(dir + Math.PI / 2) * off + Math.sin(dir) * (a.b.h * 0.3 + ph * 120)
            g.save()
            g.globalAlpha = al * 0.8
            g.strokeStyle = '#ffd9a0'
            g.lineWidth = 1.6
            g.beginPath()
            g.moveTo(sx, sy)
            g.lineTo(sx + Math.cos(dir) * 26, sy + Math.sin(dir) * 26)
            g.stroke()
            g.restore()
          }
        }
        // the defender braces: a steel shield ring
        const u = pr(t, 0.55, 1.1)
        ring(g, m.d.x, m.d.y, m.d.w / 2 + 6 + 10 * eOut(u), 4, '#dfe8f2', u > 0 ? 1 - u : 0)
        glow(g, m.d.x, m.d.y, 60, 'rgba(200,220,255,.8)', u > 0 ? 0.6 * (1 - u) : 0)
        glowText(g, `${m.atk.length} attacking`, m.d.x + m.d.w / 2 + 70, m.d.y + 4, 20, '#ffd9a0', pr(t, 0.6, 0.8) * (1 - pr(t, 1.6, 2)))
      }}
    />
  )
}

/* ---------- 7. transform: the card turns over in place ---------- */

export function Flip() {
  const ps = usePlayers()
  const t = useClock(1.6)
  const m = useMeasure(() => {
    const card = creatures(me(ps))[1] ?? creatures(me(ps))[0]
    const back = creatures(opp(ps))[0]
    if (!card) return null
    const b = cardBox(card.id)
    return b ? { id: card.id, b, front: imgSrc(card.id), back: back ? imgSrc(back.id) : '' } : null
  })
  useEffect(() => unpaintAll, [])
  useLayoutEffect(() => {
    if (m && !is3d()) paint(cardEl(m.id), { opacity: t > 0.02 ? '0' : '' })
  })
  if (!m) return null
  const turn = eIO(pr(t, 0.2, 0.9))
  const lift = eOut(pr(t, 0, 0.2)) * (1 - eOut(pr(t, 0.9, 1.3)))
  return (
    <>
      <Overlay
        t={t}
        draw={(g, t) => {
          const k = 1 - Math.abs(turn - 0.5) * 2
          glow(g, m.b.x, m.b.y, m.b.h * 0.9, 'rgba(220,230,255,.9)', 0.7 * k * (t > 0.2 ? 1 : 0))
          // a crescent above the card as it turns
          const a = pr(t, 0.35, 0.6) * (1 - pr(t, 0.9, 1.3))
          if (a > 0) {
            const x = m.b.x
            const y = m.b.y - m.b.h / 2 - 26
            g.save()
            g.globalAlpha = a
            g.fillStyle = '#e8eeff'
            g.shadowColor = '#9fb6ff'
            g.shadowBlur = 16
            g.beginPath()
            g.arc(x, y, 14, 0, TAU)
            g.fill()
            g.globalCompositeOperation = 'destination-out'
            g.beginPath()
            g.arc(x + 6, y - 4, 12, 0, TAU)
            g.fill()
            g.restore()
          }
        }}
      />
      {t > 0.02 && (
        <div className="mm-flipper" style={{ left: m.b.x - m.b.w / 2, top: m.b.y - m.b.h / 2 - 10 * lift, width: m.b.w, height: m.b.h, scale: String(1 + 0.08 * lift), transform: `perspective(900px) rotateY(${turn * 180}deg)` }}>
          <img className="mm-face" src={m.front} alt="" referrerPolicy="no-referrer" />
          <img className="mm-face mm-rear" src={m.back} alt="" referrerPolicy="no-referrer" />
          <div className="mm-sheen" style={{ '--k': String(pr(t, 0.9, 1.4)) } as CSSProperties} />
        </div>
      )}
    </>
  )
}

/* ---------- 8. a player is out: the medallion cracks, the seat drains, the name is struck ---------- */

export function Eliminated() {
  const ps = usePlayers()
  const t = useClock(3.2, 1.4, 2.4)
  const victim = opp(ps, 1)
  const m = useMeasure(() => {
    const panel = q(`.player-panel[data-player-id="${CSS.escape(victim.id)}"]`)
    const seat = panel?.closest<HTMLElement>('.seat') ?? panel
    return {
      av: avatarBox(victim.id),
      life: measure(panel?.querySelector<HTMLElement>('.pp-life') ?? null),
      seat: measure(seat ?? null),
      seatEl: seat,
      plaque: measure(plaqueEl(victim.name, false)),
      plaqueEl: plaqueEl(victim.name, false),
      cards: creatures(victim).map((c) => ({ id: c.id, b: cardBox(c.id) })),
      place: ps.length,
    }
  })
  useEffect(() => unpaintAll, [])
  useLayoutEffect(() => {
    if (!m) return
    const drain = eIO(pr(t, 0.7, 1.9))
    paint(m.seatEl ?? null, { filter: drain > 0 ? `grayscale(${drain}) brightness(${1 - 0.45 * drain})` : '' })
    paint(avatarEl(victim.id), { filter: t > 0.6 ? 'grayscale(1) brightness(.7)' : '' })
    paint(m.plaqueEl, { opacity: t > 1.2 ? String(1 - 0.45 * pr(t, 1.2, 1.6)) : '', filter: t > 1.2 ? 'grayscale(1)' : '' })
  })
  if (!m) return null
  const life = Math.round(lerp(4, 0, eIn(pr(t, 0, 0.5))))
  return (
    <>
      <Overlay
        t={t}
        draw={(g, t) => {
          const a = m.av
          if (a) {
            glow(g, a.x, a.y, 70, 'rgba(255,60,40,.9)', pr(t, 0.45, 0.55) * (1 - pr(t, 0.6, 1.1)))
            const grow = pr(t, 0.5, 0.85)
            if (grow > 0) {
              const rnd = seeded(23)
              g.save()
              g.beginPath()
              g.arc(a.x, a.y, a.w / 2 + 1, 0, TAU)
              g.clip()
              g.strokeStyle = 'rgba(255,240,220,.9)'
              g.lineWidth = 1.3
              for (let i = 0; i < 6; i++) {
                let ang = rnd() * TAU
                let x = a.x
                let y = a.y
                g.beginPath()
                g.moveTo(x, y)
                for (let k = 0; k < 4 * grow; k++) {
                  ang += (rnd() - 0.5) * 1.1
                  x += Math.cos(ang) * a.w * 0.16
                  y += Math.sin(ang) * a.w * 0.16
                  g.lineTo(x, y)
                }
                g.stroke()
              }
              g.restore()
            }
          }
          for (const c of m.cards) if (c.b) embers(g, c.b, hash(c.id), 0.8, t, 10)
          const p = m.plaque
          if (p) {
            const k = eOut(pr(t, 1.0, 1.4))
            if (k > 0) {
              g.save()
              g.strokeStyle = '#ff8a6a'
              g.shadowColor = '#ff3a1a'
              g.shadowBlur = 8
              g.lineWidth = 2.4
              g.beginPath()
              g.moveTo(p.x - p.w / 2 + 4, p.y + 1)
              g.lineTo(p.x - p.w / 2 + 4 + (p.w - 8) * k, p.y + 1)
              g.stroke()
              g.restore()
            }
          }
        }}
      />
      {m.life && t < 1.4 && (
        <div className="mm-life" style={{ left: m.life.x - m.life.w / 2, top: m.life.y - m.life.h / 2, width: m.life.w, height: m.life.h, opacity: 1 - pr(t, 1.0, 1.4) }}>
          {life}
        </div>
      )}
      {m.seat && t > 1.3 && (
        <div className="mm-out" style={{ left: m.seat.x, top: m.seat.y, opacity: eOut(pr(t, 1.3, 1.8)), scale: String(0.9 + 0.1 * eBack(pr(t, 1.3, 1.9))) }}>
          <b>{victim.name} is out</b>
          <span>
            {m.place === 4 ? '4th' : `${m.place}th`} of {ps.length} · turn 9
          </span>
        </div>
      )}
    </>
  )
}

/* ---------- 9. the monarch's crown changes hands; day turns to night ---------- */

function crown(g: CanvasRenderingContext2D, x: number, y: number, s: number, alpha: number) {
  if (alpha <= 0) return
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  g.globalAlpha = alpha
  const grd = g.createLinearGradient(0, -14, 0, 12)
  ;['#fff4cf', '#e2b764', '#9a6a1c'].forEach((c, i) => grd.addColorStop(i / 2, c))
  g.fillStyle = grd
  g.strokeStyle = 'rgba(40,24,4,.9)'
  g.lineWidth = 1.4
  g.shadowColor = '#ffcf6b'
  g.shadowBlur = 18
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
  g.shadowBlur = 0
  g.fillStyle = '#c0392b'
  g.beginPath()
  g.arc(0, 4, 2.6, 0, TAU)
  g.fill()
  g.restore()
}

export function Crown() {
  const ps = usePlayers()
  const t = useClock(2.2)
  const m = useMeasure(() => {
    const from = avatarBox(opp(ps).id)
    const to = avatarBox(me(ps).id)
    return from && to ? { from: { ...from, y: from.y - 34 }, to: { ...to, y: to.y - 34 } } : null
  })
  if (!m) return null
  return (
    <Overlay
      t={t}
      draw={(g, t) => {
        const fly = eIO(pr(t, 0.35, 1.25))
        const drop = eBack(pr(t, 1.25, 1.55))
        let p = m.from
        if (fly > 0) p = { ...m.from, ...arc(m.from, m.to, fly, 170) }
        if (fly >= 1) p = { ...m.to, y: m.to.y - 10 + 10 * drop }
        for (let i = 1; i < 14 && fly > 0 && fly < 1; i++) {
          const pp = arc(m.from, m.to, Math.max(0, fly - i * 0.025), 170)
          glow(g, pp.x, pp.y, 12 - i * 0.6, '#ffd27a', 0.55 - i * 0.035)
        }
        crown(g, p.x, p.y, 1.5 + 0.5 * Math.sin(Math.PI * fly), eOut(pr(t, 0, 0.35)))
        ring(g, m.from.x, m.from.y + 34, m.from.w / 2 + 6, 3, '#ffd27a', 0.8 * (1 - pr(t, 0.35, 0.8)) * pr(t, 0, 0.2))
        const land = pr(t, 1.45, 2.0)
        ring(g, m.to.x, m.to.y + 34, m.to.w / 2 + 4 + 18 * eOut(land), 3, '#ffd27a', land > 0 ? 1 - land : 0)
        glowText(g, 'You are the monarch', m.to.x + 120, m.to.y + 34, 22, '#ffe4a3', pr(t, 1.5, 1.7))
      }}
    />
  )
}

export function Night() {
  const t = useClock(2.6, 1.4, 2.4)
  const w = innerWidth
  const X = lerp(-0.25 * w, 1.25 * w, eIO(pr(t, 0, 1.6)))
  return (
    <>
      <div className="mm-night" style={{ clipPath: `inset(0 ${Math.max(0, w - X)}px 0 0)` }} />
      <Overlay
        t={t}
        draw={(g, t, w, h) => {
          const band = g.createLinearGradient(X - 160, 0, X + 40, 0)
          band.addColorStop(0, 'rgba(120,150,255,0)')
          band.addColorStop(0.8, 'rgba(170,190,255,.32)')
          band.addColorStop(1, 'rgba(255,214,150,0)')
          g.fillStyle = band
          g.fillRect(X - 160, 0, 200, h)
          const rnd = seeded(31)
          for (let i = 0; i < 46; i++) {
            const x = rnd() * w
            const y = rnd() * h * 0.6
            if (x > X) continue
            const tw = 0.5 + 0.5 * Math.sin(t * 6 + i)
            g.globalAlpha = pr(t, x / w + 0.2, x / w + 0.5) * tw * (1 - pr(t, 2.0, 2.6) * 0.7)
            g.fillStyle = '#eef2ff'
            g.beginPath()
            g.arc(x, y, 1 + rnd(), 0, TAU)
            g.fill()
          }
          g.globalAlpha = 1
          // the sun sets on the left, the moon rises on the right of the top bar
          const sun = pr(t, 0, 0.9)
          glow(g, w * 0.32, 24 + 40 * eIn(sun), 34, 'rgba(255,190,90,.95)', 1 - sun)
          const moon = eOut(pr(t, 0.8, 1.8))
          if (moon > 0) {
            const x = w * 0.62
            const y = 70 - 46 * moon
            glow(g, x, y, 40, 'rgba(170,190,255,.8)', moon * 0.7)
            g.save()
            g.globalAlpha = moon
            g.fillStyle = '#eef2ff'
            g.beginPath()
            g.arc(x, y, 12, 0, TAU)
            g.fill()
            g.globalCompositeOperation = 'destination-out'
            g.beginPath()
            g.arc(x + 5, y - 3, 10, 0, TAU)
            g.fill()
            g.restore()
            glowText(g, 'Night', x + 46, y + 2, 20, '#dfe6ff', moon)
          }
        }}
      />
    </>
  )
}

/* ---------- 10. commander damage: the hit lands on a ring that fills toward 21 ---------- */

export function CmdDamage() {
  const ps = usePlayers()
  const t = useClock(2.2)
  const m = useMeasure(() => {
    const src = creatures(me(ps))[0]
    const av = avatarBox(opp(ps).id)
    const from = src ? cardBox(src.id) : null
    return av && from && src ? { from, badge: { x: av.x + av.w / 2 + 34, y: av.y + av.h / 2 + 30, w: 46, h: 46 }, art: imgSrc(src.id) } : null
  })
  if (!m) return null
  const value = Math.round(lerp(14, 18, eOut(pr(t, 0.55, 1.1))))
  const red = value >= 18
  const pulse = pr(t, 1.1, 1.7)
  return (
    <>
      <Overlay
        t={t}
        draw={(g, t) => {
          const k = eIO(pr(t, 0.05, 0.55))
          if (k > 0 && k < 1) {
            const p = arc(m.from, m.badge, k, 90)
            glow(g, p.x, p.y, 22, '#ff8a5a', 1)
            for (let i = 1; i < 9; i++) {
              const pp = arc(m.from, m.badge, Math.max(0, k - i * 0.03), 90)
              glow(g, pp.x, pp.y, 12 - i, '#ff5a2a', 0.5 - i * 0.05)
            }
          }
          ring(g, m.badge.x, m.badge.y, 26 + 26 * eOut(pulse), 3, '#ff5a3a', pulse > 0 ? 1 - pulse : 0)
          glowText(g, '+4 commander damage', m.badge.x + 100, m.badge.y - 30 - 16 * eOut(pr(t, 0.6, 1.6)), 18, '#ffb08a', pr(t, 0.55, 0.7) * (1 - pr(t, 1.6, 2.1)))
        }}
      />
      <div className={`mm-cmd ${red ? 'red' : ''}`} style={{ left: m.badge.x - 23, top: m.badge.y - 23, scale: String(1 + 0.18 * Math.sin(Math.PI * pulse)) }}>
        <img src={m.art} alt="" referrerPolicy="no-referrer" />
        <svg viewBox="0 0 46 46" aria-hidden="true">
          <circle cx="23" cy="23" r="20" className="bg" />
          <circle cx="23" cy="23" r="20" className="run" pathLength="21" strokeDasharray={`${value} 21`} />
        </svg>
        <span>{value}</span>
      </div>
    </>
  )
}

/* ---------- 11. mill and discard: cards riffle from the library (or the hand) into the graveyard ---------- */

export function Mill() {
  const ps = usePlayers()
  const t = useClock(2.3)
  const m = useMeasure(() => {
    const o = opp(ps)
    const lib = zoneBox(o.id, 'library')
    const grave = zoneBox(o.id, 'graveyard')
    const faces = ps.flatMap((p) => creatures(p)).map((c) => imgSrc(c.id)).filter(Boolean)
    const handCards = [...document.querySelectorAll<HTMLElement>('.hand [data-card-id]')]
    const discard = handCards.at(-1) ?? null
    return lib && grave ? { lib, grave, faces, discard, dBox: measure(discard), dSrc: discard?.querySelector('img')?.getAttribute('src') ?? '', myGrave: zoneBox(me(ps).id, 'graveyard') } : null
  })
  useEffect(() => unpaintAll, [])
  useLayoutEffect(() => {
    if (m) paint(m.discard, { opacity: t > 1.0 ? '0' : '' })
  })
  if (!m) return null
  const W = 46
  const H = 64
  return (
    <>
      <Overlay t={t} draw={(g, t) => {
        pilePulse(g, m.grave, t, 1.0, '+4 milled')
        pilePulse(g, m.myGrave, t, 1.75, 'Discarded')
      }} />
      {[0, 1, 2, 3].map((i) => {
        const k = eIO(pr(t, 0.1 + i * 0.14, 0.62 + i * 0.14))
        if (k <= 0 || k >= 1) return null
        const p = arc(m.lib, m.grave, k, 70)
        const turn = pr(k, 0.3, 0.6)
        return (
          <div key={i} className="mm-flipper" style={{ left: p.x - W / 2, top: p.y - H / 2, width: W, height: H, transform: `perspective(500px) rotateY(${180 - turn * 180}deg) rotate(${(i - 1.5) * 6 * Math.sin(Math.PI * k)}deg)` }}>
            <img className="mm-face" src={m.faces[i % Math.max(1, m.faces.length)]} alt="" referrerPolicy="no-referrer" />
            <div className="mm-face mm-back mm-rear" />
          </div>
        )
      })}
      {m.dBox && m.myGrave && t > 1.0 && t < 1.8 && (() => {
        const k = eIO(pr(t, 1.0, 1.75))
        const p = arc(m.dBox, m.myGrave, k, 110)
        return <Ghost src={m.dSrc} b={{ ...m.dBox, ...p }} style={{ scale: String(1 - 0.5 * k), rotate: `${-20 * k}deg`, filter: `grayscale(${k})` }} />
      })()}
    </>
  )
}

/* ---------- 12. coin, die and shuffle on the table ---------- */

export function Dice() {
  const ps = usePlayers()
  const t = useClock(3.0)
  const m = useMeasure(() => ({ c: tableMiddle(), lib: zoneBox(me(ps).id, 'library') }))
  if (!m) return null
  return (
    <>
      <Overlay
        t={t}
        draw={(g, t) => {
          const cx = m.c.x - 100
          const cy = m.c.y
          const plate = pr(t, 0, 0.3) * (1 - pr(t, 2.6, 3.0))
          g.save()
          g.globalAlpha = plate
          const pg = g.createRadialGradient(m.c.x, cy, 20, m.c.x, cy, 300)
          pg.addColorStop(0, 'rgba(8,5,2,.72)')
          pg.addColorStop(1, 'rgba(8,5,2,0)')
          g.fillStyle = pg
          g.fillRect(m.c.x - 320, cy - 320, 640, 640)
          g.restore()
          // the coin
          const k = pr(t, 0, 1.1)
          const bounce = k >= 1 ? Math.abs(Math.sin(pr(t, 1.1, 1.4) * Math.PI)) * 14 * (1 - pr(t, 1.1, 1.4)) : 0
          const y = cy - Math.sin(Math.PI * k) * 190 - bounce
          const spin = k < 1 ? k * 15 * Math.PI : 0
          const r = 26
          const sy = Math.max(0.08, Math.abs(Math.cos(spin)))
          g.save()
          g.globalAlpha = 0.35
          g.fillStyle = '#000'
          g.beginPath()
          g.ellipse(cx, cy + 30, r * (0.6 + 0.4 * (1 - Math.sin(Math.PI * k))), 6, 0, 0, TAU)
          g.fill()
          g.restore()
          g.save()
          g.translate(cx, y)
          g.scale(1, sy)
          const face = g.createRadialGradient(-8, -8, 2, 0, 0, r)
          face.addColorStop(0, '#fff4cf')
          face.addColorStop(0.6, '#d8a63f')
          face.addColorStop(1, '#7a5418')
          g.fillStyle = face
          g.shadowColor = '#ffcf6b'
          g.shadowBlur = k >= 1 ? 18 : 6
          g.beginPath()
          g.arc(0, 0, r, 0, TAU)
          g.fill()
          g.restore()
          if (k >= 1) crown(g, cx, y, 0.62, 1)
          glowText(g, 'Heads', cx, cy + 58, 24, '#ffe4a3', pr(t, 1.35, 1.6))
          glowText(g, 'You won the flip', cx, cy + 82, 15, '#e8d9b8', pr(t, 1.45, 1.7))
          // the die: rolls in from the right and settles on 17
          const dk = eOut(pr(t, 0.2, 1.4))
          const dx = lerp(m.c.x + 300, m.c.x + 100, dk)
          const dy = cy - Math.abs(Math.sin(dk * Math.PI * 3)) * 30 * (1 - dk)
          g.save()
          g.translate(dx, dy)
          g.rotate((1 - dk) * 9)
          g.beginPath()
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * TAU - Math.PI / 2
            if (i) g.lineTo(Math.cos(a) * 30, Math.sin(a) * 30)
            else g.moveTo(Math.cos(a) * 30, Math.sin(a) * 30)
          }
          g.closePath()
          const dg = g.createLinearGradient(-30, -30, 30, 30)
          dg.addColorStop(0, '#5a2d8a')
          dg.addColorStop(1, '#22103a')
          g.fillStyle = dg
          g.shadowColor = dk >= 1 ? '#c9a2ff' : 'transparent'
          g.shadowBlur = 20
          g.fill()
          g.shadowBlur = 0
          g.strokeStyle = 'rgba(230,210,255,.7)'
          g.lineWidth = 1.4
          g.stroke()
          g.beginPath()
          for (let i = 0; i < 3; i++) {
            const a = (i / 3) * TAU - Math.PI / 2
            if (i) g.lineTo(Math.cos(a) * 19, Math.sin(a) * 19)
            else g.moveTo(Math.cos(a) * 19, Math.sin(a) * 19)
          }
          g.closePath()
          g.stroke()
          g.rotate(-(1 - dk) * 9)
          g.fillStyle = '#fff'
          g.font = '700 15px Inter, sans-serif'
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          g.fillText(dk >= 1 ? '17' : String(1 + (Math.floor(t * 18) * 7) % 20), 0, 2)
          g.restore()
          glowText(g, 'd20 · 17', m.c.x + 100, cy + 58, 22, '#e3d0ff', pr(t, 1.45, 1.7))
          // shuffle: the library splits and riffles back together
          if (m.lib) {
            const L = m.lib
            const s = pr(t, 1.9, 2.9)
            if (s > 0 && s < 1) {
              const split = Math.sin(Math.PI * Math.min(1, s * 1.6)) * 26
              for (let i = 0; i < 10; i++) {
                const left = i % 2 === 0
                const drop = pr(s, 0.3 + i * 0.05, 0.42 + i * 0.05)
                const x = L.x + (left ? -split : split) * (1 - drop)
                const yy = L.y - 10 - i * 1.2 + drop * 10
                g.save()
                g.translate(x, yy)
                g.rotate((left ? -1 : 1) * 0.12 * (1 - drop))
                g.fillStyle = '#5b3b1c'
                g.strokeStyle = '#d6a75a'
                g.lineWidth = 1
                g.fillRect(-L.w * 0.42, -L.h * 0.42, L.w * 0.84, L.h * 0.84)
                g.strokeRect(-L.w * 0.42, -L.h * 0.42, L.w * 0.84, L.h * 0.84)
                g.restore()
              }
            }
            glowText(g, 'Shuffled', L.x, L.y - L.h / 2 - 16, 18, '#ffe4a3', pr(t, 2.6, 2.75))
          }
        }}
      />
    </>
  )
}

/* ---------- 13. the clock running low ---------- */

export function Clock() {
  const t = useClock(3.0, 0.2, 0.2)
  const m = useMeasure(() => measure(q('.rail-clock')))
  if (!m) return null
  const stage = t < 1 ? 0 : t < 2 ? 1 : 2
  const left = ['1:12', '0:58', '0:09'][stage]
  const tick = stage === 1 ? pr(t, 1, 1.4) : stage === 2 ? (t * 2) % 1 : 0
  return (
    <>
      {stage === 2 && <div className="mm-edge" style={{ opacity: 0.5 + 0.5 * Math.sin(t * Math.PI * 4) }} />}
      <div className={`mm-clock s${stage}`} style={{ left: m.x - 34, top: m.y - m.h / 2 - 4 }}>
        <span className="face" style={{ scale: String(1 + 0.12 * Math.sin(Math.PI * tick)) }}>
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="16" />
            <circle cx="18" cy="18" r="16" className="run" pathLength="100" strokeDasharray={`${[78, 40, 8][stage]} 100`} />
          </svg>
          <b>0:{['14', '22', '27'][stage]}</b>
        </span>
        <span className="left">{left}</span>
      </div>
    </>
  )
}

/* ---------- 14. the opening hand is dealt; the untap step ripples across your permanents ---------- */

export function Deal() {
  const ps = usePlayers()
  const t = useClock(3.0)
  const m = useMeasure(() => {
    const hand = [...document.querySelectorAll<HTMLElement>('.hand [data-card-id]')].slice(0, 7).map((el) => ({ el, b: measure(el)!, src: el.querySelector<HTMLImageElement>('img.card-img.loaded')?.src ?? '' }))
    const lib = zoneBox(me(ps).id, 'library')
    const mine = q('.seat.mine')
    const lands = (me(ps).battlefield ?? []).filter((c) => c.types.includes('Land')).map((c) => cardEl(c.id)).filter((e): e is HTMLElement => !!e)
    return lib ? { hand, lib, seat: measure(mine), lands: lands.map((el) => ({ el, b: measure(el)! })) } : null
  })
  const at = (k: number) => 0.1 + k * 0.11
  useEffect(() => unpaintAll, [])
  useLayoutEffect(() => {
    if (!m) return
    m.hand.forEach((c, k) => paint(c.el, { opacity: t - at(k) > 0.5 ? '' : '0' }))
  })
  if (!m) return null
  return (
    <>
      <Overlay
        t={t}
        draw={(g, t) => {
          if (!m.seat) return
          const k = pr(t, 1.7, 2.8)
          if (k <= 0 || k >= 1) return
          const s = m.seat
          const X = lerp(s.x - s.w / 2 - 80, s.x + s.w / 2 + 80, k)
          const grd = g.createLinearGradient(X - 90, 0, X + 30, 0)
          grd.addColorStop(0, 'rgba(255,236,190,0)')
          grd.addColorStop(0.75, 'rgba(255,236,190,.28)')
          grd.addColorStop(1, 'rgba(255,236,190,0)')
          g.fillStyle = grd
          g.fillRect(X - 90, s.y - s.h / 2, 120, s.h)
          for (const l of m.lands) {
            const near = 1 - Math.min(1, Math.abs(X - 20 - l.b.x) / 70)
            glow(g, l.b.x, l.b.y, l.b.w * 0.9, 'rgba(255,236,190,.9)', 0.55 * near)
          }
          glowText(g, 'Untap', s.x - s.w / 2 + 60, s.y - s.h / 2 + 22, 20, '#ffe4a3', pr(t, 1.7, 1.9) * (1 - pr(t, 2.6, 2.9)))
        }}
      />
      {m.hand.map((c, k) => {
        const u = t - at(k)
        if (u <= 0 || u > 0.55) return null
        const fly = eOut(pr(u, 0, 0.38))
        const turn = pr(u, 0.3, 0.5)
        const p = arc(m.lib, c.b, fly, 60)
        return (
          <div key={k} className="mm-flipper" style={{ left: p.x - c.b.w / 2, top: p.y - c.b.h / 2, width: c.b.w, height: c.b.h, scale: String(0.6 + 0.4 * fly), transform: `perspective(700px) rotateY(${180 - 180 * turn}deg) rotate(${(1 - fly) * -14}deg)` }}>
            <img className="mm-face" src={c.src} alt="" referrerPolicy="no-referrer" />
            <div className="mm-face mm-back mm-rear" />
          </div>
        )
      })}
    </>
  )
}

export const BEATS: Record<string, () => ReactNode> = {
  wipe: Wipe,
  resolve: Resolve,
  shatter: Shatter,
  leave: Leave,
  tokens: Tokens,
  charge: Charge,
  flip: Flip,
  elim: Eliminated,
  crown: Crown,
  night: Night,
  cmd: CmdDamage,
  mill: Mill,
  dice: Dice,
  clock: Clock,
  deal: Deal,
}

