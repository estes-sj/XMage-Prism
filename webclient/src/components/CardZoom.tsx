import { meant } from '../lib/keys'
import { useEffect, useRef, useState } from 'react'
import type { Card } from '../protocol/messages'
import { useTilt } from '../lib/useTilt'
import { CardImage } from './CardImage'

/**
 * The card to show large while the zoom key is held: the one under the pointer, or the last one, so the pointer can
 * move away to tilt it. Typing in a field is left alone.
 */
export function useZoom<T>(current: T | null): T | null {
  const zoomed = useZoomKey()
  const held = useRef<T | null>(null)
  if (current || !zoomed) held.current = current
  return zoomed ? held.current : null
}

function useZoomKey() {
  const [zoomed, setZoomed] = useState(false)
  useEffect(() => {
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)
    const down = (e: KeyboardEvent) => {
      if (meant(e.key) === 'z' && !e.repeat && !typing(e.target) && !e.ctrlKey && !e.metaKey && !e.altKey) setZoomed(true)
    }
    const up = (e: KeyboardEvent) => meant(e.key) === 'z' && setZoomed(false)
    const blur = () => setZoomed(false)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [])
  return zoomed
}

/** A card outside a game filling the middle of the screen, turned towards the pointer, as the in-game zoom does. */
export function CardZoom({ card }: { card: Card }) {
  const tilt = useTilt<HTMLDivElement>()
  return (
    <div className="zoom-overlay" aria-hidden="true" data-testid="zoom">
      <div ref={tilt} className="zoom-card tilt">
        <CardImage card={card} size="large" large />
        <span className="preview-glare" />
      </div>
    </div>
  )
}
