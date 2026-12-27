import { useEffect, useState } from 'react'
import { arenaTile, isRoom } from '../../../lib/looks'
import { useTableArena } from '../../../lib/tableArena'
import { Loading } from '../../Loading'
import { roomName } from '../../RoomPick'
import { useOpening } from '../opening'
import { useLive } from './LiveArena'

/** at most this long: a room that cannot load leaves its still picture */
const WAIT_MS = 10000
const FADE_MS = 450

/** Covers the table while it moves to another room, until that room stands; the start of a game has its own wait (GameIntro). */
export function RoomVeil() {
  const arena = useTableArena()
  const moves = useLive() && isRoom(arena)
  const stands = useOpening((s) => s.room === arena)
  const [shown, setShown] = useState(arena)
  const [fading, setFading] = useState<string | null>(null)
  const waits = moves && shown !== arena
  useEffect(() => {
    if (shown === arena) return
    // a flat background: the room that stood before has to be built again
    if (!isRoom(arena)) useOpening.setState({ room: null })
    if (!moves) return setShown(arena)
    const lift = () => (setShown(arena), setFading(arena))
    if (stands) return lift()
    const t = setTimeout(lift, WAIT_MS)
    return () => clearTimeout(t)
  }, [arena, shown, moves, stands])
  useEffect(() => {
    if (!fading) return
    const t = setTimeout(() => setFading(null), FADE_MS)
    return () => clearTimeout(t)
  }, [fading])
  if (!waits && fading !== arena) return null
  return (
    <div className={`room-veil ${waits ? '' : 'gone'}`} data-testid="room-veil">
      <span className="room-veil-art" style={{ backgroundImage: `url(${arenaTile(arena)})` }} />
      <Loading label={roomName(arena)} detail="Preparing the room…" />
    </div>
  )
}
