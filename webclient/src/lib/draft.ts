import { signal } from './sounds'
import { create } from 'zustand'
import type { Card, DeckEntry } from '../protocol/dto'

/** A booster draft as this person sees it: the pack in hand, what they took, and at the end the pool to build from. */
export interface DraftState {
  id: string
  set: string
  setName: string
  people: string[]
  owner: boolean
  started: boolean
  pack?: number
  pick?: number
  over?: boolean
  /** ms left to pick, 0 with no clock */
  left?: number
  cards?: Card[]
  picks?: Card[]
  waiting?: string[]
  pool?: DeckEntry[]
  suggested?: DeckEntry[]
  /** decks of three of the computers, .dck text */
  rivals?: string[]
}

/** the draft you are in, sent by the server with every change, and when its clock runs out on this machine */
export const useDraft = create<{ mine: DraftState | null; endsAt: number }>(() => ({ mine: null, endsAt: 0 }))

export const setDraft = (mine: DraftState | undefined) => {
  const was = useDraft.getState().mine
  // a new pack is in front of you, not the same one sent again
  if (mine?.cards?.length && mine.cards[0].id !== was?.cards?.[0]?.id) signal('nextPack')
  useDraft.setState({ mine: mine ?? null, endsAt: mine?.left ? Date.now() + mine.left : 0 })
}
