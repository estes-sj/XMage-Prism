import { shareSheet } from '../../lib/share'
import { replayLink } from '../../lib/invite'
import { askText } from '../../lib/ask'
import { artByName } from '../../images/resolver'
import { formatName, matchLine, matchPlayers, playerDoing, quitDetail, turnsText } from '../../lib/plainWords'
import { Pill, isBack, viewSwap } from '../../lib/viewSwap'
import { useFlip } from '../../lib/useFlip'
import { useEffect, useMemo, useRef, useState } from 'react'
import { foldDoors } from '../../lib/doors'
import { useStore } from '../../state/store'
import type { FinishedMatch, RoomUser } from '../../protocol/messages'
import { oneLinePerBot, type OnlineRow } from '../../lib/botSeats'
import { avatarFor, avatarUrl, nameColor } from '../../lib/looks'
import { toggleMuted, useMuted } from '../../lib/reactions'
import { stableKeys } from '../../lib/stableKeys'
import { ChatText } from '../../components/ChatText'
import { PlayerName } from '../../components/PlayerName'
import { SkeletonRows } from '../../components/Skeleton'
import { artFor } from './TablesPanel'

/** The main room's chat, shared by everyone signed in. */
export function RoomChat() {
  const all = useStore((s) => s.roomChat)
  const muted = useMuted((s) => s.names)
  const chat = useMemo(() => foldDoors(all.filter((m) => !muted.includes(m.username ?? ''))), [all, muted])
  const send = useStore((s) => s.sendRoomChat)
  const [text, setText] = useState('')
  const log = useRef<HTMLDivElement>(null)
  const keys = stableKeys(chat, (m) => `${m.time}|${m.username}|${m.message}`)
  // only the chat's own box scrolls to the new line, never the page around it, and only for a reader at the bottom: one
  // reading back gets a count of the new lines instead
  const atBottom = useRef(true)
  const seen = useRef(chat.length)
  const [unread, setUnread] = useState(0)
  const toEnd = () => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
    seen.current = chat.length
    setUnread(0)
  }
  useEffect(() => {
    if (atBottom.current) toEnd()
    else setUnread(chat.length - seen.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chat.length])
  return (
    <section className="card-panel" data-testid="room-chat">
      <h2>Lobby chat</h2>
      <div
        className="chat-log"
        ref={log}
        onScroll={(e) => {
          const el = e.currentTarget
          atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24
          if (atBottom.current && unread) toEnd()
        }}
      >
        {!chat.length && <p className="chat-empty"><b>Quiet in here</b>Say hello, or start a table and others will see it.</p>}
        {chat.map((m, i) => (
          <div key={keys[i]} className={`chat-line ${m.messageType ?? ''}`} title={m.time ? new Date(m.time).toLocaleString() : undefined}>
            {m.username && (
              <PlayerName name={m.username}>
                <strong style={{ color: nameColor(m.username) }}>{m.username}: </strong>
              </PlayerName>
            )}
            <ChatText html={m.message} />
          </div>
        ))}
      </div>
      {unread > 0 && (
        <button className="small chat-unread" onClick={toEnd} data-testid="chat-unread">
          {unread} new {unread === 1 ? 'message' : 'messages'} ↓
        </button>
      )}
      {muted.length > 0 && (
        <div className="muted-names small-text" role="group" aria-label="Players you muted" data-testid="muted-names">
          Muted:
          {muted.map((n) => (
            <button key={n} className="small" onClick={() => toggleMuted(n)} title={`Unmute ${n}`} aria-label={`Unmute ${n}`}>
              {n} ✕
            </button>
          ))}
        </div>
      )}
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

/** Asks the gateway for a read-only reply again and again while the lobby is open; null until the first answer. */
function usePolledReply<T extends object>(type: string, every: number): T | null {
  const rpc = useStore((s) => s.rpc)
  const [reply, setReply] = useState<T | null>(null)
  useEffect(() => {
    let live = true
    const load = () => void rpc<T>(type).then((r) => live && setReply(r), () => live && setReply((old) => old ?? ({} as T)))
    load()
    const timer = setInterval(load, every)
    return () => {
      live = false
      clearInterval(timer)
    }
  }, [rpc, type, every])
  return reply
}

/** Who is in the lobby, asked again every 10 s; a bot with several seats is one line. */
export const useRoomUsers = () => {
  const reply = usePolledReply<{ users?: RoomUser[] }>('roomUsers', 10000)
  return useMemo(() => reply && oneLinePerBot(reply.users ?? []), [reply])
}

export function Players({ polled }: { polled: OnlineRow[] | null }) {
  const users = polled ?? []
  return (
    <section className="card-panel" data-testid="room-users">
      <h2>Players online{polled && ` (${users.length})`}</h2>
      <div className="table-scroll">
      <table className="tables">
        <thead>
          <tr>
            <th>Player</th>
            <th>Matches</th>
            <th>Quit</th>
          </tr>
        </thead>
        <tbody>
          {!polled && <SkeletonRows cols={3} />}
          {users.map((u) => (
            <tr key={u.name}>
              <td>
                <div className="who">
                  <img src={avatarUrl(avatarFor(u.name, null))} alt="" width={26} height={26} draggable={false} />
                  <span>
                    {u.bot && u.bot.seats > 1 ? (
                      <b>{u.bot.name}</b>
                    ) : (
                      <PlayerName name={u.name}>
                        <b>{u.bot?.name ?? u.name}</b>
                      </PlayerName>
                    )}
                    <small>
                      {u.bot && 'Computer · '}
                      {u.bot && u.bot.seats > 1 ? `${u.bot.free} of ${u.bot.seats} free` : playerDoing(u.infoGames)}
                    </small>
                  </span>
                </div>
              </td>
              <td>{parseInt(u.matchHistory) || 0}</td>
              <td title={quitDetail(u.matchHistory)}>{u.matchQuitRatio}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </section>
  )
}

/** Finished matches as rows with art, filtered to mine or commander and found by player or table name; each game has a replay button. */
export function FinishedMatches({ onRecord }: { onRecord: () => void }) {
  const reply = usePolledReply<{ matches: FinishedMatch[]; kept?: string[] }>('finishedMatches', 15000)
  const polled = reply && (reply.matches ?? [])
  const registered = useStore((s) => s.registered)
  const remote = useStore((s) => s.remote)
  const rpc = useStore((s) => s.rpc)
  // the server's list, or the answer to the last star pressed since
  const [starred, setStarred] = useState<{ after: unknown; ids: string[] } | null>(null)
  const kept = (starred && starred.after === reply ? starred.ids : reply?.kept) ?? []
  const [copied, setCopied] = useState('')
  const star = (m: FinishedMatch) =>
    void rpc<{ kept: string[] }>('replayKeep', { matchId: m.id, keep: !kept.includes(m.id) }).then(
      (r) => setStarred({ after: reply, ids: r.kept }),
      (e: unknown) => useStore.setState({ error: e instanceof Error ? e.message : String(e) }),
    )
  const share = async (m: FinishedMatch, game: string) => {
    if (await shareSheet({ title: 'XMage Prism', text: `Watch the replay of “${m.name}”`, url: replayLink(game) })) return
    try {
      await navigator.clipboard.writeText(replayLink(game))
      setCopied(m.id)
      setTimeout(() => setCopied(''), 2000)
    } catch {
      void askText('Copy this link', 'Copying was blocked, so here it is to copy by hand.', { label: 'Link', value: replayLink(game), ok: 'Done' })
    }
  }
  const username = useStore((s) => s.username)
  const startReplay = useStore((s) => s.startReplay)
  const [kind, setKind] = useState<'all' | 'mine' | 'commander' | 'kept'>('all')
  const [find, setFind] = useState('')
  const matches = (polled ?? []).filter((m) => !m.tournament)
  const who = (m: FinishedMatch) => matchPlayers(m.players, m.result)
  const mine = (m: FinishedMatch) => who(m).some((p) => p.name === username)
  const commander = (m: FinishedMatch) => /Commander|Brawl|Oathbreaker/i.test(m.gameType)
  const pass = (m: FinishedMatch, k: typeof kind) => k === 'all' || (k === 'mine' ? mine(m) : k === 'kept' ? kept.includes(m.id) : commander(m))
  const q = find.trim().toLowerCase()
  // your own games first, newest first within each half
  const shown = matches.filter((m) => pass(m, kind) && (!q || `${m.name} ${m.players} ${Object.values(m.commanders ?? {}).join(' ')}`.toLowerCase().includes(q))).sort((a, b) => Number(mine(b)) - Number(mine(a)))
  const list = useRef<HTMLElement>(null)
  useFlip(list, [shown.map((m) => m.id).join(' ')])
  const when = (t: number) => (t ? new Date(t).toLocaleString(undefined, { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '')
  const took = (m: FinishedMatch) => (m.started && m.ended ? `${Math.max(1, Math.round((m.ended - m.started) / 60000))} min` : '')
  return (
    <section className="replays" data-testid="finished-matches" ref={list}>
      <div className="decks-head">
        <div className="seg" role="group" aria-label="Show matches">
          {(registered && !remote ? (['all', 'mine', 'commander', 'kept'] as const) : (['all', 'mine', 'commander'] as const)).map((k) => (
            <button key={k} className={kind === k ? 'on' : ''} aria-pressed={kind === k} onClick={() => viewSwap(() => setKind(k), isBack(['all', 'mine', 'commander', 'kept'], kind, k), 'pill')}>
              {kind === k && <Pill name="pill-replays" />}
              {{ all: 'All', mine: 'Mine', commander: 'Commander', kept: 'Kept' }[k]}
              <b key={matches.filter((m) => pass(m, k)).length} className="cnt pop">{matches.filter((m) => pass(m, k)).length}</b>
            </button>
          ))}
        </div>
        <input type="search" placeholder="Find by player or table" aria-label="Find by player or table" value={find} onChange={(e) => setFind(e.target.value)} />
        <span className="spacer" />
        <button className="small" onClick={onRecord} data-testid="to-record">Your record</button>
      </div>
      <h2 className="sr-only">Finished matches</h2>
      {!polled && [0, 1, 2].map((i) => <div key={i} className="replay-row skel" />)}
      {shown.map((m) => {
        const players = who(m)
        const { text, outcome } = matchLine(players, username)
        const led = players.filter((p) => m.commanders?.[p.name]).sort((a, b) => Number(b.name === username) - Number(a.name === username)).slice(0, 4)
        return (
        <article key={m.id} data-flip={m.id} className="replay-row">
          <img src={led.length ? artByName(m.commanders![led[0].name].split(/ & | \/\/ /)[0]) : artFor(m.tableId || m.id)} alt="" loading="lazy" draggable={false} />
          <div className="rr-name">
            <b>
              {text}
              {outcome && <span className={`rr-yours ${outcome}`}>{{ won: 'Won', lost: 'Lost', drew: 'Draw' }[outcome]}</span>}
            </b>
            <span className="muted small-text">{[formatName(m.gameType), when(m.started), m.turns ? turnsText(m.turns) : '', took(m)].filter(Boolean).join(' · ')}</span>
            {led.length > 0 && (
              <span className="rr-cmdrs small-text">
                {led.map((p) => (
                  <span key={p.name}>
                    {m.commanders![p.name]} <span className="muted">{p.name === username ? 'yours' : p.name}</span>
                  </span>
                ))}
              </span>
            )}
          </div>
          <span className="rr-faces" title={players.map((p) => p.name).join(', ')}>
            {players.slice(0, 4).map((p) => (
              <img key={p.name} src={avatarUrl(avatarFor(p.name, null))} alt="" width={22} height={22} draggable={false} />
            ))}
          </span>
          <span className="muted small-text rr-players">
            {players
              .filter((p) => p.left)
              .map((p) => `${p.name === username ? 'You' : p.name} left early`)
              .join(', ')}
          </span>
          <span className="row">
            {m.replayAvailable &&
              m.games.map((g, i) => (
                <button key={g} className="small" data-testid="replay" onClick={() => void startReplay(g)}>
                  ▸ {m.games.length > 1 ? `Game ${i + 1}` : 'Replay'}
                </button>
              ))}
            {m.replayAvailable && (
              <button className="small" onClick={() => void share(m, m.games[m.games.length - 1])} title="Copy a link to this replay" data-testid="share-replay">
                {copied === m.id ? 'Copied' : 'Link'}
              </button>
            )}
            {m.replayAvailable && registered && !remote && (
              <button className={`small star ${kept.includes(m.id) ? 'on' : ''}`} aria-pressed={kept.includes(m.id)} onClick={() => star(m)} title={kept.includes(m.id) ? 'Kept: it stays after a week. Press to let it go' : 'Keep this replay for longer than a week'} aria-label="Keep this replay" data-testid="keep-replay">
                {kept.includes(m.id) ? '★' : '☆'}
              </button>
            )}
          </span>
        </article>
        )
      })}
      {polled && shown.length === 0 && (
        <p className="muted tables-none" data-testid="replays-none">
          {matches.length ? (
            <>
              No match fits.{' '}
              <button className="link" onClick={() => (setKind('all'), setFind(''))} data-testid="clear-replay-filters">
                Clear filters
              </button>
            </>
          ) : (
            'Nothing has finished since the server started.'
          )}
        </p>
      )}
      <p className="muted small-text" data-testid="replay-help">Replays play in the game view: step back or forward, jump ten steps ahead, or Play to step once a second. Stop replay comes back here.</p>
    </section>
  )
}
