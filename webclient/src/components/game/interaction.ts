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
      if (mine && step === 'DECLARE_ATTACKERS' && card.canAttack) return { highlight: 'playable', uuid: card.id }
      if (mine && step === 'DECLARE_BLOCKERS' && card.canBlock) return { highlight: 'playable', uuid: card.id }
      return null
    }
    case 'GAME_TARGET':
      return prompt.event.targets?.includes(card.id) ? { highlight: 'target', uuid: card.id } : null
    case 'GAME_PLAY_MANA':
      return mine && card.permanent && !card.permanent.tapped ? { highlight: 'pay', uuid: card.id } : null
    default:
      return null
  }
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
