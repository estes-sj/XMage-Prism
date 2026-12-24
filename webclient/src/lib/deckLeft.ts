import type { Card, Game } from '../protocol/messages'

export interface Left {
  card: Card
  /** in the deck, and of those not yet seen in another zone */
  all: number
  left: number
}

/**
 * Your deck by name, with how many of each you have not seen leave the library: counted from the zones you can see, so it
 * knows no more than you do. A card put back face down or exiled unseen still counts as in the library.
 */
export function deckLeft(main: Card[], game: Pick<Game, 'players' | 'hand' | 'stack'>): Left[] {
  const me = game.players.find((p) => p.you)
  const rows = new Map<string, Left>()
  for (const card of main) {
    const row = rows.get(card.name)
    if (row) (row.all++, row.left++)
    else rows.set(card.name, { card, all: 1, left: 1 })
  }
  // a card on its other face goes by its printing
  const byPrint = new Map(main.map((c) => [`${c.setCode} ${c.number}`, c.name]))
  const seen = [
    ...game.hand,
    ...(me?.graveyard ?? []),
    ...(me?.exile ?? []),
    // by who owns a permanent, not who holds it
    ...game.players.flatMap((p) => p.battlefield.filter((c) => (c.permanent?.owner ? c.permanent.owner === me?.name : p.you))),
    // shortcut: a spell does not say whose it is, so an opponent's copy of one of your cards counts while it is on the stack
    ...game.stack.filter((c) => !c.ability),
  ]
  for (const c of new Map(seen.map((c) => [c.id, c])).values()) {
    if (c.token || c.faceDown) continue
    const row = rows.get(c.name) ?? rows.get(byPrint.get(`${c.setCode} ${c.number}`) ?? '')
    if (row && row.left > 0) row.left--
  }
  return [...rows.values()]
}

/** The chance that the next draw is a land, in whole percent; null with nothing left. */
export function landChance(rows: Left[]): number | null {
  const all = rows.reduce((n, r) => n + r.left, 0)
  const lands = rows.reduce((n, r) => n + (r.card.types.includes('Land') ? r.left : 0), 0)
  return all ? Math.round((100 * lands) / all) : null
}
