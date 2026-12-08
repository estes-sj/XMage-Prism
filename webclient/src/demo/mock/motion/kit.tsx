import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { fitCanvas } from '../../../components/game/intro/kit'
import type { Player } from '../../../protocol/messages'
import { useStore } from '../../../state/store'

/** Helpers for the motion mockups: a clock to scrub, places on the board in 2D and 3D, a canvas and card ghosts. */

export const params = () => new URLSearchParams(location.hash.split('?')[1] ?? '')

/** Seconds into a beat of `dur` s: fixed by `&t=`, else a loop with a pause before and after. */
export function useClock(dur: number, before = 1.4, after = 1.8): number {
  const at = params().get('t')
  const fixed = at === null ? null : Number(at)
  const [t, setT] = useState(fixed ?? 0)
  useEffect(() => {
    if (fixed !== null) return
    const start = performance.now()
    let raf = 0
    const loop = (now: number) => {
      const s = (((now - start) / 1000) % (before + dur + after)) - before
      setT(Math.max(0, Math.min(dur, s)))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [fixed, dur, before, after])
  return t
}

const NONE: Player[] = []
export const usePlayers = () => useStore((s) => s.game?.state?.players ?? NONE)
export const creatures = (p: Player | undefined) => (p?.battlefield ?? []).filter((c) => c.types.includes('Creature'))

/** a place on screen, x and y the middle */
export interface Box { x: number; y: number; w: number; h: number }
const boxOf = (r: DOMRect): Box => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height })
export const q = (sel: string) => document.querySelector<HTMLElement>(sel)
export const is3d = () => !!window.__table3d

// where an element was before a mockup moved it, so measuring does not follow the move
const home = new WeakMap<HTMLElement, DOMRect>()
const touched = new Set<HTMLElement>()
export function measure(e: HTMLElement | null): Box | null {
  if (!e) return null
  return boxOf(home.get(e) ?? e.getBoundingClientRect())
}
/** Sets inline styles on a real element of the board; all are cleared when the mockup goes. */
export function paint(e: HTMLElement | null, style: Partial<Record<'opacity' | 'filter' | 'clipPath' | 'translate' | 'rotate' | 'scale' | 'boxShadow' | 'visibility' | 'transition' | 'zIndex', string>>) {
  if (!e) return
  if (!home.has(e)) home.set(e, e.getBoundingClientRect())
  touched.add(e)
  Object.assign(e.style, style)
}
export function unpaintAll() {
  for (const e of touched) {
    for (const k of ['opacity', 'filter', 'clipPath', 'translate', 'rotate', 'scale', 'boxShadow', 'visibility', 'transition', 'zIndex'] as const) e.style[k] = ''
    home.delete(e)
  }
  touched.clear()
}

export const cardEl = (id: string) => q(`.bf-canvas [data-card-id="${CSS.escape(id)}"]`) ?? q(`[data-card-id="${CSS.escape(id)}"]`)
const at3d = (name: string, w = 70, h = 98): Box | null => {
  const p = window.__table3d?.screenOf(name)
  return p ? { x: p.x, y: p.y, w, h } : null
}
export const cardBox = (id: string): Box | null => (is3d() ? at3d(id) : measure(cardEl(id)))
export const avatarEl = (pid: string) => q(`.player-panel[data-player-id="${CSS.escape(pid)}"] .pp-avatar`)
export const avatarBox = (pid: string): Box | null => (is3d() ? at3d(pid, 60, 60) : measure(avatarEl(pid)))
export const zoneEl = (pid: string, zone: 'library' | 'graveyard' | 'hand' | 'exile') =>
  q(`.zone-piles[data-player="${CSS.escape(pid)}"] [data-zone="${zone}"]`) ??
  q(`.zone-piles[data-player="${CSS.escape(pid)}"] [data-testid="pile-${zone}"]`) ??
  q(`[data-player-id="${CSS.escape(pid)}"] [data-zone="${zone}"]`)
export const zoneBox = (pid: string, zone: 'library' | 'graveyard' | 'hand' | 'exile'): Box | null => (is3d() ? at3d(pid, 60, 60) : measure(zoneEl(pid, zone)))
export const plaqueEl = (name: string, you: boolean) => q(`.turn-strip .plaque[title^="${CSS.escape(name)}:"]`) ?? (you ? q('.turn-strip .plaque .nm') : null)
export const imgSrc = (id: string) => cardEl(id)?.querySelector<HTMLImageElement>('img.card-img.loaded')?.src ?? ''
export const img = (id: string) => cardEl(id)?.querySelector<HTMLImageElement>('img.card-img.loaded') ?? null

/** Re-measures every 400 ms, for things placed on a board that settles as pictures load. */
export function useMeasure<T>(fn: () => T): T | null {
  const [v, setV] = useState<T | null>(null)
  const f = useRef(fn)
  f.current = fn
  useEffect(() => {
    const run = () => setV(f.current())
    const first = setTimeout(run, 50)
    const timer = setInterval(run, 400)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [])
  return v
}

/** A canvas over the whole window, drawn anew for each t. */
export function Overlay({ t, draw, z }: { t: number; draw: (g: CanvasRenderingContext2D, t: number, w: number, h: number) => void; z?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const c = ref.current
    if (!c) return
    const w = innerWidth
    const h = innerHeight
    const dpr = fitCanvas(c, w, h)
    const g = c.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    draw(g, t, w, h)
  })
  return <canvas ref={ref} className="mm-canvas" style={z ? { zIndex: z } : undefined} aria-hidden="true" />
}

/** A floating copy of a card (its picture, or a card back), placed by its middle. */
export function Ghost({ src, b, style, back, children }: { src?: string; b: Box; style?: CSSProperties; back?: boolean; children?: ReactNode }) {
  return (
    <div className="mm-ghost" style={{ left: b.x - b.w / 2, top: b.y - b.h / 2, width: b.w, height: b.h, ...style }}>
      {back || !src ? <div className="mm-back" /> : <img src={src} alt="" draggable={false} referrerPolicy="no-referrer" />}
      {children}
    </div>
  )
}

/** a point along a curve from a to b that rises by `lift` px in the middle */
export function arc(a: Box, b: Box, k: number, lift: number) {
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - Math.sin(Math.PI * k) * lift }
}

export function glowText(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, alpha: number) {
  g.save()
  g.globalAlpha = alpha
  g.font = `700 ${size}px "Cormorant SC", serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.shadowColor = color
  g.shadowBlur = 14
  g.fillStyle = color
  g.fillText(text, x, y)
  g.shadowBlur = 0
  g.lineWidth = 1
  g.strokeStyle = 'rgba(0,0,0,.6)'
  g.strokeText(text, x, y)
  g.restore()
}

export function ring(g: CanvasRenderingContext2D, x: number, y: number, r: number, width: number, color: string, alpha: number) {
  if (alpha <= 0 || r <= 0) return
  g.save()
  g.globalAlpha = alpha
  g.strokeStyle = color
  g.lineWidth = width
  g.shadowColor = color
  g.shadowBlur = 18
  g.beginPath()
  g.arc(x, y, r, 0, Math.PI * 2)
  g.stroke()
  g.restore()
}

export function glow(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) {
  if (alpha <= 0 || r <= 0) return
  g.save()
  g.globalAlpha = alpha
  const grd = g.createRadialGradient(x, y, 0, x, y, r)
  grd.addColorStop(0, color)
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grd
  g.fillRect(x - r, y - r, r * 2, r * 2)
  g.restore()
}
