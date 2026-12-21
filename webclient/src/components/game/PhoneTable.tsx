import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import type { Card, Player } from '../../protocol/messages'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { useHover } from '../../lib/hover'
import { useSeatColor } from '../../lib/seats'
import { Rich } from '../../lib/richText'
import { CardTile, type Highlight } from '../CardTile'
import { GearIcon } from '../icons'
import { Battlefield } from './Battlefield'
import { GameMenu } from './GameMenu'
import { LogPanel } from './LogPanel'
import { PlayerPanel } from './PlayerPanel'
import { PromptBar } from './PromptBar'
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
  const [log, setLog] = useState(false)
  // the stack's size when it was folded: a spell added or resolved unfolds it
  const [foldedAt, setFoldedAt] = useState(-1)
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
  const seat = (p: Player) => ({ '--seat': seatColor(p.id) }) as CSSProperties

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
          Turn {state.turn} · <b>{stepLabel(state.step)}</b>
          {active && !active.you && <span className="sr-only"> · {active.name}’s turn</span>}
        </div>
        <button className={`ph-icon ${log ? 'on' : ''}`} aria-label="Log and chat" aria-expanded={log} onClick={() => setLog(!log)} data-testid="ph-log">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M5 5h14v10H9l-4 4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </button>
        <button className="ph-icon" aria-label="Settings" onClick={() => setSettingsOpen(true)} data-testid="settings-button">
          <GearIcon size={17} />
        </button>
      </header>

      <main className={`ph-boards ${shown.length > 1 ? 'all' : ''}`}>
        <div className="ph-theirs" style={{ '--n': shown.length } as CSSProperties}>
          {shown.map((o) => (
            <section key={o.id} className="seat theirs" data-testid="seat-theirs" style={seat(o)} data-turn={o.active && !o.left ? `${o.name}’s turn` : undefined}>
              <Battlefield player={o} top compact attackers={combat.attackers} blockers={combat.blockers} interaction={theirs} />
            </section>
          ))}
        </div>
        <section className="seat mine" data-testid="seat-mine" style={seat(me)} data-turn={me.active && !me.left ? 'Your turn' : undefined}>
          <Battlefield player={me} top={false} compact attackers={combat.attackers} blockers={combat.blockers} interaction={mine} />
        </section>
      </main>

      <footer className="ph-bottom">
        <div className="ph-me" style={seat(me)}>
          <PlayerPanel player={me} everyone={everyone} />
        </div>
        {/* the fan only shows what is in hand: a tap raises the whole hand, where cards are played */}
        <div className="ph-fan" style={{ '--n': Math.max(1, hand.length - 1) } as CSSProperties} role="button" tabIndex={0} aria-label={`Show your hand, ${hand.length} cards`} onClick={() => setHandWindow(true)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setHandWindow(true)} data-testid="hand">
          {hand.map((c, i) => (
            <span key={c.id} className="ph-fan-card" style={{ '--i': i - (hand.length - 1) / 2 } as CSSProperties}>
              <CardTile card={c} width={64} highlight={handInteraction(c)?.highlight ?? null} />
            </span>
          ))}
          {hand.length === 0 && <span className="muted ph-empty">No cards in hand</span>}
        </div>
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
              <div className="ph-stops" ref={stopsRef}>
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

      {(state.stack?.length ?? 0) > 0 && (
        <div className={`ph-stack ${foldedAt === state.stack!.length ? 'fold' : ''}`} onClick={showWhole}>
          <button className="ph-stack-fold" aria-label={foldedAt === state.stack!.length ? 'Show the stack' : 'Fold the stack'} aria-expanded={foldedAt !== state.stack!.length} onClick={() => setFoldedAt(foldedAt === state.stack!.length ? -1 : state.stack!.length)} data-testid="ph-stack-fold" />
          <StackPanel />
        </div>
      )}
      {log && (
        <aside className="ph-log" aria-label="Log and chat">
          <button className="ph-icon ph-log-close" aria-label="Close the log" onClick={() => setLog(false)}>
            ×
          </button>
          <LogPanel />
        </aside>
      )}
    </>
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
