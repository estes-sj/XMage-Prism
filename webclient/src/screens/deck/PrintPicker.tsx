import { useEffect, useState } from 'react'
import type { CardResult } from '../../protocol/dto'
import { CardTile } from '../../components/CardTile'
import { Modal } from '../../components/game/Modal'
import { toCard } from '../../lib/deckModel'
import { useStore } from '../../state/store'

const PAGE = 48

/** The corner badge on a card that has other printings; a click opens the print picker. */
export function PrintsChip({ card, onOpen, compact }: { card: CardResult; onOpen: () => void; compact?: boolean }) {
  if ((card.prints ?? 0) < 2) return null
  return (
    <button
      className="prints-chip"
      title={`${card.prints} printings, click to pick one`}
      aria-label={`Pick a printing of ${card.name}`}
      onClick={(e) => {
        e.stopPropagation()
        onOpen()
      }}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      {card.prints}
      {compact ? '' : ' prints'}
    </button>
  )
}

/** Every printing of a card, the one in use first and marked, then newest set first. */
export function PrintPicker({ card, action, onPick, onClose, onPreview }: { card: CardResult; action: string; onPick: (print: CardResult, altKey: boolean) => void; onClose: () => void; onPreview: (card: CardResult | null) => void }) {
  const rpc = useStore((s) => s.rpc)
  const [prints, setPrints] = useState<CardResult[] | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  // basics have hundreds of prints, every tile loads an image
  const [shown, setShown] = useState(PAGE)

  const isCurrent = (p: CardResult) => p.setCode === card.setCode && p.number === card.number

  useEffect(() => {
    let alive = true
    rpc<{ cards: CardResult[] }>('cardPrints', { name: card.name })
      // the printing in use first, it may be far down a basic land's hundreds
      .then((r) => alive && setPrints([...r.cards].sort((a, b) => Number(isCurrent(b)) - Number(isCurrent(a)))))
      .catch((e: unknown) => alive && setFailed(e instanceof Error ? e.message : String(e)))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rpc, card.name])

  return (
    <Modal title={`${card.name}: ${prints ? `${prints.length} printings` : 'printings'}`} wide onClose={onClose} testId="print-picker">
      <p className="muted small-text">Click a printing to {action}.</p>
      {failed && <p className="bad small-text">{failed}</p>}
      {!prints && !failed && <p className="muted">Loading…</p>}
      <div className="print-grid" onMouseLeave={() => onPreview(null)}>
        {prints?.slice(0, shown).map((p) => {
          const current = isCurrent(p)
          return (
            <button key={`${p.setCode}|${p.number}`} className={`print ${current ? 'current' : ''}`} data-print={`${p.setCode}:${p.number}`} onMouseEnter={() => onPreview(p)} onClick={(e) => onPick(p, e.altKey)} title={current ? 'The printing in use' : `${p.setCode} ${p.number}`}>
              <CardTile card={toCard(p)} width={118} />
              <span className="small-text">
                {p.setCode} · {p.number}
              </span>
            </button>
          )
        })}
      </div>
      {prints && prints.length > shown && (
        <button className="load-more" onClick={() => setShown(shown + PAGE)}>
          Show more ({prints.length - shown} left)
        </button>
      )}
    </Modal>
  )
}
