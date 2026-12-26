import { addAfterEffect, useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { Vector3, type Box3, type Object3D } from 'three'
import { motionOn } from '../../../../lib/fx/useFx'
import type { FullId, FullPlan } from '../../fx/full'
import { running } from '../../fx/runner'
import type { Spot } from '../../fx/where'
import { Fx } from './engine'
import { SCENES, caption, wingPicture } from './scenes'

/** seconds each runs in a game: shorter than on the page they were made for, so the game does not wait */
const LASTS: Record<FullId, number> = { fire: 3.6, judge: 3.6, void: 3.8, bolt: 2.6, counter: 2.6, exile: 2.6, dragon: 3.2, angel: 3.2, ultimate: 3.4, storm: 3.4, steal: 2.9, dawn: 3.2 }
const NEEDS_PICTURE = new Set<FullId>(['bolt', 'counter', 'exile', 'dragon', 'angel', 'ultimate', 'storm', 'steal'])
/** the effects count in a table 750 high with its middle at 470 */
const H = 750
const MID = 470

type Rect = [number, number, number, number]
type Scene = { len: number; draw: (f: unknown, t: number, env: unknown) => unknown }
type Engine = {
  size: (w: number, h: number) => void
  grab: (name: 'A' | 'B' | 'D', canvas: HTMLCanvasElement) => void
  forget: () => void
  frame: (scene: Scene, env: unknown, t: number, fade?: number) => void
  card: (o: object) => void
}

const corner = new Vector3()

const stand = (rects: Rect[], more: object = {}) => {
  const flat = new Float32Array(48)
  rects.slice(0, 12).forEach((r, i) => flat.set(r, i * 4))
  return { list: rects, rects: flat, n: Math.min(12, rects.length), P0: [MID, 330], P1: [MID, 330], P2: [0, 0], /* the stack hangs there */ from: [810, 150, 150], A: 'A', B: 'B', C: null, ...more }
}

/** what an effect is told about the places it plays at, in its own measure */
function envOf(plan: FullPlan, rects: Rect[], from: Rect | null, picture: CanvasImageSource) {
  const r = rects[0]
  const e = stand(rects, { C: picture })
  switch (plan.id) {
    case 'judge':
      return { ...e, P0: [MID, 290] }
    case 'void':
    case 'dawn':
      return { ...e, P0: [MID, 300], night: plan.night }
    case 'bolt':
      return { ...e, P0: [r[0], r[1]], P1: [960, 40], dies: plan.dies, U: [plan.dies ? 1 : 0, 0, 0, 0] }
    case 'counter':
      return stand([[MID, 330, 236, 329]], { C: picture })
    case 'exile':
      return { ...e, P0: [MID, 300], P1: [r[0], r[1]] }
    case 'dragon':
      return { ...e, A: 'D', P0: [r[0], r[1]], P1: [r[0], r[1] + r[3] / 2], wing: wingPicture() }
    case 'angel':
      return { ...e, A: 'D', P0: [r[0], r[1]] }
    case 'ultimate':
      return { ...e, P0: [r[0], r[1]] }
    case 'storm': {
      const n = Math.min(6, Math.max(2, plan.copies ?? 2))
      return stand(Array.from({ length: n }, (_, i): Rect => [MID + (i - (n - 1) / 2) * 104, 372 - 26 * Math.sin((i / (n - 1)) * Math.PI), 128, 178]), { C: picture })
    }
    case 'steal':
      return { ...e, P0: from ? [from[0], from[1]] : [MID, 720] }
    default:
      return e
  }
}

/** a picture the graphics card may read: one from another address must be asked for as such */
function readable(img: HTMLImageElement | null | undefined): Promise<HTMLImageElement | null> {
  if (!img?.src) return Promise.resolve(null)
  if (img.complete && img.naturalWidth && (img.crossOrigin || new URL(img.src, location.href).origin === location.origin)) return Promise.resolve(img)
  const own = new Image()
  own.crossOrigin = 'anonymous'
  own.src = img.src
  return own.decode().then(() => own, () => null)
}

const plain = () => {
  const c = Object.assign(document.createElement('canvas'), { width: 60, height: 84 })
  const g = c.getContext('2d')
  if (g) Object.assign(g, { fillStyle: '#2a2230' }).fillRect(0, 0, 60, 84)
  return c
}

/** set when this device was too slow for them: the usual effects play for the rest of the visit */
let tooSlow = false

/**
 * Plays the full effects on a canvas of its own right over the 3D table's: it draws the table's picture again, bent, lit
 * and burned. A is the table as it was, B as it is now, D as it was without the cards the effect is about.
 */
export function FullLayer() {
  const get = useThree((s) => s.get)
  useEffect(() => {
    const table = get().gl.domElement
    const out = Object.assign(document.createElement('canvas'), { className: 'table3d-full' })
    out.setAttribute('aria-hidden', 'true')
    let fx: Engine | null = null
    try {
      fx = new Fx(out) as unknown as Engine
    } catch {
      return // the usual effects play
    }
    table.after(out)
    let frame = 0
    let playing = false
    let gone = false

    const toOwn = (x: number, y: number, w: number, h: number): Rect => {
      const box = table.getBoundingClientRect()
      const k = H / box.height
      return [(x - box.left - box.width / 2) * k + MID, (y - box.top) * k, w * k, h * k]
    }
    const rectOf = (c: { id?: string; spot: Spot }): Rect => {
      const { scene, camera } = get()
      const card = c.id ? scene.getObjectByName(`card:${c.id}`) : undefined
      const face = card && faceOf(card)
      if (face) {
        face.geometry.computeBoundingBox()
        const b = face.geometry.boundingBox
        const box = table.getBoundingClientRect()
        const xs: number[] = []
        const ys: number[] = []
        face.updateWorldMatrix(true, false)
        for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) {
          const p = face.localToWorld(corner.set(x, y, 0)).project(camera)
          xs.push(box.left + ((p.x + 1) / 2) * box.width)
          ys.push(box.top + ((1 - p.y) / 2) * box.height)
        }
        const [l, r, t, d] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
        return toOwn((l + r) / 2, (t + d) / 2, r - l, d - t)
      }
      return toOwn(c.spot.x, c.spot.y, c.spot.w, c.spot.h * Math.abs(camera.getWorldDirection(corner).y))
    }
    const fit = () => {
      const k = Math.min(devicePixelRatio || 1, 1.5)
      const w = Math.max(2, Math.round(table.clientWidth * k))
      const h = Math.max(2, Math.round(table.clientHeight * k))
      if (out.width === w && out.height === h) return
      out.width = w
      out.height = h
      fx!.size(w, h)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      playing = false
      out.style.visibility = 'hidden'
      fx?.forget()
    }
    out.style.visibility = 'hidden'

    // the picture of the table is taken again after each frame it draws
    const off = addAfterEffect(() => {
      if (playing) fx!.grab('B', table)
    })

    const play = (plan: FullPlan, k: number): boolean => {
      if (playing || gone || tooSlow || !motionOn() || document.hidden || !table.clientWidth) return false
      if (plan.cards.length === 0 && !['counter', 'storm', 'dawn'].includes(plan.id)) return false
      const engine = fx!
      const rects = plan.cards.map(rectOf)
      const from = plan.from ? toOwn(plan.from.x, plan.from.y, plan.from.w, plan.from.h) : null
      fit()
      engine.grab('A', table)
      engine.grab('B', table)
      const { gl, scene, camera, invalidate } = get()
      const hidden = plan.cards.flatMap((c) => (c.id && scene.getObjectByName(`card:${c.id}`)) || []).filter((o) => o.visible)
      hidden.forEach((o) => (o.visible = false))
      if (hidden.length) gl.render(scene, camera)
      engine.grab('D', table)
      hidden.forEach((o) => (o.visible = true))
      if (hidden.length) gl.render(scene, camera)
      invalidate()

      playing = true
      const show = SCENES[plan.id] as Scene
      const words = plan.words ? caption(plan.words, '#fff1cf') : null
      const scene2: Scene = {
        len: show.len,
        draw(f, t, env) {
          const post = show.draw(f, t, env)
          const a = Math.min(1, Math.max(0, (t - show.len * 0.3) / 0.3), Math.max(0, (show.len * 0.88 - t) / 0.4))
          if (words && a > 0) engine.card({ img: words, x: MID, y: 600, w: 800, h: 120, alpha: a })
          return post
        },
      }
      const start = (picture: CanvasImageSource) => {
        if (gone || !playing) return
        const env = envOf(plan, rects, from, picture)
        const t0 = performance.now()
        const ms = LASTS[plan.id] * 1000 * k
        let last = t0
        let slow = 0
        const draw = () => {
          const now = performance.now()
          const u = (now - t0) / ms
          if (u >= 1 || gone) return stop()
          const took = now - last
          last = now
          // shortcut: 45 ms is a guess at what looks slow, set it from real devices
          slow = Math.max(0, slow + (took > 45 ? Math.min(took, 200) : -took))
          if (slow > 900) tooSlow = true
          try {
            engine.frame(scene2, env, u * show.len, Math.min(1, (1 - u) / 0.12))
            out.style.visibility = 'visible'
          } catch {
            tooSlow = true
          }
          if (tooSlow) return stop()
          frame = requestAnimationFrame(draw)
        }
        draw()
      }
      if (NEEDS_PICTURE.has(plan.id))
        void Promise.race([readable(plan.img), new Promise<null>((r) => setTimeout(r, 400, null))]).then((img) => start(img ?? plain()))
      else start(plain())
      return true
    }

    // built one at a time while nothing plays, not in the middle of the first effect
    const ids = Object.keys(LASTS) as FullId[]
    let warm = 0
    const warmUp = () => {
      // each one holds the page up for a moment: not under the opening circle
      if (document.querySelector('.game-intro')) return void setTimeout(warmUp, 500)
      const id = ids[warm]
      if (gone || !id) return
      if (!playing) {
        warm++
        try {
          if (warm === 1) for (const x of ['A', 'B', 'D'] as const) fx!.grab(x, plain())
          const scene = SCENES[id] as Scene
          const env = envOf({ id, cards: [], dies: true }, [[400, 300, 80, 110], [500, 300, 80, 110]], null, plain())
          for (const u of [0.02, 0.3, 0.5, 0.7]) fx!.frame(scene, env, u * scene.len, 0)
        } catch {
          tooSlow = true
        }
      }
      if (!tooSlow) setTimeout(warmUp, 250)
    }
    const first = setTimeout(warmUp, 1500)

    const lost = () => {
      gone = true
      stop()
    }
    out.addEventListener('webglcontextlost', lost)
    running.full = play
    return () => {
      clearTimeout(first)
      off()
      if (running.full === play) running.full = null
      out.removeEventListener('webglcontextlost', lost)
      gone = true
      cancelAnimationFrame(frame)
      out.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
      out.remove()
      fx = null
    }
  }, [get])
  return null
}

type Face = Object3D & { geometry: { computeBoundingBox: () => void; boundingBox: Box3 } }
/** the picture side of a card, marked by FACE */
function faceOf(card: Object3D): Face | null {
  const faces: Object3D[] = []
  card.traverse((x) => void (x.userData.face && faces.push(x)))
  return (faces[0] as Face | undefined) ?? null
}
