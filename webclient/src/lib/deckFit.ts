import type { DeckPreview } from '../protocol/dto'

/** What Play can offer when the checked deck fails the chosen rules: play the mode it fits, or look at the deck. */
export type DeckFix = { reason: string; action: 'commander' | 'duel' | 'review' }

const total = (rows: { count: number }[]) => rows.reduce((n, r) => n + r.count, 0)

/** A failed check of the current list, with the safest next step. Null when the deck passed or is not checked yet. */
export function deckFix(preview: DeckPreview | null, commanderRules: boolean): DeckFix | null {
  if (!preview || preview.valid) return null
  const why = [...preview.errors, ...preview.validationErrors][0]
  const cards = total(preview.main) + total(preview.sideboard)
  const leader = preview.sideboard.some((e) => e.card?.supertypes.includes('Legendary') && (e.card.types.includes('Creature') || e.card.types.includes('Planeswalker')))
  // a 100-card list led by a legend is a commander deck; a 40+ list with no leader is an ordinary one
  if (!commanderRules && leader && cards >= 95) return { reason: why ?? 'This looks like a commander deck.', action: 'commander' }
  if (commanderRules && !leader && total(preview.main) >= 40) return { reason: why ?? 'This deck has no commander.', action: 'duel' }
  return { reason: why ?? 'The deck does not meet the rules.', action: 'review' }
}
