import type { Card, Game, Player, Prompt } from '../../protocol/messages'
import type { Highlight } from '../CardTile'

export interface Interaction {
  highlight: Highlight
  /** the answer to send when the card is clicked */
  uuid: string
}

/**
 * What clicking a card means right now, given the engine's pending prompt. Attacking and blocking are answered through
 * the same "select" prompt as casting a spell, and the engine names the creatures that may do it.
 */
export function cardInteraction(prompt: Prompt | null, card: Card, mine: boolean, step: string | null): Interaction | null {
  if (!prompt) return null
  switch (prompt.type) {
    case 'GAME_SELECT': {
      if (card.playable) return { highlight: 'playable', uuid: card.id }
      // the prompt's own list as well: a board update while it waits (after Undo) carries no attack or block marks
      // the list may name another player's creatures: those of a player I control (Mindslaver, Secret of Bloodbending)
      if (step === 'DECLARE_ATTACKERS' && ((mine && card.canAttack) || optionIds(prompt, 'possibleAttackers').includes(card.id))) return { highlight: 'playable', uuid: card.id }
      // a declared attacker is tapped, so the engine no longer lists it, but a click takes it back out of the attack
      // (Undo only goes back one attacker)
      if (mine && step === 'DECLARE_ATTACKERS' && prompt.event.game && combatSets(prompt.event.game).attackers.has(card.id)) return { highlight: 'select', uuid: card.id }
      if (step === 'DECLARE_BLOCKERS' && ((mine && card.canBlock) || optionIds(prompt, 'possibleBlockers').includes(card.id))) {
        return { highlight: canBlockAny(card, prompt.event.game) ? 'playable' : 'weak', uuid: card.id }
      }
      return null
    }
    case 'GAME_TARGET':
      // a card already picked in this prompt is shown as picked, clicking it again takes it back
      if (chosenTargets(prompt).includes(card.id)) return { highlight: 'select', uuid: card.id }
      return prompt.event.targets?.includes(card.id) ? { highlight: 'target', uuid: card.id } : null
    case 'GAME_PLAY_MANA':
      // the engine marks what can pay as playable; the rest stays clickable (convoke and the like) but is not lit
      return mine && card.permanent && !card.permanent.tapped ? { highlight: card.playable === false ? 'weak' : 'pay', uuid: card.id } : null
    default:
      return null
  }
}

/** Ids from one of the engine's prompt options, which the gateway passes as text, "[id, id]". */
export const optionIds = (prompt: Pick<Prompt, 'event'>, key: string): string[] => prompt.event.options?.[key]?.match(/[0-9a-f]{8}-[0-9a-f-]{27}/g) ?? []

/** The targets already picked in a multi-target prompt. */
export const chosenTargets = (prompt: Pick<Prompt, 'event'>) => optionIds(prompt, 'chosenTargets')

/** What the one button that ends an optional choice says. The engine sends "Done" along once enough is picked, which may be nothing. */
export const stopLabel = (prompt: Pick<Prompt, 'event'>) => {
  const enough = prompt.event.options?.['UI.right.btn.text']
  return !enough ? 'Cancel' : enough === 'Done' && chosenTargets(prompt).length === 0 ? 'Choose none' : enough
}

/** The cards of a card list that may be picked (a library search for basic lands), when the engine names them. */
export const possibleTargets = (prompt: Pick<Prompt, 'event'>) => optionIds(prompt, 'possibleTargets')

const plain = (rule: string) => rule.replace(/<[^>]*>/g, '').trim()
const has = (card: Card, keyword: RegExp) => card.rules.some((r) => keyword.test(plain(r)))

/**
 * Whether the card could block at least one attacker, read from the keywords on the cards. The engine marks every untapped
 * creature as a possible blocker and only refuses the pairing after the click. This knows flying, reach, "can't block" and
 * "can't be blocked"; anything else is assumed to be blockable, so a card is never hidden by a rule that is not understood.
 */
export function canBlockAny(blocker: Card, game: Game | undefined): boolean {
  if (!game) return true
  if (has(blocker, new RegExp(`^(?:\\{this\\}|${blocker.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}) can't block\\.?$`, 'i'))) return false
  const { attackers } = combatSets(game)
  const attacking = game.players.flatMap((p) => p.battlefield).filter((c) => attackers.has(c.id))
  if (attacking.length === 0) return true
  const reaches = has(blocker, /^(flying|reach)\b/i)
  return attacking.some((a) => !has(a, /^can't be blocked\.?$/i) && (reaches || !has(a, /^flying\b/i)))
}

export function playerIsTargetable(prompt: Prompt | null, player: Player): boolean {
  return prompt?.type === 'GAME_TARGET' && (prompt.event.targets?.includes(player.id) ?? false)
}

/** The ids of creatures that are attacking or blocking, from the combat groups. */
export function combatSets(game: Game): { attackers: Set<string>; blockers: Set<string> } {
  const attackers = new Set<string>()
  const blockers = new Set<string>()
  for (const g of game.combat) {
    g.attackers.forEach((id) => attackers.add(id))
    g.blockers.forEach((id) => blockers.add(id))
  }
  return { attackers, blockers }
}

const STEP_LABEL: Record<string, string> = {
  UNTAP: 'Untap',
  UPKEEP: 'Upkeep',
  DRAW: 'Draw',
  PRECOMBAT_MAIN: 'Precombat Main',
  BEGIN_COMBAT: 'Beginning of Combat',
  DECLARE_ATTACKERS: 'Declare Attackers',
  DECLARE_BLOCKERS: 'Declare Blockers',
  FIRST_COMBAT_DAMAGE: 'First Strike Damage',
  COMBAT_DAMAGE: 'Combat Damage',
  END_COMBAT: 'End of Combat',
  POSTCOMBAT_MAIN: 'Postcombat Main',
  END_TURN: 'End Step',
  CLEANUP: 'Cleanup',
}

export function stepLabel(step: string | null): string {
  return step ? (STEP_LABEL[step] ?? step) : ''
}

const TYPE_WORDS = ['Land', 'Creature', 'Artifact', 'Enchantment', 'Instant', 'Sorcery', 'Planeswalker', 'Battle']

/**
 * A card list with the cards that may be picked first: the ones the engine names, or else the ones of a type the question
 * names ("Search your library for a basic land card"). Otherwise the order stays as it was.
 */
export function wantedFirst<T extends { card: Card }>(list: T[], selectable: Set<string> | null, message: string): T[] {
  const named = TYPE_WORDS.filter((t) => new RegExp(`\\b${t}`, 'i').test(message.replace(/<[^>]*>/g, '')))
  const wanted = (c: Card) => (selectable ? selectable.has(c.id) : named.length > 0 && c.types.some((t) => named.includes(t)))
  if (!selectable && !named.length) return list
  return [...list.filter((g) => wanted(g.card)), ...list.filter((g) => !wanted(g.card))]
}
