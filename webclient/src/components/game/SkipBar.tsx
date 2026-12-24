import { keyFor } from '../../lib/keys'
import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { skipAction } from './useChain'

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

/** Passing to the next turn is the button, the other ways to pass wait under More stops. Every key works either way. */
export function SkipBar() {
  const over = useStore((s) => s.game?.over ?? false)
  const server = useStore((s) => s.game?.state?.players.find((p) => p.you)?.passed)
  // Skip stack runs in the client (useChain), so it is lit from there
  const resolving = useUi((s) => s.resolveUntil !== null)
  const passed = resolving ? 'PASS_PRIORITY_UNTIL_STACK_RESOLVED' : server
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('mousedown', close)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('mousedown', close)
      window.removeEventListener('keydown', close)
    }
  }, [open])
  // Skip stack while it runs is clicked again to stop it; the server's stops stay lit at a question mid-skip, where a
  // click must carry on, so those are left alone
  const stops = (s: (typeof SKIPS)[number]) => resolving && s.action === 'PASS_PRIORITY_UNTIL_STACK_RESOLVED'
  const [next, ...others] = SKIPS
  const button = (s: (typeof SKIPS)[number]) => (
    <button
      key={s.action}
      className={`skip-btn ${passed === s.action ? 'on' : ''}`}
      aria-pressed={passed === s.action}
      disabled={over}
      title={stops(s) ? 'Stop skipping the stack' : `${s.title}\n${s.key} or ${keyFor(s.letter.toLowerCase()).toUpperCase()}`}
      onClick={() => {
        setOpen(false)
        void skipAction(stops(s) ? 'PASS_PRIORITY_CANCEL_ALL_ACTIONS' : s.action)
      }}
    >
      <span className="skip-label">
        {passed === s.action && <span className="skip-arrows" aria-hidden="true">›››</span>}
        {s.label}
      </span>
      <span className="skip-key">{s.key}</span>
    </button>
  )
  return (
    <div className="skip-bar" aria-label="skip" data-testid="skip-bar">
      {button(next)}
      <div className="skip-more" ref={ref}>
        <button className={`skip-btn ${others.some((s) => s.action === passed) ? 'on' : ''}`} aria-expanded={open} onClick={() => setOpen(!open)} data-testid="more-stops">
          <span className="skip-label">More stops</span>
          <span className="caret">▾</span>
        </button>
        {open && <div className="skip-menu">{others.map(button)}</div>}
      </div>
    </div>
  )
}
