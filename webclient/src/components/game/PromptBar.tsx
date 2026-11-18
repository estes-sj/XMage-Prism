import { useStore } from '../../state/store'
import { Rich } from '../../lib/richText'
import { stepLabel } from './interaction'

/** The original tints the active feedback box by phase: blue in the main phases, red in combat, green elsewhere. */
function phaseTint(step: string | null | undefined): 'main' | 'combat' | 'other' {
  if (step === 'PRECOMBAT_MAIN' || step === 'POSTCOMBAT_MAIN') return 'main'
  if (step && /COMBAT|DECLARE|BLOCKERS|ATTACKERS/.test(step)) return 'combat'
  return 'other'
}

/**
 * The bar above the hand, like the original's feedback panel: blue when the engine waits for you, green when it waits
 * for someone else. The buttons carry the engine's own labels ("Mulligan" and "Keep", not "Yes" and "No").
 */
export function PromptBar() {
  const game = useStore((s) => s.game)
  const answerBoolean = useStore((s) => s.answerBoolean)
  const answerString = useStore((s) => s.answerString)
  const playerAction = useStore((s) => s.playerAction)
  if (!game) return null
  const state = game.state
  const prompt = game.prompt
  const active = state?.players.find((p) => p.id === state.activePlayerId)
  const me = state?.players.find((p) => p.you)
  // like the original: Undo is offered while the engine holds saved states and nothing is on the stack
  const canUndo = !!me && (me.statesSaved ?? 0) > 0 && (state?.stack.length ?? 0) === 0 && !game.over
  const undo = canUndo ? (
    <button className="undo" data-testid="undo" title="Take back your last action" onClick={() => void playerAction('UNDO', null, true)}>
      Undo
    </button>
  ) : null
  const tint = phaseTint(state?.step)
  const turn = state ? `${active?.you ? 'Your turn' : `${active?.name ?? ''}'s turn`} / ${stepLabel(state.step)}` : ''

  if (!prompt) {
    return (
      <div className="prompt waiting" data-testid="prompt-waiting">
        <div className="prompt-title">{game.over ? 'The game is over' : game.info ? <Rich html={game.info} /> : 'Waiting…'}</div>
        {!game.over && <div className="prompt-sub">{turn}</div>}
      </div>
    )
  }

  const e = prompt.event
  const options = e.options ?? {}
  const left = options['UI.left.btn.text']
  const right = options['UI.right.btn.text']

  return (
    <div className={`prompt active tint-${tint}`} data-prompt={prompt.type} data-testid="prompt">
      <div className="prompt-title">
        <Rich html={e.message || prompt.type} />
      </div>
      <div className="prompt-sub">{turn}</div>
      <div className="prompt-buttons">
        {prompt.type === 'GAME_SELECT' && (
          <>
            <button className="primary" data-testid="done" onClick={() => void answerBoolean(true)}>
              Done
            </button>
            {e.specialButton && <button onClick={() => void answerString('special')}>{e.specialButton}</button>}
          </>
        )}

        {prompt.type === 'GAME_ASK' && (
          <>
            <button className="primary" data-testid="ask-left" onClick={() => void answerBoolean(true)}>
              {left ?? 'Yes'}
            </button>
            <button data-testid="ask-right" onClick={() => void answerBoolean(false)}>
              {right ?? 'No'}
            </button>
          </>
        )}

        {prompt.type === 'GAME_TARGET' && !(e.cards && e.cards.length > 0) && (
          <>
            {e.flag === false && (
              <button className="primary" data-testid="done" onClick={() => void answerBoolean(true)}>
                {right ?? 'Done'}
              </button>
            )}
            {e.flag === false && <button onClick={() => void answerBoolean(false)}>Cancel</button>}
            {e.flag !== false && <span className="prompt-hint">Click a highlighted card or player</span>}
          </>
        )}

        {prompt.type === 'GAME_PLAY_MANA' && (
          <>
            <span className="prompt-hint">Click your untapped lands, or a colour in your mana pool</span>
            <button onClick={() => void answerBoolean(false)}>Cancel</button>
          </>
        )}
        {undo}
      </div>
    </div>
  )
}
