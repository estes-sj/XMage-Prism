import { useEffect } from 'react'
import { isLoopQuestion, repeatable, triggerKey } from '../../lib/chain'
import { useUi } from '../../lib/useUi'
import { useStore } from '../../state/store'

const STACK_RESOLVED = 'PASS_PRIORITY_UNTIL_STACK_RESOLVED'
const CANCEL_ALL = 'PASS_PRIORITY_CANCEL_ALL_ACTIONS'
/** a short pause between answers, so the board can be followed */
const STEP_MS = 150

/**
 * Skip stack (F10) passes priority here until the stack is empty, through triggers it adds itself: the engine's own
 * "until stack resolved" stops at every new object. Cancel skip (F3) also ends that and any repeat target.
 */
export function skipAction(action: string) {
  const store = useStore.getState()
  if (action === STACK_RESOLVED && (store.game?.state?.stack.length ?? 0) > 0) {
    useUi.setState({ resolveUntil: 0 })
    return Promise.resolve()
  }
  if (action === CANCEL_ALL) useUi.getState().stopChain()
  return store.playerAction(action)
}

/**
 * Runs All (pass plain priority prompts until the stack is short enough) and the repeat target (answer the same target
 * prompt with the same target while it stays legal). Anything else, a choice or a different question, waits for the player.
 */
export function useChain() {
  const game = useStore((s) => s.game)
  const resolveUntil = useUi((s) => s.resolveUntil)
  const repeat = useUi((s) => s.repeatTarget)
  const prompt = game?.prompt ?? null
  const size = game?.state?.stack.length ?? 0
  const live = !!game && !game.over && !game.watching && !game.replay

  // the chain is over only when you have priority with nothing left: triggers made by the last item are ordered and
  // targeted while the stack is empty for a moment. Then the next target you pick (a spell you cast) is asked as usual
  const over = !live || (prompt?.type === 'GAME_SELECT' && size === 0)
  useEffect(() => {
    if (over) useUi.setState({ resolveUntil: null, repeatTarget: null, repeatStopped: null, repeatCount: 1 })
  }, [over])

  // the loop question is answered by hand, nothing passes over it
  useEffect(() => {
    if (isLoopQuestion(prompt)) useUi.getState().stopChain()
  }, [prompt])

  useEffect(() => {
    if (resolveUntil === null || !live) return
    // any other prompt (ordering triggers, a target, a choice) waits for the player or the repeat target
    if (prompt?.type !== 'GAME_SELECT' || prompt.event.specialButton) return
    // the prompt's own view of the board, so a late board update can't pass priority once too often
    if ((prompt.event.game?.stack.length ?? size) <= resolveUntil) return useUi.setState({ resolveUntil: null })
    const timer = setTimeout(() => void useStore.getState().answerBoolean(true), STEP_MS)
    return () => clearTimeout(timer)
  }, [resolveUntil, live, size, prompt])

  useEffect(() => {
    // the same question from the same trigger: another trigger asking in the same words is asked of the player
    if (!repeat || !live || !repeatable(prompt, game?.state?.stack) || (prompt.event.message ?? '') !== repeat.message || triggerKey(game?.state?.stack) !== repeat.trigger) return
    if (!prompt.event.targets?.includes(repeat.id)) {
      useUi.setState({ repeatTarget: null, repeatStopped: `${repeat.name} is no longer a legal target, choose again` })
      return
    }
    const timer = setTimeout(() => {
      // answered first: noteTarget sees the repeat still set and leaves it to this
      void useStore.getState().answerUuid(repeat.id)
      const left = repeat.left === 'all' ? 'all' : repeat.left - 1
      useUi.setState({ repeatTarget: left === 0 ? null : { ...repeat, left } })
    }, STEP_MS)
    return () => clearTimeout(timer)
  }, [repeat, live, prompt, game])
}
