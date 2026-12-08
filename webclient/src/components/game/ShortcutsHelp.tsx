import { useUi } from '../../lib/useUi'
import { Modal } from './Modal'

const ROWS: [string, string][] = [
  ['Enter · Space', 'Done / pass priority'],
  ['Esc', 'Cancel, or close a window'],
  ['U', 'Undo your last action'],
  ['Z (hold)', 'Enlarge the card under the pointer'],
  ['F4 · N', 'Skip to the next turn'],
  ['F5 · E', 'Skip to the end step'],
  ['F7 · M', 'Skip to the next main phase'],
  ['F9 · T', 'Skip to your turn'],
  ['F10 · S', 'Skip until the stack is resolved'],
  ['F11 · P', 'Skip to the end step before your turn'],
  ['F3 · X', 'Cancel skipping'],
  ['1 to 9', 'Pick which opponent Shift+G, K and C open'],
  ['G · Shift+G', 'Your graveyard · the opponent’s graveyard'],
  ['K · Shift+K', 'Your exile · the opponent’s exile'],
  ['C', 'Your command zone'],
  ['L', 'Switch the log and chat'],
  ['H', '3D table: back to your seat'],
  ['V · B', '3D table: look from above · at your battlefield'],
  ['F', '3D table: look at the next opponent'],
  ['O', '3D table: free orbit on or off'],
  ['Middle drag', '3D table: turn the camera anywhere, H to go back'],
  ['?', 'This list'],
]

export function ShortcutsHelp() {
  const close = () => useUi.getState().setHelpOpen(false)
  return (
    <Modal title="Keyboard" onClose={close} testId="shortcuts">
      <table className="keys">
        <tbody>
          {ROWS.map(([keys, what]) => (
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
      <p className="muted">Your browser may keep some F keys for itself (F11 is fullscreen). The letters always work. Keys are ignored while you type in the chat.</p>
    </Modal>
  )
}
