import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { CardTile } from '../CardTile'
import { CloseIcon } from '../icons'

/** Like the original client's zone windows: no backdrop, the table stays live, drag it by the title bar. */
function FloatingWindow({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const [pos, setPos] = useState({ x: 80, y: 80 })
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const move = (e: PointerEvent) => {
    if (!drag.current) return
    const x = Math.min(Math.max(e.clientX - drag.current.dx, 0), window.innerWidth - 120)
    const y = Math.min(Math.max(e.clientY - drag.current.dy, 0), window.innerHeight - 40)
    setPos({ x, y })
  }
  return (
    <div className="float-win" style={{ left: pos.x, top: pos.y }} role="dialog" data-testid="zone-viewer">
      <header
        className="float-head"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return
          drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={move}
        onPointerUp={() => (drag.current = null)}
      >
        <h2>{title}</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Close">
          <CloseIcon size={16} />
        </button>
      </header>
      <div className="float-body">{children}</div>
    </div>
  )
}

const TITLES = { graveyard: 'Graveyard', exile: 'Exile', command: 'Command zone', revealed: 'Revealed', lookedAt: 'Looked at', exileZone: 'Exile' }

/** A zone's cards laid out large enough to read. Opened from the counts on a player's panel or with a key. */
export function ZoneViewer() {
  const zone = useUi((s) => s.zone)
  const close = useUi((s) => s.openZone)
  const state = useStore((s) => s.game?.state)
  if (!zone || !state) return null

  const player = state.players.find((p) => p.id === zone.playerId)
  let cards = [] as typeof state.hand
  let owner = player?.name ?? ''
  switch (zone.zone) {
    case 'graveyard':
      cards = player?.graveyard ?? []
      break
    case 'exile':
      cards = player?.exile ?? []
      break
    case 'command':
      cards = player?.command ?? []
      break
    case 'revealed':
      cards = state.revealed.find((g) => g.name === zone.name)?.cards ?? []
      owner = zone.name ?? ''
      break
    case 'lookedAt':
      cards = state.lookedAt.find((g) => g.name === zone.name)?.cards ?? []
      owner = zone.name ?? ''
      break
    case 'exileZone':
      cards = state.exileZones.find((g) => g.name === zone.name)?.cards ?? []
      owner = zone.name ?? ''
      break
  }

  return (
    <FloatingWindow title={`${owner}${owner ? ' · ' : ''}${TITLES[zone.zone]} (${cards.length})`} onClose={() => close(null)}>
      {cards.length === 0 ? (
        <p className="muted">Nothing here.</p>
      ) : (
        <div className="card-grid">
          {cards.map((card) => (
            <div key={card.id} className="grid-card">
              <CardTile card={card} width={150} />
            </div>
          ))}
        </div>
      )}
    </FloatingWindow>
  )
}
