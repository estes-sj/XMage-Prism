import { Spinner } from '../../components/Loading'
import { useStore } from '../../state/store'
import type { Table } from '../../protocol/messages'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { confirmBox } from '../../lib/ask'
import { inviteLink } from '../../lib/invite'
import { useBusy } from '../../lib/useBusy'
import { AddAi } from './AddAi'
import { bracketName } from './Computers'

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
  const open = table.seats.length - seated
  const details = [table.gameType, table.deckType.replace(/^(Constructed|Variant Magic) - /, ''), table.skillLevel?.toLowerCase(), table.brackets?.length && `bracket ${table.brackets.map(bracketName).join(', ')} only`, table.passworded && 'password'].filter(Boolean).join(' · ')
  return (
    <section className="card-panel wide waiting-card" data-testid="waiting-card">
      <div className="wait-main">
        <span className="wait-label">{table.owned ? 'Your table' : 'Your seat'}</span>
        <div className="wait-head">
          <h2>{table.name}</h2>
          <span className={`wait-state ${ready ? 'ready' : ''}`}>{ready ? 'Ready to start' : `Waiting for ${open} player${open === 1 ? '' : 's'}`}</span>
        </div>
        <span className="muted">{details}</span>
        <div className="wait-seats">
          {table.seats.map((s, i) =>
            s.name ? (
              <span key={s.playerId || i} className="wait-seat taken">
                <img src={avatarUrl(avatarFor(s.name, null))} alt="" />
                <b>{s.name}</b>
                <i>{s.name === username ? 'you · ready' : s.playerType.startsWith('COMPUTER') ? 'computer' : 'seated'}</i>
              </span>
            ) : (
              <span key={i} className="wait-seat open">
                <span className="wait-ring" />
                <b>Open seat</b>
                <i>waiting…</i>
              </span>
            ),
          )}
        </div>
        <div className="row wrap">
          {!full && table.owned && <AddAi table={table} label="+ Fill with a computer" className="" />}
          <button onClick={leave} disabled={busy}>
            {table.owned ? 'Remove the table' : 'Leave'}
          </button>
        </div>
      </div>
      <div className="wait-side go">
        {!full && (
          <>
            <span className="muted">Invite a friend</span>
            <div className="row">
              <input readOnly value={inviteLink(table.id)} aria-label="Invite link" onFocus={(e) => e.currentTarget.select()} />
              <button onClick={copy} disabled={busy}>
                Copy
              </button>
            </div>
            <span className="muted small-text">{table.owned ? "Start lights up once the last seat fills." : "The host starts the game once the last seat fills."}</span>
          </>
        )}
        <span className="spacer" />
        {table.owned ? (
          <button className="play" disabled={busy || !ready} onClick={() => void run(() => startMatch(table.id))}>
            <span className="go-icon" aria-hidden="true">
              {busy ? (
                <Spinner />
              ) : (
                <svg viewBox="0 0 24 24">
                  <path d="M7 4.5v15l12-7.5z" />
                </svg>
              )}
            </span>
            <span className="go-text">
              <strong>{ready ? 'Start the game' : 'Start'}</strong>
              <span>{ready ? 'everyone is seated' : `needs ${open} more player${open === 1 ? '' : 's'}`}</span>
            </span>
          </button>
        ) : (
          <span className="muted small-text">Waiting for the host to start.</span>
        )}
      </div>
    </section>
  )
}
