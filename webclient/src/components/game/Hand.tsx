import { memo, useRef } from 'react'
import type { Card } from '../../protocol/messages'
import { useElementSize } from '../../lib/useElementSize'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'
import { CardTile, type Highlight } from '../CardTile'
import { DRAG_TYPE } from './table3d/seats'
import { why3dUnavailable } from '../../lib/webgl'

const Slot = memo(function Slot({ card, width, overlap, highlight, uuid }: { card: Card; width: number; overlap: number; highlight: Highlight; uuid: string | null }) {
  // with the 3D table, a playable card can also be dragged onto it
  const draggable = useSettings((s) => s.ui.view === '3d') && !why3dUnavailable() && !!uuid
  return (
    <CardTile
      card={card}
      width={width}
      highlight={highlight}
      className="hand-card"
      style={{ marginLeft: overlap ? -overlap : undefined }}
      onClick={uuid ? () => void useStore.getState().answerUuid(uuid) : undefined}
      drag={draggable && uuid ? { type: DRAG_TYPE, value: uuid } : null}
    />
  )
})

interface Props {
  cards: Card[]
  interaction: (card: Card) => { highlight: Highlight; uuid: string } | null
}

/** Your hand along the bottom. When it is too wide for the screen the cards overlap, and the one under the pointer lifts. */
export const Hand = memo(function Hand({ cards, interaction }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const size = useElementSize(ref)
  const scale = useSettings((s) => s.ui.handScale)

  const maxWidth = Math.round(200 * scale)
  const byHeight = Math.floor((size.h - 14) / 1.4)
  const width = Math.max(64, Math.min(maxWidth, byHeight))
  const n = cards.length
  const gap = 8
  const natural = n * width + (n - 1) * gap
  const overlap = n > 1 && natural > size.w - 16 ? (natural - (size.w - 16)) / (n - 1) + gap : 0

  return (
    <div ref={ref} className="hand" aria-label="hand" data-testid="hand">
      <div className="hand-row" style={{ gap: overlap ? 0 : gap }}>
        {size.w > 0 &&
          cards.map((card, index) => {
            const i = interaction(card)
            // the first card has nothing to overlap, a negative margin would push it off the edge
            return <Slot key={card.id} card={card} width={width} overlap={index === 0 ? 0 : overlap} highlight={i?.highlight ?? null} uuid={i?.uuid ?? null} />
          })}
        {n === 0 && <span className="muted hand-empty">Your hand is empty.</span>}
      </div>
    </div>
  )
})
