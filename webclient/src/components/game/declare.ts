import { useEffect } from 'react'
import type { Game, Prompt } from '../../protocol/messages'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { combatSets, optionIds } from './interaction'

export const ATTACK_DRAG = 'application/x-xmage-attacker'

/** The engine asks which player or planeswalker the attacker just picked should attack. */
export function isDefenderPrompt(game: Game | null | undefined, prompt: Prompt | null | undefined): boolean {
  if (!game || game.step !== 'DECLARE_ATTACKERS' || game.activePlayerId !== game.myPlayerId || prompt?.type !== 'GAME_TARGET') return false
  const targets = prompt.event.targets ?? []
  const defender = (id: string) => game.players.some((p) => p.id === id || p.battlefield.some((c) => c.id === id && c.types.some((t) => t === 'Planeswalker' || t === 'Battle')))
  return targets.length > 0 && targets.every(defender)
}

type AttackQueue = { ids: string[]; defender: string | null }

/** The next answer for a shift-clicked pile at this prompt, and what is left of the queue. */
export function stepAttackQueue(queue: AttackQueue, game: Game, prompt: Prompt): { answer: string | null; queue: AttackQueue | null } {
  if (isDefenderPrompt(game, prompt)) return { answer: queue.defender && prompt.event.targets?.includes(queue.defender) ? queue.defender : null, queue }
  if (prompt.type !== 'GAME_SELECT' || game.step !== 'DECLARE_ATTACKERS') return { answer: null, queue: null }
  // each one is tried once: one the engine turns down drops out of the queue
  const open = optionIds(prompt, 'possibleAttackers')
  const mine = game.players.find((p) => p.id === game.myPlayerId)?.battlefield ?? []
  const attacking = combatSets(game).attackers
  const [next, ...rest] = queue.ids.filter((id) => !attacking.has(id) && (open.includes(id) || mine.some((c) => c.id === id && c.canAttack)))
  return { answer: next ?? null, queue: next && rest.length ? { ...queue, ids: rest } : null }
}

/** An attacker dropped on a player: when the engine then asks whom it attacks, the drop is the answer. */
export function useDroppedAttacker() {
  const prompt = useStore((s) => s.game?.prompt ?? null)
  const declaring = useStore((s) => s.game?.state?.step === 'DECLARE_ATTACKERS')
  useEffect(() => useUi.setState({ attackGroup: [] }), [declaring])
  useEffect(() => {
    const pick = useUi.getState().attackPick
    const game = useStore.getState().game?.state
    const queue = useUi.getState().attackQueue
    if (queue && prompt && game) {
      const step = stepAttackQueue(queue, game, prompt)
      useUi.setState({ attackQueue: step.queue })
      if (step.answer) void useStore.getState().answerUuid(step.answer)
      return
    }
    if (!pick || !prompt) return
    if (isDefenderPrompt(game, prompt)) {
      if (!pick.defender) return
      useUi.setState({ attackPick: null })
      if (prompt.event.targets?.includes(pick.defender)) void useStore.getState().answerUuid(pick.defender)
    } else useUi.setState({ attackPick: null })
  }, [prompt])
}
