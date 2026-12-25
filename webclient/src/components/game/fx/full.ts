import { running, type Beat } from './runner'
import type { Spot } from './where'

/** The effects the high-detail 3D table shows in full, over a live picture of itself (table3d/full/layer.tsx). */
export type FullId = 'fire' | 'judge' | 'void' | 'bolt' | 'counter' | 'exile' | 'dragon' | 'angel' | 'ultimate' | 'storm' | 'steal' | 'dawn'

export interface FullPlan {
  id: FullId
  /** the cards it works on, the subject first: where each was seen last */
  cards: { id?: string; spot: Spot }[]
  img?: HTMLImageElement | null
  /** whose hand takes a card */
  from?: Spot | null
  /** the subject dies of it */
  dies?: boolean
  night?: boolean
  /** copies of a storm */
  copies?: number
  words?: string
}

/** Hands an effect to the 3D table where it can show it in full; the beat then only keeps its name, sound and time. */
export function full(beat: Beat, plan: FullPlan, k: number): Beat {
  return running.full?.(plan, k) ? { ...beat, full: true, draw: () => {} } : beat
}
