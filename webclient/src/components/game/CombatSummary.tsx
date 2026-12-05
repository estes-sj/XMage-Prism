import { useEffect, type CSSProperties } from 'react'
import { useCombatSummary } from '../../lib/fx/combat'
import { useSeatColor } from '../../lib/seats'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'
import { SwordIcon } from '../icons'

const close = () => useCombatSummary.setState({ summary: null, pinned: false })

/** What combat damage just did, on top of the side column until you next answer the engine. A click keeps it. */
export function CombatSummary() {
  const { summary, pinned, turn } = useCombatSummary()
  const on = useSettings((s) => s.ui.combatSummary)
  const now = useStore((s) => s.game?.state?.turn ?? 0)
  const color = useSeatColor()
  useEffect(() => {
    if (!summary || pinned) return
    // an answer takes the prompt away
    return useStore.subscribe((s, before) => {
      if (before.game?.prompt && !s.game?.prompt) close()
    })
  }, [summary, pinned])
  useEffect(() => {
    if (summary && !pinned && now !== turn) close()
  }, [summary, pinned, now, turn])
  // another game starts without the last one's combat
  const gameId = useStore((s) => s.game?.gameId)
  useEffect(() => close, [gameId])
  if (!on || !summary || (!summary.hits.length && !summary.lives.length)) return null
  const dot = (id: string) => <i style={{ '--seat': color(id) } as CSSProperties} />
  return (
    <section className={`combat-summary ${pinned ? 'pinned' : ''}`} aria-label="Combat damage" data-testid="combat-summary" onClick={() => useCombatSummary.setState({ pinned: true })}>
      <h3>
        <SwordIcon size={13} /> Combat damage
      </h3>
      <button
        className="close"
        aria-label="Close the combat summary"
        onClick={(e) => {
          e.stopPropagation()
          close()
        }}
      >
        ×
      </button>
      <ul>
        {summary.hits.map((h, i) => (
          <li key={i}>
            <span className="who">
              {dot(h.fromPlayer)}
              {h.from}
            </span>
            <span className="to">
              → {dot(h.toPlayer)}
              {h.to}
              {h.died && <em>dies</em>}
            </span>
            <span className="n">{h.amount}</span>
          </li>
        ))}
      </ul>
      {summary.lives.length > 0 && (
        <footer>
          {summary.lives.map((l) => (
            <span key={l.playerId} className={l.delta > 0 ? 'up' : ''}>
              {l.name} {l.delta > 0 ? 'gains' : 'takes'} {Math.abs(l.delta)} · {l.before} → {l.after}
            </span>
          ))}
        </footer>
      )}
    </section>
  )
}
