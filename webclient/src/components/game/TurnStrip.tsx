import { type CSSProperties } from 'react'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { useSeatColor } from '../../lib/seats'
import { useSettings } from '../../lib/useSettings'
import type { Player } from '../../protocol/messages'
import { seatOrder } from './table3d/seats'

/** The seats in turn order in the top bar: the active one lit, a diamond on whoever has priority, leavers struck out. */
export function TurnStrip({ players, activeId, onPick }: { players: Player[]; activeId: string | null; onPick: (p: Player) => void }) {
  const color = useSeatColor()
  const myAvatar = useSettings((s) => s.ui.avatar)
  return (
    <ol className="turn-strip" aria-label="Turn order" data-testid="turn-strip">
      {seatOrder(players).map((p) => (
        <li key={p.id}>
          <button
            className={`plaque ${p.id === activeId ? 'on' : ''} ${p.hasPriority ? 'prio' : ''} ${p.left ? 'out' : ''}`}
            style={{ '--seat': color(p.id) } as CSSProperties}
            aria-current={p.id === activeId ? 'true' : undefined}
            title={`${p.name}: ${p.left ? 'left the game' : `${p.life} life`}${p.id === activeId ? ', their turn' : ''}${p.hasPriority ? ', has priority' : ''}`}
            onClick={() => onPick(p)}
          >
            <img src={avatarUrl(avatarFor(p.name, p.you ? myAvatar : null))} alt="" draggable={false} />
            <span className="nm">{p.you ? 'You' : p.name}</span>
            <span className="lf">{p.left ? '—' : p.life}</span>
            {p.hasPriority && <span className="prio-mark" />}
          </button>
        </li>
      ))}
    </ol>
  )
}
