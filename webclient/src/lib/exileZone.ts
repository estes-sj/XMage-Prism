import type { Card, CardGroup } from '../protocol/messages'

/** A card window's name without the engine's own marks: "Name [abc] [4] (may be played using life) - Exile" */
export const zoneTitle = (name: string) => name.replace(/\s*\[[0-9a-f]{3,}\]( \[\d+\])?/gi, '').replace(/ - Exile$/, '')

/** The engine's one zone for plain exile, "Permanent - Exile": each player's exile pile shows its cards already. */
export const isPlainExile = (zone: CardGroup) => zoneTitle(zone.name) === 'Permanent'

/**
 * The cards exiled with a permanent. The engine names the zone "Name [abc]", "Name [abc] - Exile" (CardUtil.getExileZoneName)
 * or "Name [abc] [4] (may be played using life)" (createObjectRelatedWindowTitle). The number counts the card's moves
 * between zones, so of several the highest is the one of the permanent now in play.
 */
export function exileZoneOf(card: Pick<Card, 'id' | 'name'>, zones: CardGroup[] | undefined): CardGroup | undefined {
  const name = `${card.name} [${card.id.slice(0, 3)}]`
  const moves = (g: CardGroup) => Number(/^ \[(\d+)\]/.exec(g.name.slice(name.length))?.[1] ?? 0)
  return zones?.filter((g) => g.cards.length > 0 && (g.name === name || g.name.startsWith(`${name} `))).sort((a, b) => moves(b) - moves(a))[0]
}
