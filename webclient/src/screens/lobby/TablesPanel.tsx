import { formatName, turnsText, matchLine, matchPlayers } from '../../lib/plainWords'
import { useUi } from '../../lib/useUi'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { artByName, imageCandidates } from '../../images/resolver'
import type { Card } from '../../protocol/messages'
import { useFlip } from '../../lib/useFlip'
import { useKept } from '../../lib/useKept'
import { useStore } from '../../state/store'
import type { FinishedMatch, Table } from '../../protocol/messages'
import { useDeckConfirm } from './DeckConfirm'
import { askText, confirmBox } from '../../lib/ask'
import { useBusy } from '../../lib/useBusy'
import { useInvite } from '../../lib/invite'
import { AddAi } from './AddAi'
import { WaitingCard } from './WaitingCard'
import { ChooseDeck } from './ChooseDeck'
import { bracketName } from './Computers'
import { SkeletonRows } from '../../components/Skeleton'
import { Pill, viewSwap } from '../../lib/viewSwap'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { seatOpen } from '../../lib/botSeats'
import { LockIcon } from '../../components/icons'

const VIEW_KEY = 'xmage.tablesView'
const GridGlyph = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <path fill="currentColor" d="M2 2h5v5H2zm7 0h5v5H9zM2 9h5v5H2zm7 0h5v5H9z" />
  </svg>
)
const ListGlyph = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <path fill="currentColor" d="M2 3h12v2H2zm0 4h12v2H2zm0 4h12v2H2z" />
  </svg>
)

/** The original's format buttons, matched on the deck type the same way. */
const FORMATS: [string, RegExp][] = [
  ['Block', /^Constructed.*Block/],
  ['Standard', /^Constructed - Standard/],
  ['Modern', /^Constructed - Modern/],
  ['Pioneer', /^Constructed - Pioneer/],
  ['Legacy', /^Constructed - Legacy/],
  ['Vintage', /^Constructed - Vintage/],
  ['Premodern', /^Constructed - Premodern/],
  ['Commander', /^(Variant Magic - )?(Commander|Duel Commander|Centurion Commander|Penny Dreadful Commander|Freeform Commander|Freeform Unlimited Commander|MTGO 1v1 Commander|Duel Brawl|Brawl)/],
  ['Oathbreaker', /Oathbreaker/],
  ['Tiny Leader', /Tiny Leaders/],
  ['Limited', /^Limited/],
]
/** Art across the top of a table card, picked from the table's id so it stays put: set and collector number. */
const TABLE_ART = ['C16 28', 'DOM 1', 'NEO 226', 'M13 139', 'C17 36', 'WOE 1', 'MH2 267', 'C15 49', 'LTR 246', 'RTR 206', 'ELD 151', 'ZNR 1'].map((k) => {
  const [setCode, number] = k.split(' ')
  return imageCandidates({ setCode, number } as Card, 'art_crop')[0] ?? ''
})
export const artFor = (id: string) => TABLE_ART[[...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % TABLE_ART.length]
const STATES = ['Waiting', 'Active', 'Finished'] as const
const SKILLS = ['BEGINNER', 'CASUAL', 'SERIOUS'] as const
const WAITING = ['WAITING', 'READY_TO_START', 'STARTING']
/** a table that fills. Not STARTING: when a start fails on another server, its table can stay like that for good, and nobody can leave it */
export const isWaiting = (t: Pick<Table, 'tournament' | 'state'>) => !t.tournament && t.state !== 'STARTING' && WAITING.includes(t.state)

function stateGroup(state: string): (typeof STATES)[number] {
  if (WAITING.includes(state)) return 'Waiting'
  return state === 'FINISHED' ? 'Finished' : 'Active'
}

function Chips<T extends string>({ label, all, on, toggle, counts, names }: { label: string; all: readonly T[]; on: Set<T>; toggle: (v: T) => void; counts?: Record<string, number>; names?: Record<string, string> }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {all.map((v) => (
        <button key={v} className={`chip ${on.has(v) ? 'on' : ''}`} aria-pressed={on.has(v)} onClick={() => toggle(v)}>
          {names?.[v] ?? v.charAt(0) + v.slice(1).toLowerCase().replace('_', ' ')}
          {counts && <b key={counts[v] ?? 0} className="cnt pop">{counts[v] ?? 0}</b>}
        </button>
      ))}
    </div>
  )
}

function useSet<T>(key: string, initial: T[] = []) {
  const [set, setSet] = useKept(`tables.${key}`, () => new Set<T>(initial))
  return [set, (v: T) => setSet((s) => { const n = new Set(s); if (n.has(v)) n.delete(v); else n.add(v); return n }), () => setSet(new Set(initial))] as const
}

function TableRow({ table, invited, card }: { table: Table; invited?: boolean; card?: boolean }) {
  const username = useStore((s) => s.username)
  const deckText = useStore((s) => s.deckText)
  const joinTable = useStore((s) => s.joinTable)
  const { confirm: confirmDeck, dialog: deckDialog } = useDeckConfirm()
  const startMatch = useStore((s) => s.startMatch)
  const watchTable = useStore((s) => s.watchTable)
  const rpc = useStore((s) => s.rpc)
  const refreshLobby = useStore((s) => s.refreshLobby)
  // one click at a time: Join, Start, Leave and the rest wait for the server before they can be pressed again
  const [busy, run] = useBusy()
  // no deck yet: Choose deck in place of Join, then back to this row's Join
  const [choosing, setChoosing] = useState(false)
  const joinButton = useRef<HTMLButtonElement>(null)
  const chooseButton = useRef<HTMLButtonElement>(null)
  const [refocus, setRefocus] = useState(false)
  useEffect(() => {
    if (!refocus) return
    setRefocus(false)
    ;(joinButton.current ?? chooseButton.current)?.focus()
  }, [refocus])

  const seated = table.seats.filter((s) => s.name)
  const rule = table.brackets?.length ? `Bracket ${table.brackets.map(bracketName).join(', ')}` : ''
  const full = seated.length >= table.seats.length
  const mine = table.seats.some((s) => s.name === username)
  const waiting = table.state === 'WAITING'
  const open = seatOpen(table)
  const ready = table.state === 'READY_TO_START'
  const active = stateGroup(table.state) === 'Active'

  const watch = async () => {
    const password = table.passworded ? await askText(`Watch ${table.name}`, 'This table needs a password.', { label: 'Password', type: 'password', ok: 'Watch' }) : ''
    if (password !== null) void run(() => watchTable(table.id, password))
  }

  const join = async () => {
    const password = table.passworded ? await askText(`Join ${table.name}`, 'This table needs a password.', { label: 'Password', type: 'password', ok: 'Join' }) : ''
    if (password !== null) void confirmDeck(table.deckType, () => void run(() => joinTable(table.id, useStore.getState().deckText, password)), table.brackets?.[0])
  }

  const actions = (
    <div className="row">
      {open && !mine && deckText.trim() && (
        <button ref={joinButton} className="small primary" disabled={busy} onClick={() => void join()}>
          Join
        </button>
      )}
      {open && !mine && !deckText.trim() && (
        <button ref={chooseButton} className="small primary" disabled={busy} onClick={() => setChoosing(true)} data-testid="choose-deck-button">
          Choose deck
        </button>
      )}
      {choosing && (
        <ChooseDeck
          table={table}
          onClose={() => {
            setChoosing(false)
            setRefocus(true)
          }}
        />
      )}
      {waiting && table.owned && !full && <AddAi table={table} />}
      {ready && table.owned && (
        <button className="small primary" disabled={busy} onClick={() => void run(() => startMatch(table.id))}>
          Start
        </button>
      )}
      {(waiting || ready) && mine && (
        <button className="small" disabled={busy} onClick={() => void run(async () => (await rpc('leaveTable', { tableId: table.id }), await refreshLobby()))} title="Leave this table">
          Leave
        </button>
      )}
      {table.owned && (waiting || ready) && (
        <button className="small" disabled={busy} onClick={async () => (await confirmBox('Remove this table?', `Remove the table “${table.name}”?`, 'Remove', { danger: true })) && void run(async () => (await rpc('removeTable', { tableId: table.id }), await refreshLobby()))} title="Remove this table">
          Remove
        </button>
      )}
      {active && !mine && table.spectatorsAllowed && (
        <button className="small" data-testid="watch" disabled={busy} onClick={() => void watch()}>
          Watch
        </button>
      )}
      {deckDialog}
    </div>
  )
  const state = (
    <span className={`state state-${stateGroup(table.state).toLowerCase()}`}>
      <img src={`${import.meta.env.BASE_URL}ui/state_${stateGroup(table.state) === 'Waiting' ? 'waiting' : stateGroup(table.state) === 'Active' ? 'active' : 'finished'}.png`} alt="" width={16} height={16} />
      {table.state.toLowerCase().replace(/_/g, ' ')}
    </span>
  )
  if (card)
    return (
      <article data-testid="table-row" data-table={table.id} data-flip={table.id} className={`table-card row-${stateGroup(table.state).toLowerCase()} ${invited ? 'invited' : ''}`} style={{ '--tc-art': `url("${table.commander ? artByName(table.commander.split(/ & | \/\/ /)[0]) : artFor(table.id)}")` } as CSSProperties}>
        <div className="tc-top">
          {state}
          {table.passworded && (
            <span className="tc-lock">
              <LockIcon size={13} /> Password required
            </span>
          )}
          {rule && <span className="tc-lock" title="Every deck must be of these brackets">{rule}</span>}
        </div>
        <h3>{table.name}</h3>
        <div className="muted small-text">
          {table.gameType} · {table.skillLevel?.toLowerCase()}
          {table.rated ? ', rated' : ''}
        </div>
        <div className="muted small-text">
          {[!table.name.includes(table.owner) && `by ${table.owner}`, table.commander, table.created > 0 && `since ${new Date(table.created).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`, !!table.turn && `turn ${table.turn}`].filter(Boolean).join(' · ')}
        </div>
        <div className="tc-foot">
          <span className="tc-seats" title={seated.map((s) => s.name).join(', ')}>
            {table.seats.map((s, i) => (s.name ? <img key={i} src={avatarUrl(avatarFor(s.name, null))} alt={s.name} /> : <i key={i} aria-hidden="true" />))}
            <span className="muted small-text">
              {seated.length}/{table.seats.length}
            </span>
          </span>
          {actions}
        </div>
      </article>
    )
  return (
    <tr data-testid="table-row" data-table={table.id} data-flip={table.id} className={`row-${stateGroup(table.state).toLowerCase()} ${invited ? 'invited' : ''}`}>
      <td>
        {table.name}
        {table.passworded && (
          <span className="tc-lock">
            {' '}
            <LockIcon size={13} />
            <span className="sr-only">Password required</span>
          </span>
        )}
        {rule && <span className="muted small-text" title="Every deck must be of these brackets"> · {rule}</span>}
      </td>
      <td>{table.gameType}</td>
      <td className="small-text">{formatName(table.deckType)}</td>
      <td>{seated.map((s) => s.name).join(' vs ') || '—'}{!full && <span className="muted"> ({seated.length}/{table.seats.length})</span>}</td>
      <td className="small-text">
        {table.skillLevel?.toLowerCase()}
        {table.rated ? ', rated' : ''}
      </td>
      <td>{state}</td>
      {/* a flex td stops being a table cell, its buttons fell out of the table */}
      <td className="actions">{actions}</td>
    </tr>
  )
}

/** Nobody is waiting: three things to do now instead of an empty list. */
function EmptyLobby() {
  const rpc = useStore((s) => s.rpc)
  const remote = useStore((s) => s.remote)
  const [last, setLast] = useState<FinishedMatch | null>(null)
  useEffect(() => {
    let live = true
    rpc<{ matches: FinishedMatch[] }>('finishedMatches').then((r) => live && setLast(r.matches.find((m) => m.replayAvailable && !m.tournament) ?? null), () => undefined)
    return () => {
      live = false
    }
  }, [rpc])
  const start = (playAsk: 'friend' | 'computer') => {
    useUi.setState({ playAsk })
    document.querySelector<HTMLElement>('[data-testid=nav-play]')?.click()
  }
  return (
    <div className="empty-lobby" data-testid="tables-none">
      <h3>No tables are waiting</h3>
      <div>
        <button onClick={() => start('friend')} data-testid="empty-friend">
          <b>Open one and invite a friend</b>
          <small>You get a link to send. A computer can take the seat meanwhile.</small>
        </button>
        {!remote && (
          <button onClick={() => start('computer')} data-testid="empty-computer">
            <b>Play a computer now</b>
            <small>With the deck you have loaded, against one about as strong.</small>
          </button>
        )}
        {last && (
          <button onClick={() => void useStore.getState().startReplay(last.games[last.games.length - 1])} data-testid="empty-replay">
            <b>Watch the last replay</b>
            <small>{[matchLine(matchPlayers(last.players, last.result), '').text, last.turns ? turnsText(last.turns) : ''].filter(Boolean).join(', ')}</small>
          </button>
        )}
      </div>
    </div>
  )
}

/** Open and running tables with the original's filters: state, format, skill, rated, and passworded. */
/** join: the Play page's "Join a table" heading; showMine: the waiting card of your own table above the list. */
export function TablesPanel({ join = false, showMine = true }: { join?: boolean; showMine?: boolean }) {
  const bots = useStore((s) => s.serverState?.computers)
  const tables = useStore((s) => s.tables)
  const username = useStore((s) => s.username)
  // the table you sit at while it fills is a card above the list, not a row in it
  const mine = tables.find((t) => isWaiting(t) && t.seats.some((s) => s.name === username))
  // an invite link: point the table out once, or say it is gone
  const invite = useInvite((s) => s.tableId)
  const [invited, setInvited] = useState<string | null>(null)
  // the lobby is drawn under the sign-in veil before its tables come: wait for them
  const signingIn = useStore((s) => s.signIn !== null)
  useEffect(() => {
    if (!invite || signingIn) return
    useInvite.setState({ tableId: null })
    const table = tables.find((t) => t.id === invite)
    const open = table && seatOpen(table)
    useStore.setState({
      notice: { text: open ? `You were invited to “${table.name}”. Press Join on its row, or Choose deck there if no deck is loaded.` : 'The table in that invite link is gone, full, or already playing.', ok: !!open, at: Date.now() },
    })
    if (!open) return
    setInvited(invite)
    // the row is on the Tables page; a phone's Play page and the Decks page do not show it
    document.querySelector<HTMLElement>('[data-testid=nav-tables]')?.click()
  }, [invite, tables, signingIn])
  useEffect(() => {
    if (invited && !join) document.querySelector(`[data-table="${invited}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [invited, join])
  const [states, toggleState, resetStates] = useSet<(typeof STATES)[number]>('states', ['Waiting', 'Active'])
  const [formats, toggleFormat, resetFormats] = useSet<string>('formats')
  const [skills, toggleSkill, resetSkills] = useSet<(typeof SKILLS)[number]>('skills')
  const [rating, toggleRating, resetRating] = useSet<'Rated' | 'Unrated'>('rating')
  const [access, toggleAccess, resetAccess] = useSet<'Open' | 'Password'>('access')
  const [find, setFind] = useKept('tables.find', '')
  const q = find.trim().toLowerCase()

  const shown = useMemo(
    () =>
      tables.filter((t) => {
        if (t.tournament) return false // tournaments and drafts are not in the web client
        if (t === mine) return false
        if (t.id === invited) return true // filters kept from another day must not hide it
        if (!states.has(stateGroup(t.state))) return false
        if (formats.size && ![...formats].some((f) => FORMATS.find(([n]) => n === f)![1].test(t.deckType))) return false
        if (skills.size && !skills.has(t.skillLevel as (typeof SKILLS)[number])) return false
        if (rating.size && !rating.has(t.rated ? 'Rated' : 'Unrated')) return false
        if (access.size && !access.has(t.passworded ? 'Password' : 'Open')) return false
        if (q && ![t.name, t.gameType, t.deckType, ...t.seats.map((s) => s.name)].some((v) => v?.toLowerCase().includes(q))) return false
        return true
      }),
    [tables, states, formats, skills, rating, access, mine, q, invited],
  )
  const counts: Record<string, number> = {}
  for (const t of tables) if (!t.tournament && t !== mine) counts[stateGroup(t.state)] = (counts[stateGroup(t.state)] ?? 0) + 1
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  const filtered = !!(q || formats.size || skills.size || rating.size || access.size || states.size !== 2 || !states.has('Waiting') || !states.has('Active'))
  const clearFilters = () => {
    for (const reset of [resetStates, resetFormats, resetSkills, resetRating, resetAccess]) reset()
    setFind('')
  }
  // an empty room and a filter that hides every table read differently, and each says what to do
  const none =
    total === 0 ? (
      <EmptyLobby />
    ) : (
      <span className="tables-none" data-testid="tables-none">
        No tables match your filters ({total} hidden).{' '}
        <button className="link" onClick={clearFilters} data-testid="clear-filters">
          Clear filters
        </button>
      </span>
    )
  const rows = useRef<HTMLTableSectionElement>(null)
  const cards = useRef<HTMLDivElement>(null)
  // cards or a list, remembered in this browser
  const [view, setView] = useState<'cards' | 'list'>(() => {
    try {
      return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'cards'
    } catch {
      return 'cards'
    }
  })
  const pickView = (v: 'cards' | 'list') => {
    viewSwap(() => setView(v), v === 'cards', 'tables')
    try {
      localStorage.setItem(VIEW_KEY, v)
    } catch {
      // not remembered, fine
    }
  }
  useFlip(rows, [shown.map((t) => t.id).join(' ')])
  useFlip(cards, [shown.map((t) => t.id).join(' ')])

  return (
    <>
    {mine && showMine && <WaitingCard table={mine} />}
    <section className="card-panel wide">
      <div className="tables-head">
        {join ? (
          <h2>
            Join a table <small className="muted">{counts.Waiting ?? 0} waiting</small>
          </h2>
        ) : (
          <h2>Tables</h2>
        )}
        {filtered && shown.length > 0 && (
          <span className="muted small-text" data-testid="tables-shown">
            {shown.length} of {total} shown ·{' '}
            <button className="link" onClick={clearFilters}>
              Clear filters
            </button>
          </span>
        )}
        {bots && (
          <span className="muted small-text bots-used" title="Computer players at all tables, and the most this server seats at once" data-testid="bots-used">
            {bots.used}/{bots.limit} bots in use
          </span>
        )}
        <div className="seg tables-view" role="group" aria-label="Show tables as">
          {(['cards', 'list'] as const).map((v) => (
            <button key={v} className={view === v ? 'on' : ''} aria-pressed={view === v} onClick={() => pickView(v)} title={v === 'cards' ? 'Cards' : 'List'} aria-label={v === 'cards' ? 'Cards' : 'List'}>
              {view === v && <Pill name="pill-tables-view" />}
              {v === 'cards' ? <GridGlyph /> : <ListGlyph />}
            </button>
          ))}
        </div>
      </div>
      <div className="filters">
        <Chips label="State" all={STATES} on={states} toggle={toggleState} counts={counts} names={{ Active: 'Playing' }} />
        <input type="search" className="tables-find" placeholder="Filter by name, player or game" aria-label="Filter tables" value={find} onChange={(e) => setFind(e.target.value)} />
        {/* the rest is rarely needed: behind a disclosure that says how many are on */}
        <details className="more-filters">
          <summary>
            More filters{formats.size + skills.size + rating.size + access.size ? ` (${formats.size + skills.size + rating.size + access.size} on)` : ''}
          </summary>
          <Chips label="Format" all={FORMATS.map(([n]) => n) as readonly string[]} on={formats} toggle={toggleFormat} />
          <Chips label="Skill" all={SKILLS} on={skills} toggle={toggleSkill} />
          <Chips label="Rating" all={['Rated', 'Unrated'] as const} on={rating} toggle={toggleRating} />
          <Chips label="Access" all={['Open', 'Password'] as const} on={access} toggle={toggleAccess} />
        </details>
      </div>
      {/* the note for no tables is wider than a phone inside the list's own columns */}
      {view === 'cards' || (shown.length === 0 && !signingIn) ? (
        <div className="table-cards" ref={cards}>
          {shown.map((t) => (
            <TableRow key={t.id} table={t} invited={t.id === invited} card />
          ))}
          {shown.length === 0 && signingIn && <div className="skel table-card" />}
          {shown.length === 0 && !signingIn && <div className="muted tables-none-row">{none}</div>}
        </div>
      ) : (
      <div className="table-scroll">
      <table className="tables">
        <thead>
          <tr>
            <th>Name</th>
            <th>Game</th>
            <th>Rules</th>
            <th>Players</th>
            <th>Skill</th>
            <th>State</th>
            <th />
          </tr>
        </thead>
        <tbody ref={rows}>
          {shown.map((t) => (
            <TableRow key={t.id} table={t} invited={t.id === invited} />
          ))}
          {/* under the sign-in veil, which fades in late, the first tables are still on their way: not "no tables" */}
          {shown.length === 0 && signingIn && <SkeletonRows cols={7} />}
        </tbody>
      </table>
      </div>
      )}
    </section>
    </>
  )
}
