import { zoneTitle } from '../../lib/exileZone'
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { isRevealedHand, knownHand } from '../../lib/knownHand'
import { CardTile, VERB } from '../CardTile'
import { cardInteraction } from './interaction'
import { CloseIcon } from '../icons'
import type { Card } from '../../protocol/dto'
import { useHover } from '../../lib/hover'
import { useAsking } from '../../lib/seatLook'
import { seatOrder } from './table3d/seats'

// where each window was last dragged to, so a window opens again where it was closed (for this page load)
const lastPlace = new Map<string, { x: number; y: number }>()
// the whole title bar, with its Close, stays on the screen: a window wider than the screen keeps its left edge
const clamp = (x: number, y: number, w = 120) => ({ x: Math.max(0, Math.min(x, window.innerWidth - w)), y: Math.min(Math.max(y, 0), window.innerHeight - 44) })

/** Like the original client's zone windows: no backdrop, the table stays live, drag it by the title bar. */
export function FloatingWindow({ title, onClose, children, footer, start = { x: 80, y: 80 }, testId = 'zone-viewer', place = testId, raised = false, ask, foldOn, at = 0 }: { /** folds to its title when this changes, such as the turn */ foldOn?: number; /** its place among windows folded together */ at?: number;  title: ReactNode; /** omit for a window that must be answered */ onClose?: () => void; children: ReactNode; footer?: ReactNode; start?: { x: number; y: number }; testId?: string; place?: string; raised?: boolean; /** the question this window asks: it can then be put aside on a phone, and comes back with the next one */ ask?: object }) {
  const [pos, setPos] = useState(() => {
    const last = lastPlace.get(place)
    // the first time, the whole window on the screen (a phone is narrower than start.x plus the window's 70vw); a window
    // dragged before keeps its place, even partly off the screen
    return last ? clamp(last.x, last.y) : { x: Math.max(0, Math.min(start.x, window.innerWidth - Math.min(760, window.innerWidth * 0.7) - 8)), y: start.y }
  })
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  // a question comes in the middle of the table, and the windows opened before it fold to their title while it is asked
  const [folded, setFolded] = useState(false)
  // folded with its own button, it stays folded when a question that came later is answered
  const byHand = useRef(false)
  const asking = useAsking((s) => s.n)
  const before = useRef(asking)
  useEffect(() => {
    if (!raised && asking !== before.current) setFolded(asking > before.current || byHand.current)
    before.current = asking
  }, [raised, asking])
  // folded, it waits in the free corner of your own board instead of over somebody's panel
  const [shelf, setShelf] = useState<{ x: number; y: number } | null>(null)
  useLayoutEffect(() => {
    const r = folded ? document.querySelector('.seat.mine .battlefield')?.getBoundingClientRect() : null
    setShelf(r?.width ? { x: r.left + 8, y: r.top + 8 + at * 38 } : null)
  }, [folded, at])
  const opened = useRef(foldOn)
  useEffect(() => {
    if (foldOn !== opened.current) setFolded(true)
    opened.current = foldOn
  }, [foldOn])
  useLayoutEffect(() => {
    if (!raised) return
    useAsking.setState((s) => ({ n: s.n + 1 }))
    if (!lastPlace.has(place) && win.current) setPos({ x: Math.max(0, (window.innerWidth - win.current.offsetWidth) / 2), y: Math.max(24, (window.innerHeight - win.current.offsetHeight) / 2 - 30) })
    return () => useAsking.setState((s) => ({ n: s.n - 1 }))
  }, [raised, place])
  // on a phone the window covers the table: a question can be put aside to look, then brought back (phone.css)
  const [peeking, setPeeking] = useState(false)
  useEffect(() => setPeeking(false), [ask])
  const win = useRef<HTMLDivElement>(null)
  const head = useId()
  const width = () => win.current?.offsetWidth ?? 120
  // back into reach when the screen shrinks or turns, and the opener gets the keyboard back on close
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const fit = () => setPos((p) => clamp(p.x, p.y, width()))
    fit()
    window.addEventListener('resize', fit)
    return () => {
      window.removeEventListener('resize', fit)
      if (opener?.isConnected && (!document.activeElement || document.activeElement === document.body || win.current?.contains(document.activeElement))) opener.focus()
    }
  }, [])
  useEffect(() => {
    if (!onClose) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const move = (e: PointerEvent) => {
    if (!drag.current) return
    const next = clamp(e.clientX - drag.current.dx, e.clientY - drag.current.dy, width())
    lastPlace.set(place, next)
    setPos(next)
  }
  return (
    <>
      <div ref={win} className={`float-win ${raised ? 'raised' : ''} ${peeking ? 'peeking' : ''} ${folded ? 'folded' : ''}`} style={{ left: (shelf ?? pos).x, top: (shelf ?? pos).y }} role="dialog" aria-labelledby={head} data-testid={testId}>
        <header
          className="float-head"
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return
            drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={move}
          onPointerUp={() => (drag.current = null)}
        >
          <h2 id={head}>{title}</h2>
          {ask && (
            <button className="small float-peek" onClick={() => setPeeking(true)}>
              Look at the table
            </button>
          )}
          {folded && (
            <button className="small" onClick={() => ((byHand.current = false), setFolded(false))}>
              Unfold
            </button>
          )}
          {!folded && !ask && onClose && (
            <button className="icon-btn" onClick={() => ((byHand.current = true), setFolded(true))} aria-label="Fold to the title" title="Fold to the title">
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path d="M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          )}
          {onClose && (
            <button className="icon-btn" onClick={onClose} aria-label="Close">
              <CloseIcon size={16} />
            </button>
          )}
        </header>
        {/* focusable, so a keyboard can scroll a long list in it */}
        <div className="float-body" tabIndex={0}>{children}</div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </div>
      {peeking && (
        <button className="float-back" onClick={() => setPeeking(false)} data-testid="float-back">
          Back to the choice
        </button>
      )}
    </>
  )
}

const TITLES = { deck: 'Deck list', hand: 'Hand', graveyard: 'Graveyard', sideboard: 'Sideboard', exile: 'Exile', command: 'Command zone', revealed: 'Revealed', lookedAt: 'Looked at', exileZone: 'Exile' }

/** A zone's cards laid out large enough to read. Opened from the counts on a player's panel or with a key. */
export function ZoneViewer() {
  const zone = useUi((s) => s.zone)
  const close = useUi((s) => s.openZone)
  const state = useStore((s) => s.game?.state)
  const prompt = useStore((s) => s.game?.prompt ?? null)
  const answerUuid = useStore((s) => s.answerUuid)
  const shown = useStore((s) => s.game?.shown)
  if (!zone || !state) return null
  if (zone.zone === 'deck') return <DeckList onClose={() => close(null)} />

  const player = state.players.find((p) => p.id === zone.playerId)
  let cards = [] as typeof state.hand
  let owner = player?.name ?? ''
  switch (zone.zone) {
    case 'graveyard':
      cards = player?.graveyard ?? []
      break
    case 'sideboard':
      cards = player?.sideboard ?? []
      break
    case 'exile':
      cards = player?.exile ?? []
      break
    case 'command':
      cards = player?.command ?? []
      break
    case 'hand':
      cards = (player && knownHand({ revealed: shown?.revealed ?? state.revealed, otherHands: state.otherHands }, player)) ?? []
      break
    case 'revealed':
      cards = state.revealed.find((g) => g.name === zone.name)?.cards ?? []
      owner = zoneTitle(zone.name ?? '')
      break
    case 'lookedAt':
      cards = state.lookedAt.find((g) => g.name === zone.name)?.cards ?? []
      owner = zoneTitle(zone.name ?? '')
      break
    case 'exileZone':
      cards = state.exileZones.find((g) => g.name === zone.name)?.cards ?? []
      owner = zoneTitle(zone.name ?? '')
      break
  }

  // a card is clickable when the engine says so: one of yours to play, or anyone's that a prompt asks to pick
  const pick = (card: (typeof cards)[number]) => cardInteraction(prompt, card, !!player?.you, state.step)

  return (
    // a window whose cards the prompt asks to pick stays above the info windows that open meanwhile (delve exiles card after card)
    <FloatingWindow title={`${owner}${owner ? ' · ' : ''}${TITLES[zone.zone]} (${cards.length})`} onClose={() => close(null)} raised={prompt?.type === 'GAME_TARGET' && cards.some((c) => pick(c))}>
      {cards.length === 0 ? (
        <p className="muted">Nothing here.</p>
      ) : (
        <div className="card-grid">
          {cards.map((card) => (
            <div key={card.id} className="grid-card">
              <CardTile
                card={card}
                width={150}
                highlight={pick(card)?.highlight}
                onClick={
                  pick(card)
                    ? () => {
                        // the cast goes on, the window would only hide the table
                        close(null)
                        void answerUuid(card.id)
                      }
                    : undefined
                }
              />
            </div>
          ))}
        </div>
      )}
    </FloatingWindow>
  )
}

/** The deck I play this game with, as a list sorted by name: what is in it, never the library's order. */
function DeckList({ onClose }: { onClose: () => void }) {
  const gameId = useStore((s) => s.game?.gameId)
  const rpc = useStore((s) => s.rpc)
  const [deck, setDeck] = useState<{ main: Card[]; sideboard: Card[] } | string | null>(null)
  useEffect(() => {
    let alive = true
    void rpc<{ main: Card[]; sideboard: Card[] }>('myDeck', { gameId }).then(
      (d) => alive && setDeck(d),
      (e: unknown) => alive && setDeck(e instanceof Error ? e.message : String(e)),
    )
    return () => void (alive = false)
  }, [rpc, gameId])
  useEffect(() => {
    if (typeof deck !== 'object' || !deck) return
    useHover.setState({ listed: [...deck.main, ...deck.sideboard] })
    return () => useHover.setState({ listed: null })
  }, [deck])
  const grid = (cards: Card[]) => (
    <div className="card-grid">
      {cards.map((card) => (
        <div key={card.id} className="grid-card">
          <CardTile card={card} width={150} />
        </div>
      ))}
    </div>
  )
  const count = typeof deck === 'object' && deck ? deck.main.length : null
  return (
    <FloatingWindow title={`Deck list${count === null ? '' : ` (${count})`}`} onClose={onClose} testId="deck-list">
      {deck === null ? (
        <p className="muted">Loading…</p>
      ) : typeof deck === 'string' ? (
        <p className="bad">{deck}</p>
      ) : (
        <>
          <p className="muted small-text">Sorted by name, not in library order.</p>
          {grid(deck.main)}
          {deck.sideboard.length > 0 && (
            <>
              <h3>Sideboard and commander ({deck.sideboard.length})</h3>
              {grid(deck.sideboard)}
            </>
          )}
        </>
      )}
    </FloatingWindow>
  )
}

/**
 * Cards the engine shows to everyone or to you alone (a revealed hand, Glasses of Urza, an exile zone with a name) open
 * in their own windows, like the original's. Close one and it stays closed until its cards change.
 */
export function AutoWindows() {
  const state = useStore((s) => s.game?.state)
  // kept past the update that showed them, the engine clears them with its next one
  const shown = useStore((s) => s.game?.shown)
  const prompt = useStore((s) => s.game?.prompt ?? null)
  const answerUuid = useStore((s) => s.answerUuid)
  const [closed, setClosed] = useState<Record<string, string>>({})
  if (!state) return null
  const groups = [
    // a hand played revealed is on the table every update: its owner's hand count opens it instead
    ...(shown?.revealed ?? state.revealed ?? []).filter((g) => !isRevealedHand(g)).map((g) => ({ kind: 'Revealed', g })),
    ...(shown?.lookedAt ?? state.lookedAt ?? []).map((g) => ({ kind: 'Looked at', g })),
    ...(state.exileZones ?? []).map((g) => ({ kind: 'Exile', g })),
    ...(state.companions ?? []).map((g) => ({ kind: 'Companion', g })),
  ].filter(({ g }) => g.cards.length > 0)
  // a card the open prompt can pick is clickable here, as it is in the original's windows
  const targets = new Set(prompt?.type === 'GAME_TARGET' ? (prompt.event.targets ?? []) : [])
  return (
    <>
      {groups.map(({ kind, g }, i) => {
        const key = `${kind}|${g.name}`
        const signature = g.cards.map((c) => c.id).join(',')
        if (closed[key] === signature) return null
        return (
          <FloatingWindow key={key} foldOn={state.turn} at={i} title={`${zoneTitle(g.name)} · ${kind} (${g.cards.length})`} start={{ x: 120 + i * 36, y: 70 + i * 36 }} testId="info-window" place={key} onClose={() => setClosed({ ...closed, [key]: signature })}>
            <div className="card-grid">
              {g.cards.map((card) => (
                <div key={card.id} className="grid-card">
                  <CardTile card={card} width={150} highlight={targets.has(card.id) ? 'target' : null} onClick={targets.has(card.id) ? () => void answerUuid(card.id) : undefined} />
                </div>
              ))}
            </div>
          </FloatingWindow>
        )
      })}
    </>
  )
}

/** What the list says about a permanent: only what the table shows everyone, never the face of a face-down card. */
function boardLabel(c: Card) {
  const stats = [
    c.faceDown ? 'face down' : '',
    c.token ? 'token' : '',
    c.permanent?.tapped ? 'tapped' : '',
    c.types.includes('Creature') && c.power !== '' && c.power != null ? `${c.power}/${c.toughness}` : '',
    c.loyalty ? `loyalty ${c.loyalty}` : '',
    c.defense ? `defense ${c.defense}` : '',
    ...(c.counters ?? []).map((n) => `${n.count} ${n.name}`),
  ].filter(Boolean)
  return { name: c.faceDown ? 'Face-down card' : c.name, stats: stats.join(', ') }
}

/**
 * The 3D table's permanents as a keyboard list, grouped by controller: Tab or the arrow keys move through them, focus shows
 * the card large, and Enter does what a click on the table does. The click reads the game again, so a card that left or a
 * prompt that moved on sends nothing.
 */
export function BoardList({ onClose }: { onClose: () => void }) {
  const state = useStore((s) => s.game?.state)
  const prompt = useStore((s) => s.game?.prompt ?? null)
  const setHover = useHover((s) => s.setHover)
  // a card focused when the window closes would keep its preview open
  useEffect(() => () => setHover(null), [setHover])
  if (!state) return null
  const use = (id: string) => {
    const now = useStore.getState().game
    const owner = now?.state?.players.find((p) => p.battlefield.some((c) => c.id === id))
    const card = owner?.battlefield.find((c) => c.id === id)
    const it = card && cardInteraction(now?.prompt ?? null, card, !!owner?.you, now?.state?.step ?? null)
    if (it) void useStore.getState().answerUuid(it.uuid)
  }
  const move = (e: ReactKeyboardEvent<HTMLElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const all = [...(e.currentTarget.closest('.board-list')?.querySelectorAll<HTMLElement>('.board-item') ?? [])]
    const at = all.indexOf(e.target as HTMLElement)
    all[Math.max(0, Math.min(all.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus()
    e.preventDefault()
  }
  return (
    <FloatingWindow title="Board" onClose={onClose} testId="board-list" start={{ x: 24, y: 90 }}>
      <div className="board-list" onKeyDown={move}>
        {seatOrder(state.players).map((p) => (
          <section key={p.id} aria-label={`${p.name}'s permanents`}>
            <h3>
              {p.name} ({p.battlefield.length})
            </h3>
            {p.battlefield.length === 0 ? (
              <p className="muted">No permanents.</p>
            ) : (
              <ul>
                {p.battlefield.map((c) => {
                  const it = cardInteraction(prompt, c, p.you, state.step)
                  const { name, stats } = boardLabel(c)
                  const verb = it?.highlight && VERB[it.highlight] ? `${VERB[it.highlight]}: ` : ''
                  return (
                    <li key={c.id}>
                      <button
                        className={`board-item ${it ? `hl-${it.highlight}` : ''}`}
                        data-testid="board-item"
                        data-card-id={c.id}
                        aria-disabled={!it || undefined}
                        onClick={() => use(c.id)}
                        onFocus={() => setHover(c.id)}
                        onBlur={() => setHover(null)}
                      >
                        {verb && <span className="board-verb">{verb}</span>}
                        <span className="board-name">{name}</span>
                        {stats && <span className="muted"> · {stats}</span>}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        ))}
      </div>
    </FloatingWindow>
  )
}
