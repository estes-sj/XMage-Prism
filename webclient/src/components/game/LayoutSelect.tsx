import { BOARD_LAYOUTS } from '../../lib/boardFocus'
import { useSettings, type BoardLayout } from '../../lib/useSettings'
import { NO_3D_TEXT, why3dUnavailable } from '../../lib/webgl'

/** The flat board's layouts, in the bar at the top of the game. */
export function LayoutSelect() {
  const layout = useSettings((s) => s.ui.boardLayout)
  const setUi = useSettings((s) => s.setUi)
  return (
    <select className="layout-select" value={layout} onChange={(e) => setUi({ boardLayout: e.target.value as BoardLayout })} title="Board layout" aria-label="Board layout" data-testid="layout-select">
      {BOARD_LAYOUTS.map((l) => (
        <option key={l.id} value={l.id}>
          {l.name}
        </option>
      ))}
    </select>
  )
}

/** From the flat board to the 3D table and back; a phone has no such button. */
export function ViewToggle() {
  const no3d = why3dUnavailable()
  const view = useSettings((s) => (s.ui.view === '3d' && !no3d ? '3d' : '2d'))
  const setUi = useSettings((s) => s.setUi)
  if (no3d === 'phone') return null
  return (
    <button
      className="icon-btn view-toggle"
      title={no3d ? NO_3D_TEXT[no3d] : view === '3d' ? 'Show the flat board' : 'Show the 3D table'}
      disabled={!!no3d}
      onClick={() => setUi({ view: view === '3d' ? '2d' : '3d' })}
      data-testid="view-toggle"
    >
      {view === '3d' ? '2D' : '3D'}
    </button>
  )
}
