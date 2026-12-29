import { useEffect, useState } from 'react'
import type { RoomUser } from '../../protocol/messages'
import { seatOpen } from '../../lib/botSeats'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { confirmBox } from '../../lib/ask'
import { useInvite } from '../../lib/invite'
import { useStore } from '../../state/store'

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e))
/** points the table out on the Tables page, whose row knows about passwords and decks */
const showTable = async (tableId: string) => {
  // the list is polled: a table opened a moment ago may not be in it yet
  await useStore.getState().refreshLobby()
  document.querySelector<HTMLElement>('[data-testid=nav-tables]')?.click()
  useInvite.setState({ tableId })
}

/** Friends above the list of players: who is here, their table, an invitation to yours. Only for registered names. */
export function Friends({ online }: { online: RoomUser[] }) {
  const registered = useStore((s) => s.registered)
  const remote = useStore((s) => s.remote)
  const list = useStore((s) => s.friends)
  const call = useStore((s) => s.friendCall)
  const rpc = useStore((s) => s.rpc)
  const username = useStore((s) => s.username)
  const tables = useStore((s) => s.tables)
  const [name, setName] = useState('')
  const [said, setSaid] = useState<{ text: string; ok: boolean } | null>(null)
  useEffect(() => {
    if (registered && !remote) void call('friends').catch(() => undefined)
  }, [registered, remote, call])
  if (!registered || remote) return null
  const run = (what: Promise<unknown>, done = '') => void what.then(() => setSaid(done ? { text: done, ok: true } : null), (e: unknown) => setSaid({ text: errorText(e), ok: false }))
  const here = new Set(online.map((u) => u.name))
  const tableOf = (who: string) => tables.find((t) => !t.tournament && t.state !== 'FINISHED' && t.seats.some((s) => s.name === who))
  const mine = tableOf(username)
  const open = mine && mine.state === 'WAITING' && mine.seats.some((s) => !s.name) ? mine : null
  const friends = [...(list?.friends ?? [])].sort((a, b) => Number(here.has(b)) - Number(here.has(a)) || a.localeCompare(b))
  return (
    <section className="friends" data-testid="friends">
      <h2>Friends{friends.length > 0 && ` (${friends.filter((f) => here.has(f)).length} of ${friends.length} here)`}</h2>
      {(list?.asks ?? []).map((from) => (
        <div key={from} className="friend ask" data-testid="friend-ask">
          <img src={avatarUrl(avatarFor(from, null))} alt="" width={26} height={26} />
          <span>
            <b>{from}</b> wants to be friends
          </span>
          <button className="small primary" onClick={() => run(call('friendAnswer', { name: from, yes: true }))}>
            Accept
          </button>
          <button className="small" onClick={() => run(call('friendAnswer', { name: from, yes: false }))}>
            No
          </button>
        </div>
      ))}
      {friends.map((f) => {
        const at = here.has(f) ? tableOf(f) : undefined
        const joinable = at && seatOpen(at) && at.id !== mine?.id
        return (
          <div key={f} className={`friend ${here.has(f) ? 'here' : ''}`} data-testid="friend">
            <img src={avatarUrl(avatarFor(f, null))} alt="" width={26} height={26} />
            <span>
              <b>{f}</b>
              <small className="muted">{!here.has(f) ? 'away' : !at ? 'in the lobby' : at.state === 'WAITING' ? `waiting at “${at.name}”` : 'in a game'}</small>
            </span>
            {joinable && (
              <button className="small" onClick={() => void showTable(at.id)}>
                Join
              </button>
            )}
            {open && here.has(f) && at?.id !== open.id && (
              <button className="small" onClick={() => run(rpc('friendInvite', { name: f, tableId: open.id }), `${f} has your invitation.`)}>
                Invite
              </button>
            )}
            <button className="small friend-end" aria-label={`End the friendship with ${f}`} title="End the friendship" onClick={async () => (await confirmBox('End this friendship?', `${f} leaves your list, and you leave theirs. They are not told.`, 'End it', { danger: true })) && run(call('friendEnd', { name: f }))}>
              ×
            </button>
          </div>
        )
      })}
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault()
          const to = name.trim()
          if (to) run(call('friendAsk', { name: to }).then(() => setName('')), `${to} gets your request.`)
        }}
      >
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Add by registered name" aria-label="Add a friend by name" />
        <button className="small" disabled={!name.trim()}>
          Ask
        </button>
      </form>
      {said && (
        <p className={`small-text ${said.ok ? 'ok' : 'bad'}`} role="status">
          {said.text}
        </p>
      )}
    </section>
  )
}

/** A friend's invitation to their table, on any page of the lobby. */
export function InviteBar() {
  const invite = useStore((s) => s.friendInvite)
  if (!invite) return null
  const close = () => useStore.setState({ friendInvite: null })
  return (
    <div className="lobby-offer" role="status" data-testid="friend-invite">
      <b>{invite.name} asks you to their table.</b>
      <span className="muted">“{invite.table}”</span>
      <span className="spacer" />
      <button className="primary" onClick={() => (void showTable(invite.tableId), close())}>
        Show the table
      </button>
      <button onClick={close}>Not now</button>
    </div>
  )
}

/** Asks a person you just played with; quiet about a guest, who cannot have friends. */
export function AddFriend({ name }: { name: string }) {
  const registered = useStore((s) => s.registered)
  const remote = useStore((s) => s.remote)
  const list = useStore((s) => s.friends)
  const call = useStore((s) => s.friendCall)
  const [said, setSaid] = useState('')
  useEffect(() => {
    if (registered && !remote && !list) void call('friends').catch(() => undefined)
  }, [registered, remote, list, call])
  if (!registered || remote || !list || list.friends.includes(name)) return null
  return said ? (
    <small className="muted" role="status">
      {said}
    </small>
  ) : (
    <button className="small" onClick={() => void call('friendAsk', { name }).then(() => setSaid('Asked'), (e: unknown) => setSaid(errorText(e)))} data-testid="add-friend">
      Add friend
    </button>
  )
}
