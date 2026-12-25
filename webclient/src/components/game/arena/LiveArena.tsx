import { useEffect, useRef } from 'react'
import { arenaUrl, isRoom } from '../../../lib/looks'
import { motionOn } from '../../../lib/fx/useFx'
import { useSettings } from '../../../lib/useSettings'
import { makeRoom, type Mark } from './live'

const picture = (src: string) => {
  const i = new Image()
  i.src = src
  return i.decode().then(() => i)
}

/** whether rooms move: only in High detail, never in Calm or with reduced motion */
export const useLive = () => useSettings((s) => s.ui.highDetail && s.ui.animations && !s.ui.calm) && motionOn()

/** Draws a room on a canvas of its own, over and over; returns how to end it. Without one the still picture stays. */
export function runRoom(arena: string, dim: number, every: number, ready: (canvas: HTMLCanvasElement, size: (w: number, h: number) => void) => void, drawn?: () => void): () => void {
  const canvas = document.createElement('canvas')
  let room: ReturnType<typeof makeRoom> = null
  let frame = 0
  let gone = false
  let last = 0
  let slow = 0
  const stop = () => {
    if (gone) return
    gone = true
    cancelAnimationFrame(frame)
    room?.free()
    canvas.remove()
  }
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw)
    const took = now - last
    if (took < every || document.hidden) return
    last = now
    // shortcut: 120 ms is a guess at what is too slow, set it from real devices
    slow = Math.max(0, slow + (took > 120 && took < 1000 ? took : -took))
    if (slow > 3000) return stop()
    room!.draw(now / 1000, dim)
    drawn?.()
  }
  const file = arenaUrl(arena).replace('.webp', '')
  void Promise.all([picture(`${file}-a.webp`), picture(`${file}-b.webp`), fetch(`${file}.json`).then((r) => r.json() as Promise<Mark[]>)]).then(([a, b, marks]) => {
    if (gone) return
    room = makeRoom(canvas, a, b, marks)
    if (!room) return
    canvas.addEventListener('webglcontextlost', stop)
    ready(canvas, room.size)
    frame = requestAnimationFrame(draw)
  }).catch(() => {})
  return stop
}

/** The chosen room in motion behind the flat board, over its still picture. */
export function LiveArena({ dim }: { dim: number }) {
  const arena = useSettings((s) => s.ui.arena)
  const live = useLive()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = ref.current
    if (!box || !live || !isRoom(arena)) return
    let watch: ResizeObserver | null = null
    // thirty a second is enough for a fire, and leaves the rest to the game
    const stop = runRoom(arena, dim, 30, (canvas, size) => {
      const fit = () => {
        const k = Math.min(devicePixelRatio || 1, 1920 / Math.max(1, box.clientWidth))
        if (box.clientWidth) size(Math.round(box.clientWidth * k), Math.round(box.clientHeight * k))
      }
      box.append(canvas)
      watch = new ResizeObserver(fit)
      watch.observe(box)
      fit()
    })
    return () => {
      watch?.disconnect()
      stop()
    }
  }, [arena, live, dim])
  return <div ref={ref} className="live-arena" aria-hidden="true" data-testid="live-arena" />
}
