import { useSettings } from '../../lib/useSettings'
import { TOUCH } from '../../lib/touch'

/** Whether a room shifts with the mouse; a touch screen has none to follow. */
export function RoomFollows() {
  const { roomFollows, highDetail } = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  if (TOUCH) return null
  return (
    <label className="check-row">
      <input type="checkbox" checked={roomFollows} disabled={!highDetail} onChange={() => setUi({ roomFollows: !roomFollows })} data-testid="room-follows" />
      <span>
        The room follows the mouse (2D)
        <small>Flat board only: the room shifts a little as you move. Off keeps it still; its fire and light go on.{!highDetail && ' Needs High detail.'}</small>
      </span>
    </label>
  )
}
