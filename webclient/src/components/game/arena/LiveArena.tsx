import { useEffect, useRef } from 'react'
import { useTableArena } from '../../../lib/tableArena'
import { arenaUrl, isRoom } from '../../../lib/looks'
import { useOpening, whenSmooth } from '../opening'
import { motionOn } from '../../../lib/fx/useFx'
import { useSettings } from '../../../lib/useSettings'
import { useStore } from '../../../state/store'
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
  let room: Awaited<ReturnType<typeof makeRoom>> = null
  let frame = 0
  let gone = false
  let last = 0
  let slow = 0
  let low = 1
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
    // each player who is out takes some of the candlelight along
    const players = useStore.getState().game?.state?.players ?? []
    const goal = 1 - 0.55 * (players.filter((p) => p.left).length / Math.max(1, players.length - 1))
    low += (Math.max(0.45, goal) - low) * Math.min(1, took / 1500)
    room!.draw(now / 1000, dim, low)
    drawn?.()
  }
  void roomFiles(arena).then(async ([a, b, marks, arm, deep]) => {
    if (gone) return
    room = await makeRoom(canvas, a, b, marks, arm, deep)
    if (!room) return
    if (gone) return room.free()
    canvas.addEventListener('webglcontextlost', stop)
    ready(canvas, room.size)
    frame = requestAnimationFrame(draw)
  }).catch(() => {})
  return stop
}

let kept: { arena: string; files: Promise<[HTMLImageElement, HTMLImageElement, Mark[], HTMLImageElement | undefined, HTMLImageElement | undefined]> } | null = null

/** The pictures and marks of a room, asked for once: the loading screen asks before the board is there. */
export function roomFiles(arena: string) {
  if (kept?.arena === arena) return kept.files
  const file = arenaUrl(arena).replace('.webp', '')
  const files = Promise.all([picture(`${file}-a.webp`), picture(`${file}-b.webp`), fetch(`${file}.json`).then((r) => r.json() as Promise<Mark[]>)]).then(async ([a, b, marks]) =>
    [a, b, marks, marks.some((m) => m.kind === 'swing' || m.kind === 'smith') ? await picture(`${file}-c.webp`) : undefined, marks.some((m) => m.kind === 'crowd' && m.view) ? await picture(`${file}-d.webp`) : undefined] as [HTMLImageElement, HTMLImageElement, Mark[], HTMLImageElement | undefined, HTMLImageElement | undefined])
  kept = { arena, files }
  // asked again next time
  files.catch(() => kept?.files === files && (kept = null))
  return files
}

/** The chosen room in motion behind the whole screen, over its still picture; on a phone only the picture. */
export function LiveArena({ dim, still = false }: { dim: number; still?: boolean }) {
  const arena = useTableArena()
  const live = useLive() && !still
  const follows = useSettings((s) => s.ui.roomFollows) && live
  const ref = useRef<HTMLDivElement>(null)
  // a picture alone stands at once
  useEffect(() => void (still && useOpening.setState({ room: arena })), [still, arena])
  useEffect(() => {
    const box = ref.current
    if (!box || !live || !isRoom(arena)) return
    let watch: ResizeObserver | null = null
    let smooth: (() => void) | null = null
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
      smooth = whenSmooth(arena, 0)
    })
    return () => {
      smooth?.()
      watch?.disconnect()
      stop()
    }
  }, [arena, live, dim])
  const life = useSettings((s) => s.ui.roomLife) && live
  useEffect(() => {
    const box = ref.current
    if (!box || !life || !isRoom(arena)) return
    let stop = () => {}
    let gone = false
    void import('./pets').then((m) => !gone && (stop = m.runPets(arena, arenaUrl(arena), box, dim))).catch(() => {})
    return () => {
      gone = true
      stop()
    }
  }, [arena, life, dim])
  useEffect(() => {
    const box = ref.current
    if (!follows || !box) return
    let frame = 0
    const move = (e: PointerEvent) => {
      if (frame || e.pointerType !== 'mouse') return
      frame = requestAnimationFrame(() => {
        frame = 0
        box.style.setProperty('--px', ((e.clientX / innerWidth) * 2 - 1).toFixed(3))
        box.style.setProperty('--py', ((e.clientY / innerHeight) * 2 - 1).toFixed(3))
      })
    }
    addEventListener('pointermove', move, { passive: true })
    return () => {
      removeEventListener('pointermove', move)
      cancelAnimationFrame(frame)
      // back to the middle
      box.style.removeProperty('--px')
      box.style.removeProperty('--py')
    }
  }, [follows])
  return <div ref={ref} className="live-arena" style={{ backgroundImage: `linear-gradient(#0005, #0005), url(${arenaUrl(arena)})` }} aria-hidden="true" data-testid="live-arena" />
}
