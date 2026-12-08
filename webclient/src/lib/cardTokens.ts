import { useEffect, useState } from 'react'
import type { Deck } from './deckModel'

type CardTokens = Record<string, string[] | undefined>

let loading: Promise<CardTokens> | null = null

/** Which tokens each card makes (Scryfall's related cards, made by Mage.Server.WebGateway/tools/scryfall-bulk.mjs), loaded on first use. */
export function loadCardTokens(): Promise<CardTokens> {
  // a failed download is not kept: the next use tries again
  loading ??= import('../images/card-tokens.json').then(
    (m) => m.default as CardTokens,
    (e: unknown) => {
      loading = null
      throw e
    },
  )
  return loading
}

/** The token list, whether its download failed, and a way to try again. */
export function useCardTokens(): { map: CardTokens | null; failed: boolean; retry: () => void } {
  const [map, setMap] = useState<CardTokens | null>(null)
  const [failed, setFailed] = useState(false)
  const [tries, setTries] = useState(0)
  useEffect(() => {
    let alive = true
    loadCardTokens().then(
      (m) => alive && setMap(m),
      () => alive && setFailed(true),
    )
    return () => {
      alive = false
    }
  }, [tries])
  return { map, failed, retry: () => (setFailed(false), setTries((n) => n + 1)) }
}

/** The token names the deck's cards make, sorted. */
export const tokenNames = (deck: Deck, map: CardTokens): string[] => [...new Set([...deck.main, ...deck.side].flatMap((e) => map[e.name] ?? []))].sort()

/** A card of the deck that makes a token, and what its text says the token is ("3/3 green Elephant creature token"). */
export interface TokenMaker {
  card: string
  pt: string | null
  text: string
}

/** One tile of the tokens panel: a token name, split by power and toughness when the deck makes more than one size. */
export interface TokenVariant {
  name: string
  /** the P/T a choice is saved for; null when the deck makes this token in one size only (or the text does not say) */
  pt: string | null
  makers: TokenMaker[]
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** What one card's rules text says about a token it makes: "3/3 green Elephant creature token with trample". */
export function tokenMakers(card: string, rules: string[], name: string): TokenMaker[] {
  const re = new RegExp(`(\\d+|X)/(\\d+|X) ([^.;]*?)\\b${escape(name)}\\b([^.;]*?) tokens?( with [^.;]*)?`, 'gi')
  const out: TokenMaker[] = []
  for (const line of rules) {
    for (const m of line.replace(/<[^>]+>/g, '').matchAll(re)) {
      const pt = `${m[1]}/${m[2]}`
      if (!out.some((o) => o.pt === pt)) out.push({ card, pt, text: m[0].replace(/ tokens?/i, ' token') })
    }
  }
  return out.length ? out : [{ card, pt: null, text: '' }]
}

/** The tiles of the tokens panel: each token name the deck makes, one per size when it makes several. */
export function tokenVariants(deck: Deck, map: CardTokens): TokenVariant[] {
  const byName = new Map<string, TokenMaker[]>()
  for (const e of [...deck.main, ...deck.side]) {
    for (const name of map[e.name] ?? []) {
      const list = byName.get(name) ?? []
      if (!list.some((m) => m.card === e.name)) list.push(...tokenMakers(e.name, e.card?.rules ?? [], name))
      byName.set(name, list)
    }
  }
  return [...byName.keys()].sort().flatMap((name): TokenVariant[] => {
    const makers = byName.get(name)!
    const pts = [...new Set(makers.map((m) => m.pt).filter((p): p is string => !!p))]
    if (pts.length < 2) return [{ name, pt: null, makers }]
    // a card whose text names no size goes with every size
    return pts.map((pt) => ({ name, pt, makers: makers.filter((m) => m.pt === pt || m.pt === null) }))
  })
}
