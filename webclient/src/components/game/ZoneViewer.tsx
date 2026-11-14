import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { CardTile } from '../CardTile'
import { Modal } from './Modal'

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
    <Modal title={`${owner}${owner ? ' · ' : ''}${TITLES[zone.zone]} (${cards.length})`} wide onClose={() => close(null)} testId="zone-viewer">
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
    </Modal>
  )
}
