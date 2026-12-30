import { useSettings } from '../../lib/useSettings'

/** Whether animals and other small things live in the rooms. */
export function RoomLife() {
  const { roomLife, highDetail, animations } = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  const can = highDetail && animations
  return (
    <label className="check-row">
      <input type="checkbox" checked={roomLife} disabled={!can} onChange={() => setUi({ roomLife: !roomLife })} data-testid="room-life" />
      <span>
        Animals in the rooms (2D and 3D)
        <small>A cat by the fire, a fox at the shrine: most rooms have a small companion at the side that answers a click.{!can && ' Needs High detail and animations.'}</small>
      </span>
    </label>
  )
}
