import { useEffect } from 'react'
import { arenaTile } from '../../lib/looks'
import { wantsRoom } from '../../lib/tableArena'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'
import { roomName } from '../RoomPick'

/** Another player would like the whole table to go to another room. */
export function RoomAsk() {
  const ask = useStore((s) => (s.game && s.roomAsk?.gameId === s.game.gameId ? s.roomAsk : null))
  const answer = useStore((s) => s.answerRoom)
  // with a flat background you see no room: the others may have the one they like
  const indifferent = useSettings((s) => !wantsRoom(s.ui))
  useEffect(() => {
    if (ask && indifferent) void answer(true)
  }, [ask, indifferent, answer])
  if (!ask || indifferent) return null
  return (
    <div className="room-ask" role="status" data-testid="room-ask">
      <img src={arenaTile(ask.arena)} alt="" />
      <p>
        <b>{ask.name}</b> would like to play in the <b>{roomName(ask.arena)}</b>.
      </p>
      <button className="primary" onClick={() => void answer(true)}>Go there</button>
      <button onClick={() => void answer(false)}>Stay here</button>
    </div>
  )
}
