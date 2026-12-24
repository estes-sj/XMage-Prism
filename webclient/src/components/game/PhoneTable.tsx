import { useWakeLock } from '../../lib/useWakeLock'
import { useAsking, useDock, useSeatLook } from '../../lib/seatLook'
import { seasonOf } from '../../lib/season'
import { useSettings } from '../../lib/useSettings'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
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
import { PhoneFan } from './PhoneFan'
import { PromptBar } from './PromptBar'
import { Opening, openingKind } from './Opening'
import { ReplayBar } from './ReplayBar'
import { SkipBar } from './SkipBar'
import { StackPanel } from './StackPanel'
import { stepLabel } from './interaction'

type Interaction = (card: Card) => { highlight: Highlight; uuid: string } | null

interface Props {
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

/** the windows folded away wait here as buttons */
const foldsPlace = (top: HTMLElement | null) => useDock.setState({ top })

/**
 * The game on a phone held sideways (useShortScreen): no panels round the table. Opponents in a strip along the top
 * (tabs in a pod), the boards across the whole width, your box, the hand as a fan and one action area along the bottom.
 * Tapping the fan raises the whole hand; the stack floats over the table while something is on it.
 */
export function PhoneTable({ me, opponents, everyone, combat, mine, theirs, hand, handInteraction, front, pick }: Props) {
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

  const shown = opponents.length > 1 ? (front ? [front] : opponents) : opponents
  const active = everyone.find((p) => p.id === state.activePlayerId)
  const seat = (p: Player) => ({ '--seat': seatColor(p.id), ...seatLook(p).css }) as CSSProperties

  return (
    <>
      <header className="ph-top">
        <GameMenu />
        <div className="ph-opps" role={opponents.length > 1 ? 'tablist' : undefined} aria-label="Opponents">
          {opponents.map((o) => (
            <div key={o.id} className={`ph-opp ${opponents.length > 1 && front?.id === o.id ? 'on' : ''}`} style={seat(o)}>
              <PlayerPanel player={o} everyone={everyone} focus={opponents.length > 1 ? { on: front?.id === o.id, toggle: () => pick(front?.id === o.id ? 'all' : o.id) } : undefined} />
            </div>
          ))}
        </div>
        <div className="ph-turn" data-testid="turn">
          Turn {state.turn} · <b>{active ? stepLabel(state.step) : 'Opening hands'}</b>
          {active && !active.you && <span className="sr-only"> · {active.name}’s turn</span>}
        </div>
        <span className="ph-folds" ref={foldsPlace} />
        <button className={`ph-icon ${log ? 'on' : ''}`} aria-label="Log and chat" aria-expanded={log} onClick={() => setLog(!log)} data-testid="ph-log">
          <LogIcon />
        </button>
        <button className="ph-icon" aria-label="Settings" onClick={() => setSettingsOpen(true)} data-testid="settings-button">
          <GearIcon size={17} />
        </button>
      </header>

      <main className={`ph-boards ${shown.length > 1 ? 'all' : ''}`} data-season={season || undefined} style={split ? splitRows(split) : undefined}>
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
              <Battlefield player={o} top compact fill={split > 0} attackers={combat.attackers} blockers={combat.blockers} interaction={theirs} />
            </section>
          ))}
        </div>
        <section className="seat mine" data-testid="seat-mine" style={seat(me)} data-mat={seatLook(me).look.mat || undefined} data-turn={me.active && !me.left ? 'Your turn' : undefined}>
          <SplitBar />
          <Battlefield player={me} top={false} compact fill={split > 0} attackers={combat.attackers} blockers={combat.blockers} interaction={mine} />
        </section>
        <Opening />
      </main>

      <footer className="ph-bottom">
        <div className="ph-me" style={seat(me)}>
          <PlayerPanel player={me} everyone={everyone} />
        </div>
        <PhoneFan hand={hand} interaction={handInteraction} raise={() => setHandWindow(true)} />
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
          <StackPanel />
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
  return (
    <button className="ph-strip" data-stack-id={top.id} aria-label={`On the stack: ${name}${aims.length ? `, aimed at ${aims.join(', ')}` : ''}. ${stack.length} in all. Open the stack`} onClick={open} data-testid="ph-strip">
      <span className="stack-art">
        <CardTile card={top} width={30} />
      </span>
      <b>{name}</b>
      {aims.length > 0 && <span className="aims">to {aims.join(', ')}</span>}
      {stack.length > 1 && <span className="more">+{stack.length - 1}</span>}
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
