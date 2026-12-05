import { useEffect, useRef, useState } from 'react'
import { motionOn, useFx } from '../../lib/fx/useFx'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'

const SHOWN_MS = 1500

/** When the turn passes, a ribbon with the next player's name slides over the table. Left out while the table is behind. */
export function TurnBanner() {
  const state = useStore((s) => s.game?.state)
  const speed = useSettings((s) => s.ui.animSpeed) || 1
  const myAvatar = useSettings((s) => s.ui.avatar)
  const [turn, setTurn] = useState<number | null>(null)
  const last = useRef<string | null>(null)
  const active = state?.players.find((p) => p.id === state.activePlayerId)
  const key = state && active ? `${state.turn}:${active.id}` : null
  useEffect(() => {
    const before = last.current
    last.current = key
    // not for the board a page opens on
    if (!key || !before || before === key || !motionOn() || useFx.getState().queue.length > 6) return
    setTurn(Number(key.split(':')[0]))
    const timer = setTimeout(() => setTurn(null), SHOWN_MS / speed)
    // the turn passing again, or the speed changing, takes the ribbon down: its timer goes with it
    return () => {
      clearTimeout(timer)
      setTurn(null)
    }
  }, [key, speed])
  if (turn === null || !active) return null
  return (
    <div className="turn-banner" aria-hidden="true" data-testid="turn-banner" style={{ animationDuration: `${SHOWN_MS / speed}ms` }}>
      <img src={avatarUrl(avatarFor(active.name, active.you ? myAvatar : null))} alt="" />
      <span>
        <small>Turn {turn}</small>
        {active.you ? 'Your turn' : `${active.name}’s turn`}
      </span>
    </div>
  )
}
