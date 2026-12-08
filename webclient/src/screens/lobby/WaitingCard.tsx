import { useStore } from '../../state/store'
import type { Table } from '../../protocol/messages'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { confirmBox } from '../../lib/ask'
import { inviteLink } from '../../lib/invite'
import { useBusy } from '../../lib/useBusy'
import { AddAi } from './AddAi'

/** The table you sit at while it fills: its seats, a computer to add, a link to send, Start once it is full, Leave. */
export function WaitingCard({ table }: { table: Table }) {
  const username = useStore((s) => s.username)
  const startMatch = useStore((s) => s.startMatch)
  const rpc = useStore((s) => s.rpc)
  const [busy, run] = useBusy()
  const ready = table.state === 'READY_TO_START'
  const seated = table.seats.filter((s) => s.name).length
  const full = seated >= table.seats.length
  const copy = () =>
    void run(async () => {
      await navigator.clipboard.writeText(inviteLink(table.id))
      useStore.setState({ notice: { text: 'Invite link copied. Whoever opens it signs in and sees this table, ready to join', ok: true, at: Date.now() } })
    })
  const leave = () =>
    void run(async () => {
      if (table.owned && !(await confirmBox('Remove your table?', `Remove the table “${table.name}”?`, 'Remove', { danger: true }))) return
      await rpc(table.owned ? 'removeTable' : 'leaveTable', { tableId: table.id })
      await useStore.getState().refreshLobby()
    })
  return (
    <section className="card-panel wide waiting-card" data-testid="waiting-card">
      <div className="wait-head">
        <div>
          <h2>{table.owned ? 'Your table' : table.name}</h2>
          <span className="muted">
            {[table.owned && table.name, table.gameType, table.deckType.replace(/^(Constructed|Variant Magic) - /, ''), table.skillLevel?.toLowerCase(), table.passworded && 'password'].filter(Boolean).join(' · ')}
          </span>
        </div>
        <span className={`wait-state ${ready ? 'ready' : ''}`}>{ready ? 'Ready to start' : `Waiting for players · ${seated} of ${table.seats.length}`}</span>
      </div>
      <div className="wait-seats">
        {table.seats.map((s, i) =>
          s.name ? (
            <span key={s.playerId || i} className="wait-seat taken">
              <img src={avatarUrl(avatarFor(s.name, null))} alt="" />
              <b>{s.name}</b>
              <i>{s.name === username ? 'you' : s.playerType.startsWith('COMPUTER') ? 'computer' : 'seated'}</i>
            </span>
          ) : (
            <span key={i} className="wait-seat open">
              <span className="wait-ring" />
              <b>Open seat</b>
              <i>waiting</i>
            </span>
          ),
        )}
      </div>
      <div className="row">
        {ready && table.owned && (
          <button className="primary" disabled={busy} onClick={() => void run(() => startMatch(table.id))}>
            Start the game
          </button>
        )}
        {!full && table.owned && <AddAi table={table} label="Add a computer ▾" className="" />}
        {!full && (
          <button onClick={copy} disabled={busy}>
            Copy invite link
          </button>
        )}
        <button onClick={leave} disabled={busy}>
          {table.owned ? 'Remove the table' : 'Leave'}
        </button>
      </div>
    </section>
  )
}
