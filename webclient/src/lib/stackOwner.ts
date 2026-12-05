import type { Card, Game, Player } from '../protocol/messages'

/** Who a stack entry belongs to: as seen when it was cast, else who has its source, else who has priority. */
export function stackOwner(game: Game, card: Card, seen: Record<string, string>): Player | undefined {
  const source = card.source?.id
  return (
    game.players.find((p) => p.id === seen[card.id]) ??
    game.players.find((p) => !!source && [p.battlefield, p.graveyard, p.exile, p.command].some((zone) => zone.some((c) => c.id === source))) ??
    game.players.find((p) => p.name === game.priorityPlayerName)
  )
}

export function stackKind(card: Card): string {
  if (card.ability || card.source) return 'Ability'
  return card.types.length ? `${card.types.join(' ')} spell`.replace(/^Instant spell$/, 'Instant') : 'Spell'
}
