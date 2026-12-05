import { useEffect } from 'react'
import type { Game, Prompt } from '../../protocol/messages'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'

export const ATTACK_DRAG = 'application/x-xmage-attacker'

/** The engine asks which player or planeswalker the attacker just picked should attack. */
export function isDefenderPrompt(game: Game | null | undefined, prompt: Prompt | null | undefined): boolean {
  if (!game || game.step !== 'DECLARE_ATTACKERS' || game.activePlayerId !== game.myPlayerId || prompt?.type !== 'GAME_TARGET') return false
  const targets = prompt.event.targets ?? []
  const defender = (id: string) => game.players.some((p) => p.id === id || p.battlefield.some((c) => c.id === id && c.types.some((t) => t === 'Planeswalker' || t === 'Battle')))
  return targets.length > 0 && targets.every(defender)
}

/** An attacker dropped on a player: when the engine then asks whom it attacks, the drop is the answer. */
export function useDroppedAttacker() {
  const prompt = useStore((s) => s.game?.prompt ?? null)
  useEffect(() => {
    const pick = useUi.getState().attackPick
    const game = useStore.getState().game?.state
    if (!pick || !prompt) return
    if (isDefenderPrompt(game, prompt)) {
      if (!pick.defender) return
      useUi.setState({ attackPick: null })
      if (prompt.event.targets?.includes(pick.defender)) void useStore.getState().answerUuid(pick.defender)
    } else useUi.setState({ attackPick: null })
  }, [prompt])
}
