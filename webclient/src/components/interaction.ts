import type { Card, Player, Prompt } from '../protocol/messages'
import type { Highlight } from './Card'

export interface Interaction {
  highlight: Highlight
  /** the answer to send when the card is clicked */
  uuid: string
}

/**
 * What clicking a card means right now, given the engine's pending prompt.
 * `step` is the current game step, because attacking and blocking are answered
 * through the same "select" prompt as casting a spell.
 */
export function cardInteraction(prompt: Prompt | null, card: Card, mine: boolean, step: string | null = null): Interaction | null {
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
