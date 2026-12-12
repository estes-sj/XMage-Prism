import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Loading } from '../../../components/Loading'
import { CardFace } from '../../../components/CardImage'
import { Modal } from '../../../components/game/Modal'
import { eBack, eIO, eOut, pr } from '../../../components/game/intro/kit'
import { avatarFor, avatarUrl } from '../../../lib/looks'
import type { Table } from '../../../protocol/dto'
import { useStore } from '../../../state/store'
import { Lobby } from '../../../screens/Lobby'
import { printCard } from '../cards'
import { params, q, useClock, useMeasure, measure } from './kit'

/**
 * The screens of the motion proposal outside the board (groups B and C, and the fixes). The lobby ones draw the real
 * lobby on made-up tables; `&before` shows what the client does today where a scene has both.
 */

const before = () => params().has('before')
const step = () => Number(params().get('step') ?? 1)

/* ---------- the house loader, version 2: a rune circle and the steps of what is happening ---------- */

export function RuneMark({ size = 64 }: { size?: number }) {
  const ticks = Array.from({ length: 12 })
  return (
    <svg className="mm-rune" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="mm-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff4cf" />
          <stop offset=".5" stopColor="#d8a63f" />
          <stop offset="1" stopColor="#7a5418" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="29" className="outer" />
      <circle cx="32" cy="32" r="29" className="sweep" pathLength="100" />
      <g className="spin">
        {ticks.map((_, i) => (
          <path key={i} d="M32 9 l0 5 M30 11 l4 2" transform={`rotate(${i * 30} 32 32)`} />
        ))}
      </g>
      <circle cx="32" cy="32" r="18" className="inner" />
      <path className="core" d="M32 22 L40 36 L24 36 Z" />
    </svg>
  )
}

function Steps({ items, at }: { items: string[]; at: number }) {
  return (
    <ol className="mm-steps">
      {items.map((s, i) => (
        <li key={s} className={i < at ? 'done' : i === at ? 'now' : ''}>
          <span className="dot" />
          {s}
        </li>
      ))}
    </ol>
  )
}

export function Loader2({ label, detail, items, at, children }: { label: string; detail?: string; items?: string[]; at?: number; children?: ReactNode }) {
  return (
    <div className="mm-veil" role="status">
      <div className="mm-loader">
        <RuneMark size={76} />
        <b>{label}</b>
        {detail && <span className="detail">{detail}</span>}
        {items && <Steps items={items} at={at ?? 0} />}
        {children}
      </div>
    </div>
  )
}

/** A full-window stage over the demo board. */
export function Stage({ children, dark }: { children?: ReactNode; dark?: boolean }) {
  return <div className={`mm-stage ${dark ? 'dark' : ''}`}>{children}</div>
}

export function Boot() {
  if (before()) return <Stage dark />
  return (
    <Stage dark>
      <div className="mm-boot">
        <h1 className="wordmark">XMage</h1>
        <span className="sub">Prism</span>
        <RuneMark size={56} />
      </div>
    </Stage>
  )
}

export function Loaders() {
  const t = useClock(4, 0, 0.6)
  const at = Math.min(3, Math.floor(t))
  if (before()) return <Loading overlay label="Signing in…" />
  return <Loader2 label="Signing in" items={['Connecting to the server', 'Signing in as Avery', 'Getting tables and players', 'Ready']} at={at} />
}

/** Dealing the cards: a little shuffle loop, Leave always there, and a way out after 15 s. */
export function GameLoad() {
  const t = useClock(1.6, 0, 0)
  if (before()) return <Stage dark><Loading label="Dealing the cards…" detail="Waiting for the server to send the table" /></Stage>
  const late = step() === 2
  return (
    <Stage dark>
      <div className="mm-deal-load">
        <div className="mm-shuffle" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => {
            const k = (t / 1.6 + i * 0.2) % 1
            const side = i % 2 ? 1 : -1
            const out = Math.sin(Math.PI * k)
            return <span key={i} className="mm-back" style={{ translate: `${side * 46 * out}px ${-i * 2 - 10 * out}px`, rotate: `${side * 10 * out}deg`, zIndex: Math.round(10 * (1 - k)) }} />
          })}
        </div>
        <b>{late ? 'Still waiting for the table' : 'Dealing the cards'}</b>
        <span className="detail">{late ? 'The server has not sent the game after 15 seconds. It may still be starting the computer players.' : 'Commander Duel · Avery vs Marlo'}</span>
        <div className="row">
          {late && <button className="primary">Try again</button>}
          <button>Leave</button>
        </div>
      </div>
    </Stage>
  )
}

/** Card pictures: the text face first, then the picture fades in from a blur instead of popping. */
export function Images() {
  const card = printCard('baneslayer')
  const shot = q('.bf-canvas img.card-img.loaded')?.getAttribute('src') ?? ''
  const t = useClock(2.4, 0.6, 1.2)
  const [, force] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => force((k) => k + 1), 500)
    return () => clearInterval(timer)
  }, [])
  const stills = [0, 0.3, 0.55, 0.8, 1]
  return (
    <Stage>
      <div className="mm-sheet">
        <h2>Card pictures: fade in from the text face</h2>
        <p className="muted">Today the picture replaces the text face in one frame. Proposed: a 220 ms blur-up cross-fade; in 3D the texture cross-fades the same way.</p>
        <div className="mm-strip">
          {stills.map((k, i) => (
            <figure key={i}>
              <div className="mm-card">
                <CardFace card={card} />
                {shot && <img src={shot} alt="" referrerPolicy="no-referrer" style={{ opacity: eOut(k), filter: `blur(${(1 - k) * 8}px)`, scale: String(1.04 - 0.04 * k) }} />}
              </div>
              <figcaption>{['text face', '60 ms', '120 ms', '180 ms', '220 ms'][i]}</figcaption>
            </figure>
          ))}
          <figure>
            <div className="mm-card">
              <CardFace card={card} />
              {shot && <img src={shot} alt="" referrerPolicy="no-referrer" style={{ opacity: eOut(pr(t, 0, 1)), filter: `blur(${(1 - pr(t, 0, 1)) * 8}px)` }} />}
            </div>
            <figcaption>live</figcaption>
          </figure>
        </div>
        <h2>Card search: a shimmer grid on first load, old results dimmed while searching</h2>
        <div className="mm-grid">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="mm-skel card" style={{ animationDelay: `${i * 60}ms` }} />
          ))}
        </div>
      </div>
    </Stage>
  )
}

/* ---------- the real lobby on made-up tables ---------- */

const seat = (name: string, type = 'HUMAN') => ({ playerId: name || Math.random().toString(36), name, playerType: type })
const table = (id: string, name: string, owner: string, gameType: string, deckType: string, state: string, seats: ReturnType<typeof seat>[], extra: Partial<Table> = {}): Table => ({
  id, name, owner, owned: owner === 'Avery', gameType, deckType, state, seatsInfo: '', tournament: false, passworded: false, created: Date.now() - 90_000, seats,
  skillLevel: 'CASUAL', rated: false, spectatorsAllowed: true, limited: false, quitRatio: '0', minimumRating: '0', ...extra,
})
const TABLES: Table[] = [
  table('t1', 'Friday Commander', 'Marlo', 'Commander Free For All', 'Variant Magic - Commander', 'WAITING', [seat('Marlo'), seat('Ines'), seat(''), seat('')], { passworded: true }),
  table('t2', 'Quick duel', 'Tobin', 'Two Player Duel', 'Constructed - Standard', 'DUELING', [seat('Tobin'), seat('Computer', 'COMPUTER_MAD')]),
  table('t3', 'Pauper league', 'Wren', 'Two Player Duel', 'Constructed - Pauper', 'WAITING', [seat('Wren'), seat('')]),
]
const MINE = table('t0', "Avery's table", 'Avery', 'Commander Two Player Duel', 'Variant Magic - Commander', 'WAITING', [seat('Avery'), seat('')])

function useFakeLobby(tables: Table[], answer: 'never' | 'data') {
  const [ready, setReady] = useState(false)
  useLayoutEffect(() => {
    const users = { users: [{ name: 'Marlo', games: 'Friday Commander' }, { name: 'Ines', games: '' }, { name: 'Tobin', games: 'Quick duel' }, { name: 'Wren', games: '' }] }
    const rpc = <T,>(type: string): Promise<T> => {
      if (answer === 'never') return new Promise<T>(() => {})
      if (type === 'roomUsers') return Promise.resolve(users as T)
      // any other list asked for comes back empty
      return Promise.resolve(new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : []) }) as T)
    }
    useStore.setState({
      username: 'Avery', tables, rpc, refreshLobby: async () => {}, roomChat: [],
      serverState: { gameTypes: [{ name: 'Two Player Duel', minPlayers: 2, maxPlayers: 2 }, { name: 'Commander Free For All', minPlayers: 2, maxPlayers: 6 }], deckTypes: ['Variant Magic - Commander', 'Constructed - Standard'], playerTypes: ['HUMAN', 'COMPUTER_MAD'] },
    } as never)
    setReady(true)
  }, [tables, answer])
  return ready
}

export function LobbyStage({ tables, answer, children }: { tables: Table[]; answer: 'never' | 'data'; children?: ReactNode }) {
  const ready = useFakeLobby(tables, answer)
  return (
    <Stage>
      {ready && <Lobby />}
      {ready && children}
    </Stage>
  )
}

/** Skeleton rows while the first answers are on their way, so empty never looks like loading. */
export function LobbySkeleton() {
  if (before()) return <LobbyStage tables={[]} answer="never" />
  return (
    <LobbyStage tables={[]} answer="never">
      <Skeletons />
    </LobbyStage>
  )
}

function Skeletons() {
  const m = useMeasure(() => ({
    tables: q('.lobby-tables .card-panel.wide tbody'),
    users: q('[data-testid="room-users"] tbody'),
    done: q('[data-testid="finished-matches"] tbody'),
  }))
  if (!m) return null
  const rows = (n: number, cols: number) =>
    Array.from({ length: n }).map((_, i) => (
      <tr key={i} className="mm-skel-row">
        <td colSpan={cols}>
          <span className="mm-skel" style={{ width: `${70 - i * 12}%`, animationDelay: `${i * 120}ms` }} />
        </td>
      </tr>
    ))
  const into = (el: HTMLElement | null, n: number, cols: number) => {
    if (!el) return null
    el.classList.add('mm-hide-rows')
    return createPortal(rows(n, cols), el)
  }
  return (
    <>
      {into(m.tables, 4, 7)}
      {into(m.users, 3, 3)}
      {into(m.done, 3, 5)}
    </>
  )
}

/** Your own open table as a raised card at the top: seats filling, add a computer, copy a link, leave. */
export function Waiting() {
  if (before()) return <LobbyStage tables={[MINE, ...TABLES]} answer="data" />
  return (
    <LobbyStage tables={TABLES} answer="data">
      <WaitingCard />
    </LobbyStage>
  )
}

function WaitingCard() {
  const t = useClock(2.4, 0.4, 2.4)
  const host = useMeasure(() => q('.lobby-tables'))
  const top = useMeasure(() => q('.lobby .topbar .spacer'))
  if (!host) return null
  const joined = t > 1.2
  return (
    <>
      {createPortal(
        <section className="card-panel wide mm-waiting" style={{ opacity: eOut(pr(t, 0, 0.4)), translate: `0 ${(1 - eOut(pr(t, 0, 0.4))) * -10}px` }}>
          <div className="mm-wait-head">
            <div>
              <h2>Your table</h2>
              <span className="muted">Commander Duel · 40 life · casual</span>
            </div>
            <span className={`mm-wait-state ${joined ? 'ready' : ''}`}>{joined ? 'Ready to start' : 'Waiting for players'}</span>
          </div>
          <div className="mm-seats">
            <span className="mm-seat taken">
              <img src={avatarUrl(avatarFor('Avery', null))} alt="" />
              <b>Avery</b>
              <i>you</i>
            </span>
            <span className={`mm-seat ${joined ? 'taken arrive' : 'open'}`}>
              {joined ? <img src={avatarUrl(avatarFor('Marlo', null))} alt="" /> : <span className="mm-seat-ring" />}
              <b>{joined ? 'Marlo' : 'Open seat'}</b>
              <i>{joined ? 'joined just now' : '1 of 2 seated'}</i>
            </span>
          </div>
          <div className="row">
            {joined ? <button className="primary">Start the game</button> : <button className="primary">Add a computer</button>}
            <button>Copy invite link</button>
            <button>Leave</button>
          </div>
        </section>,
        host,
      )}
      {top &&
        createPortal(
          <button className="small mm-new" title="Settings">
            Settings
          </button>,
          top.parentElement!,
        )}
    </>
  )
}

/* ---------- reconnect, timeouts and errors ---------- */

export function Reconnect() {
  const t = useClock(5, 0, 0)
  if (before()) return <div className="banner">Connection lost, reconnecting…</div>
  const left = Math.max(0, 4 - Math.floor(t))
  return (
    <>
      <div className="mm-lock" />
      <div className="mm-banner" role="status">
        <RuneMark size={22} />
        <span>
          <b>Connection lost.</b> Trying again in {left} s · attempt 3 of 8
        </span>
        <button className="small">Try now</button>
      </div>
      <PromptLock />
    </>
  )
}

function PromptLock() {
  const bar = useMeasure(() => measure(q('.prompt')))
  if (!bar) return null
  return (
    <div className="mm-prompt-lock" style={{ left: bar.x - bar.w / 2, top: bar.y - bar.h / 2, width: bar.w, height: bar.h }}>
      Your answer waits until the connection is back. Nothing you click is lost.
    </div>
  )
}

export function ErrorScreen() {
  return (
    <Stage dark>
      <div className="mm-error">
        <RuneMark size={54} />
        <h2>The 3D table could not load</h2>
        <p className="muted">Its files did not arrive (the connection dropped, or a new version of the client went up). The game itself is fine and still running.</p>
        <div className="row">
          <button className="primary">Use the flat board</button>
          <button>Reload the page</button>
        </div>
        <details>
          <summary>Details</summary>
          <code>Failed to fetch dynamically imported module: /assets/Table3D-3f9c1a.js</code>
        </details>
      </div>
    </Stage>
  )
}

/* ---------- group C: dialogs, toasts, transitions ---------- */

export function Dialogs() {
  const which = step()
  if (which === 2)
    return (
      <Modal title="Join Friday Commander" onClose={() => {}} footer={<><button>Cancel</button><button className="primary">Join</button></>}>
        <p>This table needs a password.</p>
        <label className="mm-field">
          Password
          <input type="password" defaultValue="hunter2" autoFocus />
        </label>
      </Modal>
    )
  if (which === 3)
    return (
      <Modal title="Leave the deck editor?" onClose={() => {}} footer={<><button>Keep editing</button><button>Leave without saving</button><button className="primary">Save and leave</button></>}>
        <p>“Atraxa superfriends” has 3 changes that are not saved.</p>
      </Modal>
    )
  return (
    <Modal title="Concede this game?" onClose={() => {}} footer={<><button>Keep playing</button><button className="danger">Concede</button></>}>
      <p>You lose this game. The match goes on if it is best of three.</p>
    </Modal>
  )
}

/** A modal opening: the backdrop fades, the panel rises and settles. `&t=` for frames. */
export function ModalMotion() {
  const t = useClock(0.5, 0.8, 1.6)
  const k = eOut(pr(t, 0, 0.32))
  const b = eBack(pr(t, 0, 0.32))
  useLayoutEffect(() => {
    const back = q('.modal-backdrop, .modal-overlay, .overlay')
    const panel = q('.modal')
    if (back) back.style.opacity = String(pr(t, 0, 0.2))
    if (panel) {
      panel.style.opacity = String(k)
      panel.style.translate = `0 ${(1 - b) * 14}px`
      panel.style.scale = String(0.96 + 0.04 * b)
    }
  })
  return (
    <Modal title="Concede this game?" onClose={() => {}} footer={<><button>Keep playing</button><button className="danger">Concede</button></>}>
      <p>You lose this game. The match goes on if it is best of three.</p>
    </Modal>
  )
}

export function Toasts() {
  const t = useClock(1.2, 0.4, 2.4)
  if (before())
    return (
      <>
        <div className="toast ok" role="status">Deck saved as Atraxa superfriends</div>
        <div className="toast" role="alert">
          The server did not answer. <span className="toast-close"> (click to close)</span>
        </div>
      </>
    )
  const k = (i: number) => eOut(pr(t, i * 0.18, i * 0.18 + 0.35))
  return (
    <div className="mm-toasts">
      {[
        { kind: 'ok', text: 'Deck saved as “Atraxa superfriends”', icon: '✓' },
        { kind: 'info', text: 'Table created. Waiting for players.', icon: '◆' },
        { kind: 'bad', text: 'The server did not answer in 20 s. Try again?', icon: '!', action: 'Retry' },
      ].map((n, i) => (
        <div key={i} className={`mm-toast ${n.kind}`} role={n.kind === 'bad' ? 'alert' : 'status'} style={{ opacity: k(i), translate: `${(1 - k(i)) * 40}px 0` }}>
          <span className="ic">{n.icon}</span>
          <span className="tx">{n.text}</span>
          {n.action && <button className="small">{n.action}</button>}
          <button className="x" aria-label="Close">
            ×
          </button>
        </div>
      ))}
    </div>
  )
}

/** Lobby to game: the lobby lifts away while the table comes up under it, then the opening circle takes over. */
export function Transition() {
  const t = useClock(1.2, 0.8, 1.6)
  const ready = useFakeLobby(TABLES, 'data')
  const k = eIO(pr(t, 0, 0.9))
  if (!ready) return null
  return (
    <>
      <div className="mm-stage" style={{ opacity: 1 - k, scale: String(1 + 0.03 * k), filter: `blur(${k * 6}px)`, pointerEvents: 'none' }}>
        <Lobby />
      </div>
      <div className="mm-iris" style={{ opacity: Math.sin(Math.PI * pr(t, 0.3, 1.2)) * 0.9 }} />
    </>
  )
}

/** Shortcuts help in groups, reachable from the lobby and the editor too. */
export function Shortcuts() {
  const groups: [string, [string, string][]][] = [
    ['Answer', [['Enter / Space', 'Done, OK, pass priority'], ['Esc', 'Cancel, close a window'], ['U', 'Undo'], ['1–9', 'Pick a choice']]],
    ['Skip ahead', [['F2', 'Pass priority'], ['F4', 'To next turn'], ['F5', 'To end step'], ['F9', 'Until your turn']]],
    ['Look', [['Z', 'Zoom the card under the pointer'], ['Tab', 'Next seat'], ['L', 'Fold the log'], ['3', 'Flat board / 3D table']]],
    ['Hand', [['H', 'Raise the hand'], ['← →', 'Move through the hand'], ['S', 'Sort'], ['Esc', 'Lower the hand']]],
  ]
  return (
    <Modal title="Keyboard shortcuts" wide onClose={() => {}}>
      <div className="mm-keys">
        {groups.map(([name, rows]) => (
          <section key={name}>
            <h3>{name}</h3>
            {rows.map(([k, what]) => (
              <div key={k + what} className="mm-key">
                <kbd>{k}</kbd>
                <span>{what}</span>
              </div>
            ))}
          </section>
        ))}
      </div>
    </Modal>
  )
}

/** Buttons: one pressed look, one focus ring, one disabled look. */
export function States() {
  return (
    <Stage>
      <div className="mm-sheet">
        <h2>One look for pressed, focus and disabled</h2>
        <p className="muted">Today focus is blue on buttons, gold on inputs and the accent on tiles; disabled is 40 %, 55 % or greyscale; nothing has a pressed look.</p>
        <div className="mm-states">
          {['rest', 'hover', 'pressed', 'focus', 'disabled'].map((s) => (
            <figure key={s}>
              <button className={`primary mm-st-${s}`} disabled={s === 'disabled'}>
                Play
              </button>
              <button className={`mm-st-${s}`} disabled={s === 'disabled'}>
                Add a computer
              </button>
              <button className={`small mm-st-${s}`} disabled={s === 'disabled'}>
                Sort
              </button>
              <figcaption>{s}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </Stage>
  )
}

export const SCREENS: Record<string, () => ReactNode> = {
  boot: Boot,
  loader: Loaders,
  gameload: GameLoad,
  images: Images,
  skeleton: LobbySkeleton,
  waiting: Waiting,
  reconnect: Reconnect,
  error: ErrorScreen,
  dialogs: Dialogs,
  modal: ModalMotion,
  toasts: Toasts,
  transition: Transition,
  shortcuts: Shortcuts,
  states: States,
}

