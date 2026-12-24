import { useMemo } from 'react'
import type { Card } from '../protocol/messages'
import { useStore } from '../state/store'
import { useHover } from './hover'

/** Every card the game shows right now, by id, so a hovered id can be turned back into a card. */
export function useCardIndex(): Map<string, Card> {
  const state = useStore((s) => s.game?.state ?? null)
  const prompt = useStore((s) => s.game?.prompt ?? null)
  // the windows of revealed and looked-at cards stay open after the update that showed them
  const shown = useStore((s) => s.game?.shown)
  const listed = useHover((s) => s.listed)
  return useMemo(() => {
    const index = new Map<string, Card>()
    const add = (cards: Card[] | undefined | null) => cards?.forEach((c) => index.set(c.id, c))
    // first, so that a card the state still shows is read from there
    add(listed)
    for (const g of [...(shown?.revealed ?? []), ...(shown?.lookedAt ?? [])]) add(g.cards)
    if (state) {
      add(state.hand)
      add(state.stack)
      for (const p of state.players) {
        add(p.battlefield)
        add(p.graveyard)
        add(p.exile)
        add(p.command)
        add(p.sideboard)
      }
      for (const g of [...state.revealed, ...state.lookedAt, ...state.exileZones, ...(state.companions ?? []), ...(state.otherHands ?? [])]) add(g.cards)
    }
    add(prompt?.event.cards)
    add(prompt?.event.cards2)
    return index
  }, [state, prompt, shown, listed])
}
