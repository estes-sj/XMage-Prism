import type { Game, Prompt } from '../protocol/messages'
import { useUi } from './useUi'

/** the infinite loop question the engine asks after the same source resolved many times in a row */
export const isLoopQuestion = (prompt: Prompt | null | undefined) => prompt?.type === 'GAME_ASK' && /infinite loop/i.test(prompt.event.message ?? '')

/**
 * A target prompt one target can answer again and again: a single target picked on the board, not a card list, for an
 * ability on top of the stack (the engine puts a trigger there before asking its target), not a spell you are casting.
 */
export function repeatable(prompt: Prompt | null | undefined, stack: Game['stack'] | undefined): prompt is Prompt {
  return !!prompt && prompt.type === 'GAME_TARGET' && !prompt.event.cards?.length && !!stack?.[0]?.source && !/[0-9a-f]{8}-/.test(prompt.event.options?.chosenTargets ?? '')
}

/** the trigger asking: the source and rule of the ability on top of the stack */
export const triggerKey = (stack: Game['stack'] | undefined) => (stack?.[0] ? `${stack[0].source?.name ?? ''}|${stack[0].rules[0] ?? ''}` : '')

/** Called with every target answer: with "Same target for the next N" above 1, the answer is kept to answer the same prompt again. */
export function noteTarget(game: Game | null | undefined, prompt: Prompt | null | undefined, id: string) {
  const ui = useUi.getState()
  if (!game || !repeatable(prompt, game.stack)) return
  const message = prompt.event.message ?? ''
  // the repeat answering for itself
  if (ui.repeatTarget?.id === id && ui.repeatTarget.message === message) return
  const n = ui.repeatCount
  const name = game.players.find((p) => p.id === id)?.name ?? game.players.flatMap((p) => p.battlefield).find((c) => c.id === id)?.name ?? game.stack.find((c) => c.id === id)?.name ?? 'that target'
  useUi.setState({ repeatStopped: null, repeatTarget: n === 'all' || n > 1 ? { message, trigger: triggerKey(game.stack), id, name, left: n === 'all' ? 'all' : n - 1 } : null })
}
