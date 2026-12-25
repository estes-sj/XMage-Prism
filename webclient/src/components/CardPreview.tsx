import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useHover } from '../lib/hover'
import { useCardIndex } from '../lib/useCardIndex'
import { CardFace, CardImage } from './CardImage'
import { knownFaceDown } from '../images/resolver'
import { CardDetails } from './CardDetails'

const WIDTH = 280
const ASIDE = 270
const GAP = 16

/** True where a pointer can hover: a phone's tap would open the preview over the card it means to use. */
const canHover = () => typeof matchMedia !== 'function' || matchMedia('(hover: hover)').matches

/**
 * The card under the pointer, large, beside its tile: it tilts towards the pointer with a glare (not with reduced
 * motion), and beside it its full text, keyword reminders and what the board adds. It never takes the
 * pointer, so the card under it stays clickable.
 */
export function CardPreview() {
  const index = useCardIndex()
  const cardId = useHover((s) => s.cardId)
  const zoom = useHover((s) => s.zoom)
  const fan = useHover((s) => s.fan)
  const shown = useHover((s) => s.shown)
  const card = index.get(cardId ?? '')
  const ref = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const [pos, setPos] = useState<{ left: number; top: number; flip: boolean } | null>(null)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current = { x: e.clientX, y: e.clientY }
      const el = ref.current
      const anchor = hoveredTile()
      if (!el || !anchor) return
      // where the pointer is on the tile, -0.5 to 0.5 each way, turns the card that way
      const r = anchor.getBoundingClientRect()
      const dx = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5))
      const dy = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5))
      el.style.setProperty('--ry', `${(dx * 18).toFixed(1)}deg`)
      el.style.setProperty('--rx', `${(-dy * 14).toFixed(1)}deg`)
      el.style.setProperty('--gx', `${Math.round((dx + 0.5) * 100)}%`)
      el.style.setProperty('--gy', `${Math.round((dy + 0.5) * 100)}%`)
    }
    document.addEventListener('pointermove', move, { passive: true })
    return () => document.removeEventListener('pointermove', move)
  }, [])

  useLayoutEffect(() => {
    if (!card) return setPos(null)
    const anchor = hoveredTile()
    const r = shown ?? fan ?? anchor?.getBoundingClientRect() ?? new DOMRect(pointer.current.x, pointer.current.y, 0, 0)
    const height = (WIDTH * 7) / 5
    const total = shown ? ASIDE : WIDTH + GAP + ASIDE
    // beside the tile on the side with room, the keywords and text on the far side of the card
    const right = r.right + GAP + total <= window.innerWidth
    const left = right ? r.right + GAP : Math.max(8, r.left - GAP - total)
    // a wide spread leaves room on neither side: above or below it then
    const over = fan && !right && r.left - GAP - total < 8
    const top = over ? (r.top > window.innerHeight - r.bottom ? r.top - GAP - height : r.bottom + GAP) : Math.max(8, Math.min(r.top + r.height / 2 - height / 2, window.innerHeight - height - 8))
    setPos({ left, top, flip: !right })
  }, [card, fan, shown])

  // the text beside the card can be taller than the card: once drawn, move the whole preview up so it stays on screen
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !pos) return
    const top = Math.max(8, Math.min(pos.top, window.innerHeight - el.offsetHeight - 8))
    if (top !== pos.top) setPos({ ...pos, top })
  }, [pos])

  if (!card || !pos || zoom || !canHover()) return null
  // an ability is read on its source card's picture, with the ability's own text beside it
  const picture = card.source ?? card
  const hasImage = !picture.ability && (!picture.faceDown || !!knownFaceDown(picture)) && !!picture.setCode

  return (
    <div ref={ref} className={`hover-preview ${pos.flip ? 'flip' : ''}`} style={{ left: pos.left, top: pos.top }} aria-hidden data-testid="inspector">
      {!shown && <div className="preview-tilt" style={{ width: WIDTH }}>
        {hasImage ? <CardImage card={picture} size="normal" large /> : picture.faceDown ? <div className="card-back" /> : <CardFace card={card} large />}
        <span className="preview-glare" />
      </div>}
      <aside className="preview-aside" style={{ width: ASIDE }}>
        <div className="preview-text">
          <CardDetails card={card} />
        </div>
      </aside>
    </div>
  )
}

/** the card tile under the pointer, the innermost one, else the focused one */
function hoveredTile(): HTMLElement | null {
  const hovered = document.querySelectorAll<HTMLElement>('[data-card-id]:hover')
  // a keyboard's card, as in the Board list: the preview opens beside the focused entry
  return hovered.length ? hovered[hovered.length - 1] : document.querySelector<HTMLElement>('[data-card-id]:focus')
}
