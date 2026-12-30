import { useState } from 'react'
import { ARENA_GROUPS, arenaTile, isRoom } from '../../lib/looks'
import { tableRoom, wantsRoom } from '../../lib/tableArena'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'
import { roomName } from '../RoomPick'
import { RoomFollows } from './RoomFollows'
import { RoomLife } from './RoomLife'

/** Behind the table: the room everyone in a game shares, or a flat background only you see. */
export function ArenaPick() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  const askRoom = useStore((s) => s.askRoom)
  const people = useStore((s) => !!s.game?.state?.players.some((p) => !p.you && p.human && !p.left))
  const watching = useStore((s) => !!s.game?.watching)
  // the room of the game that is on, else null
  const shared = useStore((s) => (s.game && !s.game.over && !s.game.replay && !s.demo ? tableRoom(s.game.gameId, s.game.arena) : null))
  // what came of asking, until the room changes or a later notice tells how it ended
  const [said, setSaid] = useState({ text: '', room: shared, at: 0 })
  const noticed = useStore((s) => s.notice?.at ?? 0)
  const rooms = wantsRoom(ui)
  const group = ARENA_GROUPS[rooms ? 0 : 1]
  const now = rooms ? (shared ?? ui.arena) : ui.arena
  const pick = (id: string) => {
    if (!rooms || !shared) return setUi({ arena: id, showRooms: rooms })
    if (id === shared) return
    void askRoom(id).then((text) => setSaid({ text, room: shared, at: Date.now() }))
  }
  const note = !rooms
    ? `Only you see this.${shared ? ' The others stay in the game’s room.' : ''}`
    : !shared
      ? 'In a game everyone is in the same room: whoever makes the table picks it, or it is random. The one you pick here is for lessons and replays.'
      : watching
        ? `This game is in the ${roomName(shared)}. Its players choose the room.`
        : people
          ? `This game is in the ${roomName(shared)}, the same for everyone. Pick another room to ask the others; it changes once they all agree.`
          : `This game is in the ${roomName(shared)}. Pick another room to go there.`
  return (
    <div className="pick-field">
      <span>Behind the table</span>
      <div className="row wrap" role="group" aria-label="Behind the table">
        <button className={`small ${rooms ? 'on' : ''}`} aria-pressed={rooms} onClick={() => setUi({ showRooms: true, arena: isRoom(ui.arena) ? ui.arena : 'manor' })} data-testid="behind-room">A room</button>
        <button className={`small ${rooms ? '' : 'on'}`} aria-pressed={!rooms} onClick={() => setUi({ showRooms: false, arena: isRoom(ui.arena) ? 'felt' : ui.arena })} data-testid="behind-flat">A flat background</button>
      </div>
      <p className="muted small-text" data-testid="arena-note">{note}</p>
      <div className="arena-group" role="group" aria-label={group.name}>
        <div className="arena-grid">
          {group.list.map((a) => (
            <button key={a.id} className={`arena-opt ${now === a.id ? 'on' : ''}`} aria-pressed={now === a.id} disabled={rooms && !!shared && watching} title={a.name} aria-label={a.name} onClick={() => pick(a.id)} style={a.id === 'felt' ? undefined : { backgroundImage: `url(${arenaTile(a.id)})` }} data-arena={a.id}>
              <small>{a.name}</small>
            </button>
          ))}
        </div>
      </div>
      {rooms && <RoomFollows />}
      {rooms && <RoomLife />}
      {said.text && said.room === shared && noticed < said.at && <p className="small-text" role="status" data-testid="room-said">{said.text}</p>}
    </div>
  )
}
