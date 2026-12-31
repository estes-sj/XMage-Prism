import { shareSheet } from '../../lib/share'
import { useEffect, useRef, useState } from 'react'
import { Spinner } from '../../components/Loading'
import { useStore } from '../../state/store'
import type { Table } from '../../protocol/messages'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { askText, confirmBox } from '../../lib/ask'
import { PencilIcon } from '../../components/icons'
import { inviteLink } from '../../lib/invite'
import { signal } from '../../lib/sounds'
import { useBusy } from '../../lib/useBusy'
import { AddAi } from './AddAi'
import { bracketName } from './Computers'

/** The table you sit at while it fills: its seats, a computer to add, a link to send, Start once it is full, Leave. */
export function WaitingCard({ table }: { table: Table }) {
  const username = useStore((s) => s.username)
  const startMatch = useStore((s) => s.startMatch)
  const rpc = useStore((s) => s.rpc)
  const [busy, run] = useBusy()
  // the Start spinner is Start's own, not every request's
  const [starting, runStart] = useBusy()
  const link = useRef<HTMLInputElement>(null)
  const [copied, setCopied] = useState<'ok' | 'fail' | null>(null)
  useEffect(() => {
    if (copied !== 'ok') return
    const t = setTimeout(() => setCopied(null), 2000)
    return () => clearTimeout(t)
  }, [copied])
  // the button that made the table is far down in the settings, which close: without this the host looks at other people's tables
  const card = useRef<HTMLElement>(null)
  useEffect(() => {
    card.current?.scrollIntoView() // in braces: new Chrome returns a promise, which React would take for the clean-up
  }, [])
  const ready = table.state === 'READY_TO_START'
  const seated = table.seats.filter((s) => s.name).length
  const full = seated >= table.seats.length
  const before = useRef(seated)
  useEffect(() => {
    if (seated > before.current) signal('seat')
    before.current = seated
  }, [seated])
  // said beside the link; a refused clipboard leaves the link selected to copy by hand
  const copy = async () => {
    if (await shareSheet({ title: 'XMage Prism', text: `Join my table “${table.name}”`, url: inviteLink(table.id) })) return
    try {
      await navigator.clipboard.writeText(inviteLink(table.id))
      setCopied('ok')
    } catch {
      link.current?.focus()
      link.current?.select()
      setCopied('fail')
    }
  }
  const leave = () =>
    void run(async () => {
      if (table.owned && !(await confirmBox('Remove your table?', `Remove the table “${table.name}”?`, 'Remove', { danger: true }))) return
      await rpc(table.owned ? 'removeTable' : 'leaveTable', { tableId: table.id })
      await useStore.getState().refreshLobby()
    })
  const remote = useStore((s) => s.remote)
  const [problem, setProblem] = useState('')
  const rename = async () => {
    const name = (await askText('Rename your table', 'Everyone sees the name in the list of tables.', { label: 'Name', value: table.name, maxLength: 40, ok: 'Rename' }))?.trim()
    if (!name || name === table.name) return
    void run(async () => {
      setProblem('')
      try {
        await rpc('renameTable', { tableId: table.id, name })
        await useStore.getState().refreshLobby()
      } catch (e) {
        setProblem(e instanceof Error ? e.message : String(e))
      }
    })
  }
  const open = table.seats.length - seated
  const details = [table.gameType, table.deckType.replace(/^(Constructed|Variant Magic) - /, ''), table.skillLevel?.toLowerCase(), table.brackets?.length && `bracket ${table.brackets.map(bracketName).join(', ')} only`, table.passworded && 'password'].filter(Boolean).join(' · ')
  return (
    <section ref={card} className="card-panel wide waiting-card" data-testid="waiting-card">
      <div className="wait-main">
        <span className="wait-label">{table.owned ? 'Your table' : 'Your seat'}</span>
        <div className="wait-head">
          <h2>
            {table.name}
            {table.owned && !remote && (
              <button className="icon-btn" onClick={() => void rename()} disabled={busy} title="Rename the table" aria-label="Rename the table" data-testid="rename-table">
                <PencilIcon size={16} />
              </button>
            )}
          </h2>
          <span className={`wait-state ${ready ? 'ready' : ''}`} role="status">{ready ? 'Ready to start' : `Waiting for ${open} player${open === 1 ? '' : 's'}`}</span>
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
        {problem && (
          <p className="bad" role="alert">
            {problem}
          </p>
        )}
      </div>
      <div className="wait-side go">
        {!full && (
          <>
            <span className="muted">Invite a friend</span>
            <div className="row">
              <input ref={link} readOnly value={inviteLink(table.id)} aria-label="Invite link" onFocus={(e) => e.currentTarget.select()} />
              <button onClick={() => void copy()} data-testid="invite-copy">
                Copy
              </button>
            </div>
            <span className={`small-text invite-status ${copied === 'fail' ? 'bad' : ''}`} role="status" data-testid="invite-status">
              {copied === 'ok' ? 'Copied. Whoever opens it signs in and sees this table, ready to join.' : copied === 'fail' ? 'Copying was blocked: the link is selected, copy it by hand.' : ''}
            </span>
            <span className="muted small-text">{table.owned ? "Start lights up once the last seat fills." : "The host starts the game once the last seat fills."}</span>
          </>
        )}
        <span className="spacer" />
        {table.owned ? (
          <button className="play" disabled={busy || starting || !ready} onClick={() => void runStart(() => startMatch(table.id))}>
            <span className="go-icon" aria-hidden="true">
              {starting ? (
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
