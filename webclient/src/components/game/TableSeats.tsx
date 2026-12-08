import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Game, Player } from '../../protocol/messages'
import { tableSeats } from '../../lib/boardFocus'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { useSettings } from '../../lib/useSettings'
import { stepLabel } from './interaction'

// the five phases of a turn round the dial, and the engine's steps in each
const PHASES: { name: string; steps: string[] }[] = [
  { name: 'Beginning', steps: ['UNTAP', 'UPKEEP', 'DRAW'] },
  { name: 'Main 1', steps: ['PRECOMBAT_MAIN'] },
  { name: 'Combat', steps: ['BEGIN_COMBAT', 'DECLARE_ATTACKERS', 'DECLARE_BLOCKERS', 'FIRST_COMBAT_DAMAGE', 'COMBAT_DAMAGE', 'END_COMBAT'] },
  { name: 'Main 2', steps: ['POSTCOMBAT_MAIN'] },
  { name: 'End', steps: ['END_TURN', 'CLEANUP'] },
]

/**
 * The Round table layout: the opponents sit round the far half of the table in turn order (left, across, right), and a
 * dial in the middle shows the turn, the phase and, with its pointer, whose turn it is.
 */
export function TableSeats({ opponents, seat, state }: { opponents: Player[]; seat: (p: Player) => ReactNode; state: Game }) {
  const { west, north, east } = tableSeats(opponents)
  return (
    <div className={`opponents side round-seats ${west ? 'has-sides' : ''}`} style={{ '--north': Math.max(1, north.length) } as CSSProperties}>
      {west && <div className="round-west">{seat(west)}</div>}
      {north.length > 0 && <div className="round-north">{north.map(seat)}</div>}
      {east && <div className="round-east">{seat(east)}</div>}
      <TurnDial state={state} />
    </div>
  )
}

function TurnDial({ state }: { state: Game }) {
  const ref = useRef<HTMLDivElement>(null)
  const [angle, setAngle] = useState<number | null>(null)
  const myAvatar = useSettings((s) => s.ui.avatar)
  const active = state.players.find((p) => p.id === state.activePlayerId)
  const phase = PHASES.findIndex((p) => p.steps.includes(state.step ?? ''))

  // the pointer turns towards the active player's panel
  useLayoutEffect(() => {
    const dial = ref.current
    const panel = active && document.querySelector(`[data-player-id="${CSS.escape(active.id)}"]`)
    if (!dial || !panel) return setAngle(null)
    const a = dial.getBoundingClientRect()
    const b = panel.getBoundingClientRect()
    const dx = b.left + b.width / 2 - (a.left + a.width / 2)
    const dy = b.top + b.height / 2 - (a.top + a.height / 2)
    const to = (Math.atan2(dy, dx) * 180) / Math.PI + 90
    // the short way round: from 170° to -170° turns 20°, not 340°
    setAngle((from) => (from === null ? to : from + ((((to - from) % 360) + 540) % 360) - 180))
  }, [active, state.turn])

  return (
    <div className="turn-dial" ref={ref} data-testid="turn-dial" title={`Turn ${state.turn}: ${active?.name ?? ''}, ${stepLabel(state.step)}`}>
      <svg viewBox="0 0 100 100" aria-hidden>
        {PHASES.map((p, i) => {
          const from = (i / PHASES.length) * 2 * Math.PI - Math.PI / 2 + 0.06
          const to = ((i + 1) / PHASES.length) * 2 * Math.PI - Math.PI / 2 - 0.06
          const r = 46
          const d = `M${50 + r * Math.cos(from)} ${50 + r * Math.sin(from)} A${r} ${r} 0 0 1 ${50 + r * Math.cos(to)} ${50 + r * Math.sin(to)}`
          return <path key={p.name} d={d} className={`dial-arc ${i === phase ? 'on' : ''}`} />
        })}
      </svg>
      {angle !== null && <span className="dial-pointer" style={{ transform: `rotate(${angle}deg)` }} />}
      <div className="dial-face">
        {active && <img src={avatarUrl(avatarFor(active.name, active.you ? myAvatar : null))} alt="" width={34} height={34} draggable={false} />}
        <b>Turn {state.turn}</b>
        <small>{phase >= 0 ? PHASES[phase].name : stepLabel(state.step)}</small>
      </div>
    </div>
  )
}
