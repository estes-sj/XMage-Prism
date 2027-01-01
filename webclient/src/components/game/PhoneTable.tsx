import { LayoutSelect, ViewToggle } from './LayoutSelect'
import { useWakeLock } from '../../lib/useWakeLock'
import { useAsking, useDock, useSeatLook } from '../../lib/seatLook'
import { seasonOf } from '../../lib/season'
import { useSettings } from '../../lib/useSettings'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type TouchEvent as ReactTouchEvent } from 'react'
import type { Card, Player } from '../../protocol/messages'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { useHover } from '../../lib/hover'
import { useSeatColor } from '../../lib/seats'
import { Rich } from '../../lib/richText'
import { CardTile, type Highlight } from '../CardTile'
import { GearIcon } from '../icons'
import { cardsMove } from './ArrowsOverlay'
import { Battlefield } from './Battlefield'
import { GameMenu } from './GameMenu'
import { LogPanel } from './LogPanel'
import { SplitBar, splitRows } from './SplitBar'
import { PlayerPanel } from './PlayerPanel'
import { useGrow } from '../../lib/useGrow'
import { PhoneFan } from './PhoneFan'
import { PromptBar } from './PromptBar'
import { Opening, openingKind } from './Opening'
import { ReplayBar } from './ReplayBar'
import { SkipBar } from './SkipBar'
import { StackPanel } from './StackPanel'
import { stepLabel } from './interaction'

type Interaction = (card: Card) => { highlight: Highlight; uuid: string } | null

interface Props {
  /** the Compact layout on a screen that has room for the others */
  desk: boolean
  me: Player
  opponents: Player[]
  everyone: Player[]
  combat: { attackers: Set<string>; blockers: Set<string> }
  mine: Interaction
  theirs: Interaction
  /** the hand shown along the bottom: yours, or one shown to a spectator */
  hand: Card[]
  handInteraction: Interaction
  /** in a pod, the opponent whose board is in front, or null for every board */
  front: Player | null
  pick: (id: string) => void
}

// on a phone neither half has room for a whole card anybody can read: both sides are tiles, not one of each
const PHONE_TILES = 130

/** the windows folded away wait here as buttons */
const foldsPlace = (top: HTMLElement | null) => useDock.setState({ top })

/**
 * The game on a phone held sideways (useShortScreen): no panels round the table. Opponents in a strip along the top
 * (tabs in a pod), the boards across the whole width, your box, the hand as a fan and one action area along the bottom.
 * Tapping the fan raises the whole hand; the stack floats over the table while something is on it.
 */
export function PhoneTable({ me, opponents, everyone, combat, mine, theirs, hand, handInteraction, front, pick, desk }: Props) {
  const game = useStore((s) => s.game)!
  const state = game.state!
  const stopWatching = useStore((s) => s.stopWatching)
  const setSettingsOpen = useUi((s) => s.setSettingsOpen)
  const setHandWindow = useUi((s) => s.setHandWindow)
  const seatColor = useSeatColor()
  const seatLook = useSeatLook()
  const season = useSettings((s) => (s.ui.seasonal ? seasonOf() : ''))
  useWakeLock(!game.over && !game.replay)
  const [log, setLog] = useState(false)
  // a swipe across the opponents' half looks at the next board
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const turnTo = (by: number) => {
    const at = front ? opponents.indexOf(front) : by > 0 ? -1 : opponents.length
    const to = opponents[(at + by + opponents.length) % opponents.length]
    if (to) pick(to.id)
  }
  const split = useSettings((s) => s.ui.boardSplit)
  // every board as small tiles, yours too: the grid button, or a pinch; a tap on one brings it forward
  const [podOpen, setPodOpen] = useState(false)
  const pod = podOpen && opponents.length > 1
  const pinch = useRef(0)
  const spread = (e: ReactTouchEvent) => (e.touches.length === 2 ? Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) : 0)
  const [stops, setStops] = useState(false)
  // a skip running (to the next turn, or the client's own Skip stack): arrows run into the button
  const passing = useStore((s) => !!s.game?.state?.players.find((p) => p.you)?.passed)
  const resolving = useUi((s) => s.resolveUntil !== null)
  const skipping = passing || resolving
  const stopsRef = useRef<HTMLDivElement>(null)
  // a tap anywhere else closes the stops
  useEffect(() => {
    if (!stops) return
    const away = (e: PointerEvent) => !stopsRef.current?.contains(e.target as Node) && setStops(false)
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [stops])

  const shown = pod ? opponents : opponents.length > 1 ? (front ? [front] : opponents) : opponents
  const active = everyone.find((p) => p.id === state.activePlayerId)
  const myTurn = me.you && me.active && !me.left
  const seat = (p: Player) => ({ '--seat': seatColor(p.id), ...seatLook(p).css }) as CSSProperties

  return (
    <>
      <header className={`ph-top ${myTurn ? 'my-turn' : ''}`}>
        <GameMenu />
        <div className="ph-opps" role="group" aria-label="Opponents">
          {opponents.map((o) => (
            <div key={o.id} className={`ph-opp ${opponents.length > 1 && !pod && front?.id === o.id ? 'on' : ''}`} style={seat(o)}>
              <PlayerPanel player={o} everyone={everyone} focus={opponents.length > 1 ? { on: front?.id === o.id, toggle: () => pick(front?.id === o.id ? 'all' : o.id) } : undefined} />
            </div>
          ))}
        </div>
        <div className="ph-turn" data-testid="turn">
          Turn {state.turn} · <b>{active ? stepLabel(state.step) : 'Opening hands'}</b>
          {active && !active.you && <span className="sr-only"> · {active.name}’s turn</span>}
        </div>
        <span className="ph-folds" ref={foldsPlace} />
        {opponents.length > 1 && (
          <button className={`ph-icon ${pod ? 'on' : ''}`} aria-label="See every board" aria-pressed={pod} onClick={() => setPodOpen(!pod)} data-testid="ph-pod">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            </svg>
          </button>
        )}
        {/* chosen on a larger screen: the way back to the other layouts */}
        {desk && <LayoutSelect />}
        {desk && <ViewToggle />}
        <button className={`ph-icon ${log ? 'on' : ''}`} aria-label="Log and chat" aria-expanded={log} onClick={() => setLog(!log)} data-testid="ph-log">
          <LogIcon />
        </button>
        <button className="ph-icon" aria-label="Settings" onClick={() => setSettingsOpen(true)} data-testid="settings-button">
          <GearIcon size={17} />
        </button>
      </header>

      <main
        className={`ph-boards ${pod ? 'pod' : shown.length > 1 ? 'all' : ''}`}
        data-season={season || undefined}
        style={split && !pod ? splitRows(split) : undefined}
        onTouchStart={(e) => (pinch.current = spread(e))}
        onTouchMove={(e) => {
          const now = spread(e)
          if (!now || !pinch.current || Math.abs(now - pinch.current) < 60) return
          setPodOpen(now < pinch.current)
          pinch.current = 0
        }}
      >
        <div
          className="ph-theirs"
          style={{ '--n': shown.length } as CSSProperties}
          onTouchStart={(e) => (swipe.current = opponents.length > 1 && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null)}
          onTouchEnd={(e) => {
            const from = swipe.current
            swipe.current = null
            const t = e.changedTouches[0]
            if (!from || !t) return
            const dx = t.clientX - from.x
            if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(t.clientY - from.y)) turnTo(dx < 0 ? 1 : -1)
          }}
        >
          {shown.map((o) => (
            <section key={o.id} className="seat theirs" data-testid="seat-theirs" style={seat(o)} data-mat={seatLook(o).look.mat || undefined} data-turn={o.active && !o.left ? `${o.name}’s turn` : undefined}>
              <Battlefield player={o} top compact tilesUnder={PHONE_TILES} fill={split > 0} attackers={combat.attackers} blockers={combat.blockers} interaction={theirs} />
              {pod && <PodTap player={o} go={() => (setPodOpen(false), pick(o.id))} />}
            </section>
          ))}
        </div>
        <section className="seat mine" data-testid="seat-mine" style={seat(me)} data-mat={seatLook(me).look.mat || undefined} data-turn={me.active && !me.left ? 'Your turn' : undefined}>
          {!pod && <SplitBar />}
          <Battlefield player={me} top={false} compact tilesUnder={PHONE_TILES} fill={split > 0} attackers={combat.attackers} blockers={combat.blockers} interaction={mine} />
          {pod && <PodTap player={me} go={() => setPodOpen(false)} />}
        </section>
        <Opening />
      </main>

      <footer className={`ph-bottom ${myTurn ? 'my-turn' : ''}`}>
        <div className="ph-me" style={seat(me)}>
          {myTurn && <b className="ph-mine" data-testid="ph-mine">Your turn</b>}
          <PlayerPanel player={me} everyone={everyone} />
        </div>
        <PhoneFan hand={hand} count={me.handCount} interaction={handInteraction} raise={() => setHandWindow(true)} />
        <div className="ph-act">
          {game.replay ? (
            <ReplayBar />
          ) : game.watching ? (
            <div className="prompt waiting" data-testid="watching-bar">
              <div className="prompt-title">{game.info ? <Rich html={game.info} /> : 'You are watching this game'}</div>
              <div className="prompt-buttons">
                <button onClick={() => void stopWatching()} data-testid="stop-watching">
                  Stop watching
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="ph-stops" ref={stopsRef} hidden={!!openingKind(game.prompt)}>
                <button className={`ph-icon round ${stops ? 'on' : ''} ${skipping ? 'skipping' : ''}`} aria-label="Stops: skip ahead" aria-expanded={stops} onClick={() => setStops(!stops)} data-testid="ph-stops">
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <path d="M5 5l8 7-8 7zM13 5l8 7-8 7z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                  </svg>
                </button>
                {stops && (
                  <div className="ph-stops-menu" onClick={(e) => (e.target as HTMLElement).closest('.skip-menu .skip-btn, .skip-bar > .skip-btn') && setStops(false)}>
                    <SkipBar />
                  </div>
                )}
              </div>
              <PromptBar />
            </>
          )}
        </div>
      </footer>

      <FloatingStack />
      {log && <LogSheet close={() => setLog(false)} />}
    </>
  )
}

/** Over a board of the whole pod: whose it is and their life; a tap brings it forward. */
function PodTap({ player, go }: { player: Player; go: () => void }) {
  return (
    <button className="ph-pod-tap" onClick={go} aria-label={`Bring ${player.you ? 'your' : `${player.name}’s`} board forward`} data-testid="ph-pod-tap">
      <b>{player.you ? 'You' : player.name}</b> <span>{player.left ? 'out' : player.life}</span>
    </button>
  )
}

/** The stack over the table where there is no side column: a slim strip, or a box to drag about once it is opened. */
export function FloatingStack() {
  const game = useStore((s) => s.game)
  // the stack is a slim strip until it is pressed, or until the question is about something on it
  const [stackOpen, setStackOpen] = useState(false)
  const stack = game?.state?.stack ?? []
  const asked = !!game?.prompt?.event.targets?.some((id) => stack.some((c) => c.id === id))
  const unfolded = stackOpen || asked
  // the sheet that asks for the top spell shows it already
  const asking = useAsking((s) => s.card)
  useEffect(() => {
    if (!stack.length) setStackOpen(false)
  }, [stack.length])
  // where the stack box was dragged to, from its place in the corner; kept for the rest of the game
  const [stackAt, setStackAt] = useState({ x: 0, y: 0 })
  const stackDrag = useRef<{ px: number; py: number; x: number; y: number; box: DOMRect } | null>(null)
  const stackBox = useRef<HTMLDivElement>(null)
  // a dragged box that grew (unfolded, a new spell) past the bottom of the screen moves back up
  useLayoutEffect(() => {
    const r = stackBox.current?.getBoundingClientRect()
    if (r && stackAt.y > 0 && r.bottom > innerHeight) setStackAt((at) => ({ ...at, y: Math.max(0, at.y - (r.bottom - innerHeight)) }))
  })
  // its arrows follow it when it opens, folds or is dragged
  useEffect(() => cardsMove(250), [unfolded, stackAt])
  return (
    <>
      {stack.length > 0 && !unfolded && stack[0].id !== asking && <StackStrip stack={stack} open={() => setStackOpen(true)} />}
      {stack.length > 0 && unfolded && (
        <div
          ref={stackBox}
          className="ph-stack"
          style={{ translate: `${stackAt.x}px ${stackAt.y}px` }}
          onClick={showWhole}
          // drag by the title, anywhere on the screen
          onPointerDown={(e) => {
            const t = e.target as HTMLElement
            if (!t.closest('.panel-title') || t.closest('button, input, select')) return
            stackDrag.current = { px: e.clientX, py: e.clientY, ...stackAt, box: e.currentTarget.getBoundingClientRect() }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            const d = stackDrag.current
            if (!d) return
            // the whole box stays on screen
            const dx = Math.min(Math.max(e.clientX - d.px, -d.box.left), innerWidth - d.box.right)
            const dy = Math.min(Math.max(e.clientY - d.py, -d.box.top), Math.max(0, innerHeight - d.box.bottom))
            setStackAt({ x: d.x + dx, y: d.y + dy })
          }}
          onPointerUp={() => (stackDrag.current = null)}
          onPointerCancel={() => (stackDrag.current = null)}
        >
          {!asked && <button className="ph-stack-fold" aria-label="Fold the stack" onClick={() => setStackOpen(false)} data-testid="ph-stack-fold" />}
          <StackPanel onShow={() => setStackOpen(false)} />
        </div>
      )}
    </>
  )
}

/** The log and chat as a sheet over the table, where there is no side column. */
export function LogSheet({ close }: { close: () => void }) {
  return (
    <aside className="ph-log" aria-label="Log and chat">
      <button className="ph-icon ph-log-close" aria-label="Close the log" onClick={close}>
        ×
      </button>
      <LogPanel />
    </aside>
  )
}

export const LogIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M5 5h14v10H9l-4 4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
)

/** The stack as one line: what resolves next, what it aims at, and how many wait under it. A press opens it. */
function StackStrip({ stack, open }: { stack: Card[]; open: () => void }) {
  const players = useStore((s) => s.game?.state?.players) ?? []
  const top = stack[0]
  const name = top.source?.name ?? (top.name || 'Ability')
  const aims = (top.targets ?? []).flatMap((id) => {
    const p = players.find((o) => o.id === id)
    const at = p ? (p.you ? 'you' : p.name) : [...players.flatMap((o) => o.battlefield), ...stack].find((c) => c.id === id)?.name
    return at ? [at] : []
  })
  const strip = useRef<HTMLButtonElement>(null)
  useGrow(strip, `${top.id} ${stack.length}`)
  return (
    <button ref={strip} className="ph-strip" data-stack-id={top.id} onClick={open} data-testid="ph-strip">
      <span className="sr-only">Open the stack: </span>
      <span className="stack-art" aria-hidden="true">
        <CardTile card={top} width={30} />
      </span>
      <b>{name}</b>
      {aims.length > 0 && <span className="aims">to {aims.join(', ')}</span>}
      {stack.length > 1 && (
        <span className="more">
          +{stack.length - 1}
          <span className="sr-only"> more</span>
        </span>
      )}
    </button>
  )
}

/** A tap on a spell on the stack shows the whole card, until the next tap anywhere, which does nothing else. */
function showWhole(e: MouseEvent) {
  const t = e.target as Element
  const card = t.closest<HTMLElement>('[data-card-id]')
  if (!card || t.closest('.pickable, button')) return
  useHover.getState().setHover(card.dataset.cardId ?? null)
  useHover.getState().setZoom(true)
  setTimeout(() =>
    document.addEventListener(
      'click',
      (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        useHover.getState().setZoom(false)
      },
      { capture: true, once: true },
    ),
  )
}
