import { useMemo } from 'react'
import type { Card } from '../protocol/messages'
import { useStore } from '../state/store'

/** Every card the game shows right now, by id, so a hovered id can be turned back into a card. */
export function useCardIndex(): Map<string, Card> {
  const state = useStore((s) => s.game?.state ?? null)
  const prompt = useStore((s) => s.game?.prompt ?? null)
  return useMemo(() => {
    const index = new Map<string, Card>()
    const add = (cards: Card[] | undefined | null) => cards?.forEach((c) => index.set(c.id, c))
    if (state) {
      add(state.hand)
      add(state.stack)
      for (const p of state.players) {
        add(p.battlefield)
        add(p.graveyard)
        add(p.exile)
        add(p.command)
      }
      for (const g of [...state.revealed, ...state.lookedAt, ...state.exileZones, ...(state.otherHands ?? [])]) add(g.cards)
    }
    add(prompt?.event.cards)
    add(prompt?.event.cards2)
    return index
  }, [state, prompt])
}
