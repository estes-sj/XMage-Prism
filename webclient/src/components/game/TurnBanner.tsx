import { useEffect, useRef, useState } from 'react'
import { useSeatAvatar } from '../../lib/seats'
import { motionOn, useFx } from '../../lib/fx/useFx'
import { news } from '../../lib/news'
import { signal } from '../../lib/sounds'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'

const SHOWN_MS = 1500

/** When the turn passes, a ribbon with the next player's name slides over the table. Left out while the table is behind. */
export function TurnBanner() {
  const state = useStore((s) => s.game?.state)
  const speed = useSettings((s) => s.ui.animSpeed) || 1
  const avatarOf = useSeatAvatar()
  const [turn, setTurn] = useState<number | null>(null)
  const last = useRef<string | null>(null)
  const active = state?.players.find((p) => p.id === state.activePlayerId)
  const mine = useStore((s) => !s.game?.watching && !s.game?.replay) && !!active?.you
  const key = state && active ? `${state.turn}:${active.id}` : null
  useEffect(() => {
    const before = last.current
    last.current = key
    // not for the board a page opens on
    if (key && before && before !== key && mine) signal('myTurn')
    if (!key || !before || before === key || !motionOn() || useFx.getState().queue.length > 6) return
    setTurn(Number(key.split(':')[0]))
    const timer = setTimeout(() => setTurn(null), SHOWN_MS / speed)
    // the turn passing again, or the speed changing, takes the ribbon down: its timer goes with it
    return () => {
      clearTimeout(timer)
      setTurn(null)
    }
  }, [key, speed, mine])
  if (turn === null || !active) return null
  return (
    <div className="turn-banner" aria-hidden="true" data-testid="turn-banner" style={{ animationDuration: `${SHOWN_MS / speed}ms` }}>
      <img src={avatarOf(active)} alt="" />
      <span>
        <small>Turn {turn}</small>
        {active.you ? 'Your turn' : `${active.name}’s turn`}
      </span>
    </div>
  )
}

/** Whose turn begins and the life totals that change, for a screen reader: on the page they are only seen. */
export function TableNews() {
  const state = useStore((s) => s.game?.state ?? null)
  const last = useRef(state)
  const [text, setText] = useState('')
  useEffect(() => {
    const said = news(last.current, state)
    last.current = state
    if (said) setText(said)
  }, [state])
  return (
    <span className="sr-only" role="status" data-testid="table-news">
      {text}
    </span>
  )
}
