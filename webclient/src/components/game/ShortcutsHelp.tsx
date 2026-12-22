import { useUi } from '../../lib/useUi'
import { Modal } from './Modal'

/** the keys by what they are for */
const GROUPS: [string, [string, string][]][] = [
  ['Answer', [['Enter · Space', 'Done / pass priority'], ['Esc', 'Cancel, or close a window or menu'], ['U', 'Undo your last action'], ['Z (hold)', 'Enlarge the card under the pointer, also in the deck editor']]],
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

/** The keys in their groups: in the help window, and on the Keyboard page of the lobby's settings. */
export function KeyGroups() {
  return (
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
                          <kbd>{k}</kbd>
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
