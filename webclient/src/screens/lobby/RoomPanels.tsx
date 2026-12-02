import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../state/store'
import type { FinishedMatch, RoomUser } from '../../protocol/messages'
import { avatarFor, avatarUrl, nameColor } from '../../lib/looks'
import { Rich } from '../../lib/richText'

/** The main room's chat, shared by everyone signed in. */
export function RoomChat() {
  const chat = useStore((s) => s.roomChat)
  const send = useStore((s) => s.sendRoomChat)
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [chat.length])
  return (
    <section className="card-panel" data-testid="room-chat">
      <h2>Lobby chat</h2>
      <div className="chat-log">
        {chat.map((m, i) => (
          <div key={i} className={`chat-line ${m.messageType ?? ''}`} title={m.time ? new Date(m.time).toLocaleString() : undefined}>
            {m.username && <strong style={{ color: nameColor(m.username) }}>{m.username}: </strong>}
            <Rich html={m.message} />
          </div>
        ))}
        <div ref={end} />
      </div>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault()
          void send(text)
          setText('')
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Say something to the lobby" aria-label="Lobby message" />
        <button className="small" disabled={!text.trim()}>
          Send
        </button>
      </form>
    </section>
  )
}

/** Polls a read-only list from the gateway while the lobby is open. */
function usePolled<T>(type: string, key: string, every: number): T[] {
  const rpc = useStore((s) => s.rpc)
  const [rows, setRows] = useState<T[]>([])
  useEffect(() => {
    let live = true
    const load = () => void rpc<Record<string, T[]>>(type).then((r) => live && setRows(r[key] ?? []), () => {})
    load()
    const timer = setInterval(load, every)
    return () => {
      live = false
      clearInterval(timer)
    }
  }, [rpc, type, key, every])
  return rows
}

export function Players() {
  const users = usePolled<RoomUser>('roomUsers', 'users', 10000)
  return (
    <section className="card-panel" data-testid="room-users">
      <h2>Players online ({users.length})</h2>
      <div className="table-scroll">
      <table className="tables">
        <thead>
          <tr>
            <th>Name</th>
            <th>Games</th>
            <th>Matches</th>
            <th>Quit %</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.name}>
              <td className="who">
                <img src={avatarUrl(avatarFor(u.name, null))} alt="" width={22} height={22} draggable={false} />
                {u.name}
              </td>
              <td className="small-text">{u.infoGames}</td>
              <td className="small-text">{u.matchHistory}</td>
              <td className="small-text">{u.matchQuitRatio}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </section>
  )
}

export function FinishedMatches() {
  const matches = usePolled<FinishedMatch>('finishedMatches', 'matches', 15000).filter((m) => !m.tournament)
  const startReplay = useStore((s) => s.startReplay)
  const fmt = (t: number) => (t ? new Date(t).toLocaleString() : '')
  return (
    <section className="card-panel wide" data-testid="finished-matches">
      <h2>Finished matches</h2>
      <div className="table-scroll">
      <table className="tables">
        <thead>
          <tr>
            <th>Name</th>
            <th>Game</th>
            <th>Players</th>
            <th>Result</th>
            <th>Started</th>
            <th>Ended</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {matches.map((m) => (
            <tr key={m.id}>
              <td>{m.name}</td>
              <td>{m.gameType}</td>
              <td className="small-text">{m.players}</td>
              <td className="small-text">{m.result}</td>
              <td className="small-text">{fmt(m.started)}</td>
              <td className="small-text">{fmt(m.ended)}</td>
              <td className="row">
                {m.replayAvailable &&
                  m.games.map((g, i) => (
                    <button key={g} className="small" data-testid="replay" onClick={() => void startReplay(g)}>
                      {m.games.length > 1 ? `Replay game ${i + 1}` : 'Replay'}
                    </button>
                  ))}
              </td>
            </tr>
          ))}
          {matches.length === 0 && (
            <tr>
              <td colSpan={7} className="muted">
                Nothing has finished since the server started.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
    </section>
  )
}
