import { useEffect, useRef, useState } from 'react'
import type { Game } from '../../protocol/messages'
import { recapOf, type Recap } from '../../lib/recap'
import { useStore } from '../../state/store'
import { CardTile } from '../CardTile'
import { FloatingWindow } from './ZoneViewer'

const SHOWN_MS = 11000

/** With two or more opponents, one line as your turn starts: what they did since your last one. A press shows the cards. */
export function RecapLine() {
  const game = useStore((s) => s.game)
  const state = game?.state ?? null
  const mine = !!state && !game?.watching && !game?.replay && state.activePlayerId === state.myPlayerId
  const last = useRef<{ gameId: string; state: Game } | null>(null)
  const was = useRef(false)
  const [recap, setRecap] = useState<Recap | null>(null)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!state || !game) return
    if (last.current && last.current.gameId !== game.gameId) last.current = null
    if (mine && !was.current && last.current && state.players.length > 2) setRecap(recapOf(last.current.state, state))
    if (!mine && was.current) setRecap(null)
    if (mine) last.current = { gameId: game.gameId, state }
    was.current = mine
  }, [state, mine, game])
  useEffect(() => {
    if (!recap || open) return
    const t = setTimeout(() => setRecap(null), SHOWN_MS)
    return () => clearTimeout(t)
  }, [recap, open])
  if (!recap) return null
  return (
    <>
      <div className="recap" role="status" data-testid="recap">
        <button className="recap-text" disabled={!recap.cards.length} onClick={() => setOpen(!open)} title={recap.cards.length ? 'Show the cards' : undefined}>
          <b>Since your last turn</b> {recap.text}
        </button>
        <button className="recap-close" aria-label="Close" onClick={() => (setOpen(false), setRecap(null))}>
          ×
        </button>
      </div>
      {open && (
        <FloatingWindow title="Since your last turn" onClose={() => setOpen(false)} testId="recap-window">
          <div className="card-grid">
            {recap.cards.map((c) => (
              <div key={c.id} className="grid-card">
                <CardTile card={c} width={130} />
              </div>
            ))}
          </div>
        </FloatingWindow>
      )}
    </>
  )
}
