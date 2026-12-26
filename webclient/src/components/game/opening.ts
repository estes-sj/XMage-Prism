import { create } from 'zustand'

/** The start of a game in a 3D room: the circle waits until the room stands, and the room holds still while the circle plays. */
export const useOpening = create<{ room: string | null; circle: boolean }>(() => ({ room: null, circle: false }))

/** Says that this room stands, once the page has kept up for a few frames: what it sends to the graphics card holds the page up. */
export function whenSmooth(room: string, least: number): () => void {
  const from = performance.now()
  let last = from
  let good = 0
  let frame = requestAnimationFrame(function look(now) {
    good = now - last < 50 ? good + 1 : 0
    last = now
    if (good >= 8 && now - from >= least) return useOpening.setState({ room })
    frame = requestAnimationFrame(look)
  })
  return () => cancelAnimationFrame(frame)
}
