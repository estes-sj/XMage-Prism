import { create } from 'zustand'
import type { Card } from '../protocol/messages'

/** The card under the pointer, shown by the inspector and enlarged while the zoom key is held. */
interface HoverStore {
  cardId: string | null
  /** the last card hovered, so the inspector does not go blank between cards */
  lastId: string | null
  zoom: boolean
  /** where a pile is spread out on screen: the preview stays clear of all of it */
  fan: DOMRect | null
  /** where the card already stands large on screen, so the preview has only its text */
  shown: DOMRect | null
  /** the cards of an open deck list, which the game state does not carry */
  listed: Card[] | null
  setHover: (id: string | null) => void
  setZoom: (zoom: boolean) => void
}

export const useHover = create<HoverStore>((set) => ({
  cardId: null,
  lastId: null,
  zoom: false,
  fan: null,
  shown: null,
  listed: null,
  setHover: (id) => set((s) => ({ cardId: id, lastId: id ?? s.lastId })),
  setZoom: (zoom) => set({ zoom }),
}))
