import type { Card, CardGroup } from '../protocol/dto'

// the engine's name for a hand played revealed (Zur's Weirding, Telepathy): PlayWithHandRevealedEffect
const REVEALED_HAND = /^Cards in (.+)'s hand$/

/** a revealed group that is someone's whole hand, which the player panel and the 3D table show instead of a window */
export const isRevealedHand = (g: CardGroup) => REVEALED_HAND.test(g.name)

/**
 * The cards in another player's hand when the game lets you see them: shared with you, or played revealed. The engine
 * clears revealed cards after each update, so pass the groups the store kept (`shown.revealed`).
 */
export function knownHand(groups: { revealed?: CardGroup[]; otherHands?: CardGroup[] }, player: { name: string; handCount: number }): Card[] | null {
  const shared = (groups.otherHands ?? []).find((h) => h.name === player.name)?.cards
  if (shared) return shared
  const revealed = (groups.revealed ?? []).find((g) => g.name === `Cards in ${player.name}'s hand`)?.cards
  // shortcut: a kept group of the right size is trusted, a same-size swap after the effect ends shows stale cards until the count changes
  return revealed && revealed.length === player.handCount ? revealed : null
}
