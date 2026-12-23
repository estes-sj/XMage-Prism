import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { DeckEntry } from '../../protocol/dto'
import { CardTile } from '../../components/CardTile'
import { toCard } from '../../lib/deckModel'
import { playMade } from '../../lib/sounds'

const PACKS = 6
/** the cards of the packs worth turning over one by one: the rarest last */
export const bestOf = (pool: DeckEntry[]) =>
  ['Rare', 'Mythic'].flatMap((r) => pool.filter((e) => e.card?.rarity === r).flatMap((e) => Array.from({ length: e.count }, () => e))).slice(-8)

/** Six packs tear open and the rares in them turn over, the mythics last. A click, a key or the button ends it at once. */
export function PackOpening({ pool, onDone }: { pool: DeckEntry[]; onDone: () => void }) {
  const best = bestOf(pool)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    button.current?.focus()
    playMade('booster', 700, 0.5)
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onDone()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onDone])
  return createPortal(
    <div className="pack-opening" role="dialog" aria-modal="true" aria-label="Opening six packs" onClick={onDone} data-testid="pack-opening">
      <div className="packs" aria-hidden="true">
        {Array.from({ length: PACKS }, (_, i) => (
          <span key={i} className="pack" style={{ '--i': i } as React.CSSProperties}>
            <i />
            <b />
          </span>
        ))}
      </div>
      <div className="pack-best">
        {best.map((e, i) => (
          <div key={i} className={`pack-card ${e.card?.rarity === 'Mythic' ? 'mythic' : ''}`} style={{ '--i': i } as React.CSSProperties}>
            <div className="turn">
              <span className="card-back" />
              {e.card && <CardTile card={toCard(e.card)} width={150} />}
            </div>
          </div>
        ))}
      </div>
      <button ref={button} className="primary" onClick={onDone} data-testid="pack-done">
        See all cards
      </button>
    </div>,
    document.body,
  )
}
