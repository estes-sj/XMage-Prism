import { useUi } from '../../lib/useUi'
import { useEffect, useState } from 'react'
import { useSettings } from '../../lib/useSettings'
import { keyFor, moveKey } from '../../lib/keys'
import { Modal } from './Modal'

/** the keys by what they are for */
const GROUPS: [string, [string, string][]][] = [
  ['Answer', [['Enter · Space', 'Done / pass priority'], ['Esc', 'Cancel, or close a window or menu'], ['W', 'Tap lands to pay the cost asked for'], ['U · Ctrl+Z', 'Undo your last action'], ['Z (hold)', 'Enlarge the card under the pointer, also in the deck editor']]],
  [
    'Skip ahead',
    [
      ['F4 · N', 'To the next turn'],
      ['F5 · E', 'To the end step'],
      ['F7 · M', 'To the next main phase'],
      ['F9 · T', 'To your turn'],
      ['F10 · S', 'Until the stack is resolved'],
      ['F11 · P', 'To the end step before your turn'],
      ['F3 · X', 'Stop skipping'],
    ],
  ],
  ['Zones and log', [['A (hold)', 'Press a card to show everyone which one you mean'], ['R', 'Mark this moment for the replay'], ['1 to 9', 'Pick which opponent Shift+G, K and C open'], ['G · Shift+G', 'Your graveyard · the opponent’s'], ['K · Shift+K', 'Your exile · the opponent’s'], ['C', 'Your command zone'], ['L', 'Switch the log and chat'], ['?', 'This list']]],
  ['3D table', [['H', 'Back to your seat'], ['V · B', 'Look from above · at your battlefield'], ['F', 'Look at the next opponent'], ['O', 'Free orbit on or off'], ['Middle drag', 'Turn the camera anywhere, H to go back']]],
]

/** One letter of the game: press it, then the key it should sit on. */
function KeyCap({ letter, shift, say }: { letter: string; shift?: boolean; say: (problem: string) => void }) {
  const map = useSettings((s) => s.ui.keys)
  const setUi = useSettings((s) => s.setUi)
  const [asking, setAsking] = useState(false)
  useEffect(() => {
    if (!asking) return
    // caught before the game, the window or a button hears it
    const onKey = (e: KeyboardEvent) => {
      if (/^(Shift|Control|Alt|Meta)$/.test(e.key)) return
      e.preventDefault()
      e.stopImmediatePropagation()
      setAsking(false)
      if (e.key === 'Escape') return
      const next = moveKey(map, letter, e.key)
      if (typeof next === 'string') return say(next)
      say('')
      setUi({ keys: next })
    }
    window.addEventListener('keydown', onKey, { capture: true })
    return () => window.removeEventListener('keydown', onKey, { capture: true })
  }, [asking, letter, map, say, setUi])
  const now = `${shift ? 'Shift+' : ''}${keyFor(letter, map).toUpperCase()}`
  return (
    <button className={`key-cap ${letter in map ? 'moved' : ''}`} aria-pressed={asking} title="Press to choose another key" aria-label={asking ? undefined : `${now}, press to choose another key`} onClick={() => setAsking(!asking)} onBlur={() => setAsking(false)} data-testid={`key-${letter}`}>
      {asking ? 'Press a key…' : now}
    </button>
  )
}

/** The keys in their groups: in the help window, and on the Keyboard page of the lobby's settings. The letters can be moved. */
export function KeyGroups() {
  const moved = useSettings((s) => Object.keys(s.ui.keys).length)
  const setUi = useSettings((s) => s.setUi)
  const [problem, setProblem] = useState('')
  return (
    <>
      <p className="muted small-text key-note">
        Press a letter below to put it on another key.{' '}
        {moved > 0 && (
          <button className="link" onClick={() => (setProblem(''), setUi({ keys: {} }))} data-testid="keys-reset">
            Put every key back
          </button>
        )}
        {problem && <span className="bad" role="status">{problem}</span>}
      </p>
      <div className="key-groups">
        {GROUPS.map(([name, rows]) => (
          <section key={name}>
            <h3>{name}</h3>
            <table className="keys">
              <tbody>
                {rows.map(([keys, what]) => (
                  <tr key={keys}>
                    <td>
                      {keys.split(' · ').map((k, i) => (
                        <span key={k}>
                          {i > 0 && ' or '}
                          {/^(Shift\+)?[A-Z]( \(hold\))?$/.test(k) && name !== '3D table' ? <><KeyCap letter={k.replace('Shift+', '')[0].toLowerCase()} shift={k.startsWith('Shift')} say={setProblem} />{k.endsWith('(hold)') && ' hold'}</> : <kbd>{k}</kbd>}
                        </span>
                      ))}
                    </td>
                    <td>{what}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>
    </>
  )
}

export function ShortcutsHelp() {
  const close = () => useUi.getState().setHelpOpen(false)
  return (
    <Modal title="Keyboard" onClose={close} testId="shortcuts" wide>
      <KeyGroups />
      <p className="muted">Your browser may keep some F keys for itself (F11 is fullscreen). The letters always work. Keys are ignored while you type in the chat.</p>
    </Modal>
  )
}
