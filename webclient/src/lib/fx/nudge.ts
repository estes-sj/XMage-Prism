import { create } from 'zustand'

/** A short move the page effects ask of a card on the 3D table: a lunge, a shove back, a hop, a step to face an attacker, a change of size. */
export interface Nudge {
  kind: 'lunge' | 'shove' | 'hop' | 'step' | 'swell' | 'sag' | 'rise' | 'slam'
  /** performance.now() when it starts */
  start: number
  ms: number
  /** how far a step goes sideways, in table units; how hard a lunge or a shove is, 0 to 1 */
  dx?: number
}

export const useNudge = create<{ at: Record<string, Nudge>; nudge: (id: string, kind: Nudge['kind'], delay: number, ms: number, dx?: number) => void }>((set) => ({
  at: {},
  nudge: (id, kind, delay, ms, dx) => set((s) => ({ at: { ...s.at, [id]: { kind, start: performance.now() + delay, ms, dx } } })),
}))

const REST = { x: 0, y: 0, z: 0, scale: 1, shade: 1 }

/**
 * Where a nudge has the card `u` (0 to 1) of the way through: forward towards the table's middle and up, in table units,
 * its size, and how lit it is (a card back from the grave starts grey).
 */
export function nudgeOffset(kind: Nudge['kind'], u: number, dx = 0): typeof REST {
  if (u <= 0 || u >= 1) return kind === 'rise' && u <= 0 ? { ...REST, shade: 0.35 } : REST
  const arc = Math.sin(Math.PI * u)
  switch (kind) {
    case 'lunge': {
      // draws back first, further for a heavy one
      const back = u < 0.24 ? Math.sin((Math.PI * u) / 0.24) * (0.12 + 0.5 * dx) : 0
      return { ...REST, y: 0.5 * arc, z: -1.6 * (u < 0.24 ? 0 : Math.sin((Math.PI * (u - 0.24)) / 0.76) ** 0.8) + back }
    }
    case 'shove':
      // back, then a step forward to hit in return
      return { ...REST, y: 0.1 * arc, z: (0.12 + 0.6 * dx) * Math.sin(2 * Math.PI * u ** 0.7) * (1 - u / 2) }
    case 'hop':
      return { ...REST, y: 0.9 * arc }
    case 'step': {
      // over quickly, a stand, and back
      const there = Math.min(1, u / 0.25, (1 - u) / 0.25)
      return { ...REST, x: dx * there, y: 0.25 * there, z: -0.5 * there }
    }
    case 'swell':
      return { ...REST, y: 0.2 * arc, scale: 1 + 0.25 * arc }
    case 'sag':
      return { ...REST, scale: 1 - 0.14 * arc }
    case 'slam':
      // hangs above its place, then comes down hard
      return { ...REST, y: 2.4 * (1 - u ** 5) }
    case 'rise':
      return { ...REST, shade: 0.35 + 0.65 * u * u }
  }
}
