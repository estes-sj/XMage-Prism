import { useEffect, useRef } from 'react'
import { fitCanvas } from '../intro/kit'
import { drawWords } from './paint'
import { clearBeats, power, running } from './runner'

/** The canvas the table effects are drawn on, over the flat board or the 3D table. */
export function BeatCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  const over = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const g = c.getContext('2d')
    if (!g) return
    const top = over.current
    const words = top?.getContext('2d') ?? null
    running.words = words ? [] : null
    let frame = 0
    let size = ''
    let dirty = false
    // frames drawn one after the other, and how long they took: slow ones for half a second lighten the load
    let slow = 0
    let before = 0
    const draw = (now: number) => {
      const took = now - before
      before = now
      // shortcut: 28 ms is a guess at what looks slow, set it from real phones
      if (took < 250) slow = Math.max(0, slow + (took > 28 ? took : -took))
      if (slow > 500) power.light = true
      frame = 0
      const w = innerWidth
      const h = innerHeight
      if (`${w}x${h}${power.light}` !== size) {
        size = `${w}x${h}${power.light}`
        const dpr = fitCanvas(c, w, h, power.light ? 1 : 2)
        g.setTransform(dpr, 0, 0, dpr, 0, 0)
        if (top) fitCanvas(top, w, h, power.light ? 1 : 2)
      }
      g.clearRect(0, 0, w, h)
      const live = running.live
      for (let i = live.length - 1; i >= 0; i--) {
        const l = live[i]
        const t = (now - l.start) / l.scale
        if (t > l.beat.dur) live.splice(i, 1)
      }
      for (const l of live) {
        const t = (now - l.start) / l.scale
        if (t < 0) continue
        g.save()
        try {
          l.beat.draw(g, t, w, h)
        } catch {
          // a beat whose place has gone stops drawing; the game goes on
          l.start = -Infinity
        }
        g.restore()
      }
      if (words && top) {
        words.clearRect(0, 0, top.width, top.height)
        drawWords(words, running.words ?? [])
        running.words = []
      }
      dirty = live.length > 0
      if (dirty) frame = requestAnimationFrame(draw)
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    running.wake = wake
    if (running.live.length) wake()
    return () => {
      running.wake = null
      if (frame) cancelAnimationFrame(frame)
      if (dirty) (g.clearRect(0, 0, c.width, c.height), top && words?.clearRect(0, 0, top.width, top.height))
      running.words = null
      clearBeats()
    }
  }, [])
  return (
    <>
      <canvas ref={ref} className="fx-canvas" aria-hidden="true" />
      <canvas ref={over} className="fx-canvas fx-words" aria-hidden="true" />
    </>
  )
}
