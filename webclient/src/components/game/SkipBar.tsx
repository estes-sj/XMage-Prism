import { useStore } from '../../state/store'

/** The original's skip buttons, with its key bindings, and the same keys on letters. */
export const SKIPS: { key: string; letter: string; label: string; action: string; title: string }[] = [
  { key: 'F4', letter: 'N', label: 'To next turn', action: 'PASS_PRIORITY_UNTIL_NEXT_TURN', title: 'Pass priority until your opponent’s next turn begins' },
  { key: 'F5', letter: 'E', label: 'To end step', action: 'PASS_PRIORITY_UNTIL_TURN_END_STEP', title: 'Pass priority until the end step' },
  { key: 'F7', letter: 'M', label: 'To main step', action: 'PASS_PRIORITY_UNTIL_NEXT_MAIN_PHASE', title: 'Pass priority until the next main phase' },
  { key: 'F9', letter: 'T', label: 'To your turn', action: 'PASS_PRIORITY_UNTIL_MY_NEXT_TURN', title: 'Pass priority until your next turn' },
  { key: 'F10', letter: 'S', label: 'Skip stack', action: 'PASS_PRIORITY_UNTIL_STACK_RESOLVED', title: 'Pass priority until the stack is resolved' },
  { key: 'F11', letter: 'P', label: 'To prior end', action: 'PASS_PRIORITY_UNTIL_END_STEP_BEFORE_MY_NEXT_TURN', title: 'Pass priority until the end step before your next turn' },
  { key: 'F3', letter: 'X', label: 'Cancel skip', action: 'PASS_PRIORITY_CANCEL_ALL_ACTIONS', title: 'Stop skipping' },
]

export function SkipBar() {
  const action = useStore((s) => s.playerAction)
  const over = useStore((s) => s.game?.over ?? false)
  const passed = useStore((s) => s.game?.state?.players.find((p) => p.you)?.passed)
  return (
    <div className="skip-bar" aria-label="skip" data-testid="skip-bar">
      {SKIPS.map((s) => (
        <button key={s.action} className={`skip-btn ${passed === s.action ? 'on' : ''}`} aria-pressed={passed === s.action} disabled={over} title={`${s.title}\n${s.key} or ${s.letter}`} onClick={() => void action(s.action)}>
          <span className="skip-label">{s.label}</span>
          <span className="skip-key">
            {s.key}
          </span>
        </button>
      ))}
      <button
        className="skip-btn concede"
        disabled={over}
        title="Concede the game"
        data-testid="concede"
        onClick={() => {
          if (confirm('Concede this game?')) void action('CONCEDE')
        }}
      >
        <span className="skip-label">Concede</span>
      </button>
    </div>
  )
}
