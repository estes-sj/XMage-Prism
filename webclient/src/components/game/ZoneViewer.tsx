import { deckLeft, landChance } from '../../lib/deckLeft'
import { isPlainExile, zoneTitle } from '../../lib/exileZone'
import { useEffect, useMemo, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { useSettings } from '../../lib/useSettings'
import { isRevealedHand, knownHand } from '../../lib/knownHand'
import { availableMana, manaOf } from '../../lib/openMana'
import { OpenMana } from './OpenMana'
import { CardTile, VERB } from '../CardTile'
import { cardInteraction } from './interaction'
import { CloseIcon } from '../icons'
import type { Card } from '../../protocol/dto'
import { useHover } from '../../lib/hover'
import { createPortal } from 'react-dom'
import { useAsking, useDock } from '../../lib/seatLook'
import { seatOrder } from './table3d/seats'

// where each window was last dragged to, so a window opens again where it was closed (for this page load)
const lastPlace = new Map<string, { x: number; y: number }>()
// the windows dragged out of the side column, which open floating from then on
const loose = new Set<string>()
// the whole title bar, with its Close, stays on the screen: a window wider than the screen keeps its left edge
const clamp = (x: number, y: number, w = 120) => ({ x: Math.max(0, Math.min(x, window.innerWidth - w)), y: Math.min(Math.max(y, 0), window.innerHeight - 44) })

/** Like the original client's zone windows: no backdrop, the table stays live, drag it by the title bar. */
export function FloatingWindow({ title, onClose, children, footer, start = { x: 80, y: 80 }, testId = 'zone-viewer', place = testId, raised = false, foldOn, parts = 1, at = 0, tab }: { /** how many piles it holds: with one more it comes to the front again */ parts?: number; /** what its tab beside the log says; without it the window always floats */ tab?: string; /** folds to its title when this changes, such as the turn */ foldOn?: number; /** its place among windows folded together */ at?: number;  title: ReactNode; /** omit for a window that must be answered */ onClose?: () => void; children: ReactNode; footer?: ReactNode; start?: { x: number; y: number }; testId?: string; place?: string; raised?: boolean }) {
  const [pos, setPos] = useState(() => {
    const last = lastPlace.get(place)
    // the first time, the whole window on the screen (a phone is narrower than start.x plus the window's 70vw); a window
    // dragged before keeps its place, even partly off the screen
    return last ? clamp(last.x, last.y) : { x: Math.max(0, Math.min(start.x, window.innerWidth - Math.min(760, window.innerWidth * 0.7) - 8)), y: start.y }
  })
  /** where a press on its tab began: pulled away from there, it floats */
  const pull = useRef<{ x: number; y: number } | null>(null)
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
  // beside the log where there is a side column, until it is dragged out
  const dock = useDock()
  const [free, setFree] = useState(() => !tab || loose.has(place))
  const docked = !free && !!dock.body && !!dock.tabs
  useEffect(() => {
    if (!docked) return
    // it comes to the front, unless somebody is writing in the chat
    const writing = document.activeElement instanceof HTMLInputElement && !!document.activeElement.closest('.log-panel')
    useDock.setState((s) => ({ open: [...s.open, place], shown: writing ? s.shown : place }))
    return () => useDock.setState((s) => ({ open: s.open.filter((p) => p !== place), shown: s.shown === place ? null : s.shown }))
  }, [docked, place])
  const had = useRef(parts)
  useEffect(() => {
    const more = parts > had.current
    had.current = parts
    if (!more) return
    setFolded(byHand.current)
    if (docked && !(document.activeElement instanceof HTMLInputElement && document.activeElement.closest('.log-panel'))) useDock.setState({ shown: place })
  }, [parts, docked, place])
  // a turn later the log is back in front
  const cameOn = useRef(foldOn)
  useEffect(() => {
    if (cameOn.current === foldOn) return
    cameOn.current = foldOn
    useDock.setState((s) => (s.shown === place ? { shown: null } : s))
  }, [foldOn, place])
  /** follows the pointer until it lets go, wherever it is */
  const dragOn = (dx: number, dy: number) => {
    const follow = (e: globalThis.PointerEvent) => {
      const next = clamp(e.clientX - dx, e.clientY - dy, width())
      lastPlace.set(place, next)
      setPos(next)
    }
    const stop = () => {
      window.removeEventListener('pointermove', follow)
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('pointercancel', stop)
    }
    window.addEventListener('pointermove', follow)
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
  }
  // folded, it waits in the free corner of your own board instead of over somebody's panel
  const [shelf, setShelf] = useState<{ x: number; y: number } | null>(null)
  const layout = useSettings((s) => s.ui.boardLayout)
  useLayoutEffect(() => {
    const board = folded ? document.querySelector('.seat.mine .battlefield') : null
    if (!board) return setShelf(null)
    const put = () => {
      const r = board.getBoundingClientRect()
      setShelf(r.width ? { x: Math.max(0, Math.min(r.left + 8, window.innerWidth - width() - 8)), y: r.top + 8 + at * 38 } : null)
    }
    put()
    // the boards share the height anew as they fill
    const size = new ResizeObserver(put)
    size.observe(board)
    return () => size.disconnect()
  }, [folded, at, layout])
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
  const floatAt = (x: number, y: number) => {
    loose.add(place)
    const next = clamp(x, y)
    lastPlace.set(place, next)
    setPos(next)
    setFree(true)
  }
  if (docked) {
    const shown = dock.shown === place
    return (
      <>
        {createPortal(
            <button
              role="tab"
              className={`dock-tab ${shown ? 'on' : ''}`}
              ref={shown ? inSight : undefined}
              aria-selected={shown}
              title="Drag it out to a window of its own"
              onClick={() => useDock.setState({ shown: place })}
              onPointerDown={(e) => {
                pull.current = { x: e.clientX, y: e.clientY }
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerUp={() => (pull.current = null)}
              onPointerMove={(e) => {
                if (!pull.current || Math.hypot(e.clientX - pull.current.x, e.clientY - pull.current.y) < 14) return
                pull.current = null
                floatAt(e.clientX - 80, e.clientY - 12)
                dragOn(80, 12)
              }}
              data-testid="dock-tab"
            >
              {tab}
            </button>,
          dock.tabs!,
        )}
        {shown &&
          createPortal(
            <div className={`dock-win ${raised ? 'raised' : ''}`} role="tabpanel" aria-labelledby={head} data-testid={testId}>
              <header>
                <h2 id={head}>{title}</h2>
                <button className="small" onClick={() => floatAt(window.innerWidth / 2 - 300, 90)} title="Show it in a window over the table" data-testid="dock-float">
                  Float
                </button>
                {onClose && (
                  <button className="icon-btn" onClick={onClose} aria-label={`Close ${tab}`}>
                    <CloseIcon size={14} />
                  </button>
                )}
              </header>
              {children}
            </div>,
            dock.body!,
          )}
      </>
    )
  }
  // on a phone it folds into the top line, clear of the cards (F2)
  if (folded && dock.top)
    return createPortal(
      <button className="ph-icon ph-folded" onClick={() => ((byHand.current = false), setFolded(false))} aria-label={`Open ${tab ?? 'the window'} again`} data-testid={testId}>
        <CardsIcon />
      </button>,
      dock.top,
    )
  return (
    <>
      <div ref={win} className={`float-win ${raised ? 'raised' : ''} ${folded ? 'folded' : ''}`} style={{ left: (shelf ?? pos).x, top: (shelf ?? pos).y }} role="dialog" aria-labelledby={head} data-testid={testId}>
        <header
          className="float-head"
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return
            dragOn(e.clientX - pos.x, e.clientY - pos.y)
          }}
        >
          <h2 id={head}>{title}</h2>
          {folded && (
            <button className="small" onClick={() => ((byHand.current = false), setFolded(false))}>
              Open
            </button>
          )}
          {tab && dock.body && (
            <button className="small" onClick={() => (loose.delete(place), setFree(false))} title="Put it beside the log" data-testid="dock-back">
              To the side
            </button>
          )}
          {!folded && onClose && (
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
    </>
  )
}

/** the open tab is never the one cut off by the edge */
const inSight = (tab: HTMLButtonElement | null) => tab?.scrollIntoView({ block: 'nearest', inline: 'nearest' })

const CardsIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M9 6h10v14H9zM6 17H5V3h10v1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
)

const TITLES = { deck: 'Deck list', library: 'Top of the library', hand: 'Hand', graveyard: 'Graveyard', sideboard: 'Sideboard', exile: 'Exile', command: 'Command zone', revealed: 'Revealed', lookedAt: 'Looked at', exileZone: 'Exile', mana: 'Lands and mana' }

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
    case 'library':
      cards = player?.topCard ? [player.topCard] : []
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
    case 'mana':
      // the ones that can still pay first
      cards = (player?.battlefield ?? []).filter((c) => c.types.includes('Land') || manaOf(c)).sort((a, b) => +!!a.permanent?.tapped - +!!b.permanent?.tapped || +b.types.includes('Land') - +a.types.includes('Land'))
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
    <FloatingWindow title={`${owner}${owner ? ' · ' : ''}${TITLES[zone.zone]} (${cards.length})`} onClose={() => close(null)} tab={TITLES[zone.zone]} raised={prompt?.type === 'GAME_TARGET' && cards.some((c) => pick(c))}>
      {cards.length === 0 ? (
        <p className="muted">Nothing here.</p>
      ) : (
        <>
        {zone.zone === 'mana' && (
          <p className="open-mana">
            Can make now: <OpenMana mana={availableMana(player?.battlefield ?? [])} />
          </p>
        )}
        <div className={`card-grid ${zone.zone === 'mana' ? 'mana-grid' : ''}`}>
          {cards.map((card) => (
            <div key={card.id} className="grid-card">
              <CardTile
                card={card}
                width={zone.zone === 'mana' ? 100 : 150}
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
        </>
      )}
    </FloatingWindow>
  )
}

/** The deck I play this game with, sorted by name: what is in it and how much of it I have not seen yet, never the library's order. */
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
  const state = useStore((s) => s.game?.state)
  const rows = useMemo(() => (deck && typeof deck === 'object' && state ? deckLeft(deck.main, state) : []), [deck, state])
  const chance = landChance(rows)
  const library = state?.players.find((p) => p.you)?.libraryCount
  const count = typeof deck === 'object' && deck ? deck.main.length : null
  return (
    <FloatingWindow title={`Deck list${count === null ? '' : ` (${count})`}`} onClose={onClose} testId="deck-list">
      {deck === null ? (
        <p className="muted">Loading…</p>
      ) : typeof deck === 'string' ? (
        <p className="bad">{deck}</p>
      ) : (
        <>
          <p className="deck-odds" data-testid="deck-odds">
            <b>{library}</b> in your library
            {chance !== null && (
              <>
                {' · '}
                <b>{rows.reduce((n, r) => n + (r.card.types.includes('Land') ? r.left : 0), 0)}</b> lands · <b>{chance}%</b> for a land on the next draw
              </>
            )}
          </p>
          <p className="muted small-text">Sorted by name, not in library order. Counted from the cards you have seen.</p>
          <div className="card-grid">
            {rows.map(({ card, all, left }) => (
              <div key={card.id} className={`grid-card deck-left ${left ? '' : 'none'}`}>
                <CardTile card={card} width={150} />
                <span>{all === 1 ? (left ? 'In the library' : 'Seen') : `${left} of ${all} left`}</span>
              </div>
            ))}
          </div>
          {deck.sideboard.length > 0 && (
            <>
              <h3>Sideboard and commander ({deck.sideboard.length})</h3>
              <div className="card-grid">
                {deck.sideboard.map((card) => (
                  <div key={card.id} className="grid-card">
                    <CardTile card={card} width={150} />
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </FloatingWindow>
  )
}

/**
 * Cards the engine shows to everyone or to you alone (a revealed hand, Glasses of Urza, an exile zone with a name) open
 * in a window for each kind: several exile zones are piles in one window, so they do not crowd the log out of its tabs.
 * Close one and its piles stay closed until their cards change.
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
    ...(state.exileZones ?? []).filter((g) => !isPlainExile(g)).map((g) => ({ kind: 'Exile', g })),
    ...(state.companions ?? []).map((g) => ({ kind: 'Companion', g })),
  ]
    .map(({ kind, g }) => ({ kind, g, key: `${kind}|${g.name}`, signature: g.cards.map((c) => c.id).join(',') }))
    .filter(({ g, key, signature }) => g.cards.length > 0 && closed[key] !== signature)
  const kinds = [...new Set(groups.map((p) => p.kind))]
  // a card the open prompt can pick or play is clickable here, as it is in the original's windows. A looked-at card stays
  // from an earlier update, so the game's own list says whether it can be played now (Realmwalker, Bolas's Citadel)
  const pick = (card: Card) => cardInteraction(prompt, { ...card, playable: !!state.playable?.includes(card.id) }, false, state.step)
  return (
    <>
      {kinds.map((kind, i) => {
        const piles = groups.filter((p) => p.kind === kind)
        const count = piles.reduce((n, p) => n + p.g.cards.length, 0)
        return (
          <FloatingWindow key={kind} foldOn={state.turn} at={i} parts={piles.length} title={piles.length > 1 ? `${kind} (${count})` : `${zoneTitle(piles[0].g.name)} · ${kind} (${count})`} start={{ x: 70 + i * 36, y: 84 + i * 36 }} testId="info-window" tab={kind} place={kind} onClose={() => setClosed({ ...closed, ...Object.fromEntries(piles.map((p) => [p.key, p.signature])) })}>
            {piles.map(({ g, key }) => (
              <section key={key} className="info-pile">
                {piles.length > 1 && <h3>{zoneTitle(g.name)} ({g.cards.length})</h3>}
                <div className="card-grid">
                  {g.cards.map((card) => (
                    <div key={card.id} className="grid-card">
                      <CardTile card={card} width={150} highlight={pick(card)?.highlight} onClick={pick(card) ? () => void answerUuid(card.id) : undefined} />
                    </div>
                  ))}
                </div>
              </section>
            ))}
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
