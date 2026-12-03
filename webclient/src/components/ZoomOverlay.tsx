import { useCardIndex } from '../lib/useCardIndex'
import { useHover } from '../lib/hover'
import { CardFace, CardImage } from './CardImage'
import { CardDetails } from './CardDetails'

/**
 * While the zoom key is held, the card under the pointer fills the middle of the screen, like picking a card up on a
 * virtual table, with its text beside it. It does not take the pointer, so moving to another card swaps the picture.
 */
export function ZoomOverlay() {
  const zoom = useHover((s) => s.zoom)
  const cardId = useHover((s) => s.cardId)
  const lastId = useHover((s) => s.lastId)
  const index = useCardIndex()
  const card = index.get(cardId ?? lastId ?? '')
  if (!zoom || !card) return null
  const shown = card.source ?? card
  const image = !shown.ability && !shown.faceDown && !!shown.setCode
  // the picture of a Room is a portrait file with the card lying on its side
  const sideways = image && shown.subtypes.includes('Room')
  // the other face of a double-faced card beside it: the picture shows the back when either flag is set
  const back = !!shown.permanent?.transformed || !!shown.backFace
  const other = image && shown.twoFaced ? (back ? { ...shown, backFace: false, permanent: shown.permanent && { ...shown.permanent, transformed: false } } : { ...shown, backFace: true }) : null
  return (
    <div className="zoom-overlay" aria-hidden="true" data-testid="zoom">
      <div className={other ? 'zoom-row two' : 'zoom-row'}>
        <div className={sideways ? 'zoom-card sideways' : 'zoom-card'}>{image ? <CardImage card={shown} size="large" large /> : <CardFace card={card} large />}</div>
        {other && (
          <div className="zoom-card other-face" data-testid="zoom-other-face">
            <CardImage card={other} size="large" large />
          </div>
        )}
        {!sideways && (
          <div className="zoom-text">
            <CardDetails card={card} />
          </div>
        )}
      </div>
    </div>
  )
}
