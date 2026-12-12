import { create } from 'zustand'

/** A short move the page effects ask of a card on the 3D table: an attacker's lunge, an attached card's hop. */
export interface Nudge {
  kind: 'lunge' | 'hop'
  /** performance.now() when it starts */
  start: number
  ms: number
}

export const useNudge = create<{ at: Record<string, Nudge>; nudge: (id: string, kind: Nudge['kind'], delay: number, ms: number) => void }>((set) => ({
  at: {},
  nudge: (id, kind, delay, ms) => set((s) => ({ at: { ...s.at, [id]: { kind, start: performance.now() + delay, ms } } })),
}))

/** Where a nudge has the card `u` (0 to 1) of the way through: forward towards the table's middle and up, in table units. */
export function nudgeOffset(kind: Nudge['kind'], u: number): { y: number; z: number } {
  if (u <= 0 || u >= 1) return { y: 0, z: 0 }
  const arc = Math.sin(Math.PI * u)
  return kind === 'lunge' ? { y: 0.5 * arc, z: -1.6 * arc } : { y: 0.9 * arc, z: 0 }
}
