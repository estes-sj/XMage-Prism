import { useEffect, useState, type CSSProperties } from 'react'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { heldSince, useSeatColor } from '../../lib/seats'
import { useSettings } from '../../lib/useSettings'
import type { Player } from '../../protocol/messages'
import { useStore } from '../../state/store'
import { clock, lowClock, short, useCountdown, useLowTick, useSince } from './MatchClock'
import { stepLabel } from './interaction'

/** a full turn of the ring under the phase rail */
const RING_SECONDS = 60

/** Who has to act now, while the game runs. */
function useHolder() {
  const state = useStore((s) => s.game?.state)
  const over = useStore((s) => s.game?.over ?? false)
  const myAvatar = useSettings((s) => s.ui.avatar)
  if (!state || over) return null
  const who = state.players.find((p) => p.hasPriority)
  if (!who) return null
  return { who, state, face: avatarUrl(avatarFor(who.name, who.you ? myAvatar : null)), since: heldSince(`${who.id}:${state.turn}:${state.step}`) }
}

/** Under the phase rail: the picture of whoever has to act, a ring that runs down, their think time and match clock. */
export function RailClock() {
  const h = useHolder()
  const color = useSeatColor()
  if (!h) return <div className="rail-clock" />
  // keyed by the hold too: a new hold starts a full ring at once instead of sweeping back
  return <Ring key={`${h.who.id}:${h.since}`} who={h.who} face={h.face} since={h.since} color={color(h.who.id)} />
}

function Ring({ who, face, since, color }: { who: Player; face: string; since: number; color: string }) {
  const thinking = useSince(since)
  const left = useCountdown(who.timeLeftSeconds, who.timerActive)
  const run = Math.max(0, 100 - (thinking * 100) / RING_SECONDS)
  const low = lowClock(left, who.timeLeftSeconds)
  useLowTick(low, who.you, who.timerActive)
  return (
    <div className={`rail-clock ${low}`} style={{ '--seat': color } as CSSProperties} title={`${who.you ? 'You have' : `${who.name} has`} priority`} data-testid="rail-clock">
      {/* your last ten seconds: the edges of the screen glow red */}
      {low === 'low-red' && who.you && who.timerActive && <div className="clock-edge" aria-hidden="true" />}
      <span className="face">
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <circle cx="18" cy="18" r="16" />
          <circle cx="18" cy="18" r="16" className="run" pathLength="100" strokeDasharray={`${run} 100`} />
        </svg>
        <img src={face} alt="" draggable={false} />
      </span>
      <span className="t">{short(thinking)}</span>
      {who.timeLeftSeconds > 0 && <span className="left">{clock(left).replace(/^00:/, '')}</span>}
    </div>
  )
}

/** a moment without a question before the bar says who it waits for: between two of your own prompts it would flicker */
const WAIT_AFTER_MS = 700

/** The player the bar waits for, once nothing has been asked of you for a moment. */
export function useWaitingFor(idle: boolean) {
  const h = useHolder()
  const waits = idle && !!h && !h.who.you
  const [late, setLate] = useState(false)
  useEffect(() => {
    if (!waits) return setLate(false)
    const timer = setTimeout(() => setLate(true), WAIT_AFTER_MS)
    return () => clearTimeout(timer)
  }, [waits])
  return waits && late ? h : null
}

/** Instead of an empty prompt: who the game waits for, what step it is and how long they have been at it. */
export function WaitingLine({ holder, children }: { holder: NonNullable<ReturnType<typeof useWaitingFor>>; children?: React.ReactNode }) {
  const color = useSeatColor()
  const { who, state, face, since } = holder
  const thinking = useSince(since)
  const left = useCountdown(who.timeLeftSeconds, who.timerActive)
  const turnOf = state.players.find((p) => p.id === state.activePlayerId)
  return (
    <div className="prompt waiting waiting-for" style={{ '--seat': color(who.id) } as CSSProperties} data-testid="prompt-waiting">
      <img src={face} alt="" draggable={false} />
      <div className="prompt-title" data-testid="waiting-for">
        Waiting for {who.name}
      </div>
      <div className="prompt-sub">
        {turnOf ? (turnOf.you ? 'Your turn' : turnOf === who ? 'Their turn' : `${turnOf.name}’s turn`) : 'Opening hands'} · {stepLabel(state.step)} · thinking <em>{short(thinking)}</em>
        {who.timeLeftSeconds > 0 && <> · {clock(left)} left in the match</>}
      </div>
      <div className="prompt-buttons">{children}</div>
    </div>
  )
}
