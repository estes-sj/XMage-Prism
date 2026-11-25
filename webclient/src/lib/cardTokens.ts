import { useEffect, useState } from 'react'
import type { Deck } from './deckModel'

type CardTokens = Record<string, string[] | undefined>

let loading: Promise<CardTokens> | null = null

/** Which tokens each card makes (Scryfall's related cards, made by Mage.Server.WebGateway/tools/scryfall-bulk.mjs), loaded on first use. */
export function loadCardTokens(): Promise<CardTokens> {
  loading ??= import('../images/card-tokens.json').then((m) => m.default as CardTokens)
  return loading
}

export function useCardTokens(): CardTokens | null {
  const [map, setMap] = useState<CardTokens | null>(null)
  useEffect(() => {
    let alive = true
    void loadCardTokens().then((m) => alive && setMap(m))
    return () => {
      alive = false
    }
  }, [])
  return map
}

/** The token names the deck's cards make, sorted. */
export const tokenNames = (deck: Deck, map: CardTokens): string[] => [...new Set([...deck.main, ...deck.side].flatMap((e) => map[e.name] ?? []))].sort()
