import { useRef, useState, type PointerEvent } from 'react'
import type { CardResult, DeckEntry, SetInfo } from '../../protocol/dto'
import { CardTile } from '../../components/CardTile'
import { ManaCost } from '../../lib/richText'
import { count, entryKey, groupDeck, SORTS, toCard, type SortBy } from '../../lib/deckModel'
import { PrintPicker, PrintsChip } from './PrintPicker'

interface Props {
  title: string
  entries: DeckEntry[]
  onAdd: (card: CardResult) => void
  onRemove: (key: string) => void
  onMove: (key: string) => void
  /** every copy of the entry (see entryKey) in the picked printing */
  onPrint: (key: string, card: CardResult) => void
  moveLabel: string
  sets: SetInfo[]
  onPreview: (card: CardResult | null) => void
}

/** A deck list as the original shows it: columns of overlapping cards, or a plain list, sorted by type, cost, colour or rarity. */
export function DeckView({ title, entries, onAdd, onRemove, onMove, onPrint, moveLabel, sets, onPreview }: Props) {
  const [sort, setSort] = useState<SortBy>('type')
  const [images, setImages] = useState(true)
  const [picking, setPicking] = useState<DeckEntry | null>(null)
  // cards dragged out of their pile, by entry key; Reset view puts them back
  const [moved, setMoved] = useState<Record<string, { x: number; y: number }>>({})
  const [dragging, setDragging] = useState<string | null>(null)
  const drag = useRef<{ key: string; x: number; y: number; from: { x: number; y: number }; started: boolean } | null>(null)
  const startDrag = (key: string) => (e: PointerEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return
    drag.current = { key, x: e.clientX, y: e.clientY, from: moved[key] ?? { x: 0, y: 0 }, started: false }
  }
  const moveDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const [dx, dy] = [e.clientX - d.x, e.clientY - d.y]
    // a few pixels of slack so a click on a card stays a click
    if (!d.started && Math.hypot(dx, dy) < 5) return
    if (!d.started) {
      e.currentTarget.setPointerCapture(e.pointerId)
      d.started = true
      setDragging(d.key)
    }
    setMoved((m) => ({ ...m, [d.key]: { x: d.from.x + dx, y: d.from.y + dy } }))
  }
  const endDrag = () => {
    drag.current = null
    setDragging(null)
  }
  const groups = groupDeck(entries, sort)

  const controls = (e: DeckEntry) => (
    <div className="deck-card-buttons">
      <button className="small" title="One fewer" onClick={() => onRemove(entryKey(e))} aria-label={`Remove one ${e.name}`}>
        −
      </button>
      <button className="small" title="One more" disabled={!e.card} onClick={() => e.card && onAdd(e.card)} aria-label={`Add one ${e.name}`}>
        +
      </button>
      <button className="small" title={moveLabel} onClick={() => onMove(entryKey(e))} aria-label={`${moveLabel}: ${e.name}`}>
        ⇄
      </button>
    </div>
  )

  return (
    <section className="deck-view" data-testid={`deck-${title.toLowerCase()}`}>
      <header className="deck-view-head">
        <h3>
          {title} <span className="muted">({count(entries)})</span>
        </h3>
        <span className="spacer" />
        <select value={sort} onChange={(e) => setSort(e.target.value as SortBy)} aria-label="Sort by">
          {SORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        {images && Object.keys(moved).length > 0 && (
          <button className="small" onClick={() => setMoved({})} title="Put every dragged card back in its pile">
            Reset view
          </button>
        )}
        <button className={`small ${images ? 'on' : ''}`} onClick={() => setImages(true)}>
          Piles
        </button>
        <button className={`small ${!images ? 'on' : ''}`} onClick={() => setImages(false)}>
          List
        </button>
      </header>
      {entries.length === 0 && <p className="muted pad">Nothing here yet. Double-click a card on the left to add it.</p>}
      {images ? (
        <div className="piles" onMouseLeave={() => onPreview(null)}>
          {groups.map((g) => (
            <div key={g.title} className="dpile">
              <h4>
                {g.title} <span className="muted">{count(g.entries)}</span>
              </h4>
              <div className="dpile-cards">
                {g.entries.map((e) => (
                  <div
                    key={entryKey(e)}
                    className={`dpile-card ${moved[entryKey(e)] ? 'moved' : ''} ${dragging === entryKey(e) ? 'dragging' : ''}`}
                    style={moved[entryKey(e)] && { transform: `translate(${moved[entryKey(e)].x}px, ${moved[entryKey(e)].y}px)` }}
                    title="Drag to move this card around"
                    onMouseEnter={() => e.card && onPreview(e.card)}
                    onPointerDown={startDrag(entryKey(e))}
                    onPointerMove={moveDrag}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                  >
                    {e.card ? <CardTile card={toCard(e.card)} width={118} stacked={e.count} /> : <div className="unknown-card">{e.name}</div>}
                    {e.card && <PrintsChip card={e.card} onOpen={() => setPicking(e)} compact />}
                    {controls(e)}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="deck-list" onMouseLeave={() => onPreview(null)}>
          {groups.map((g) => (
            <div key={g.title}>
              <h4>
                {g.title} <span className="muted">{count(g.entries)}</span>
              </h4>
              {g.entries.map((e) => (
                <div key={entryKey(e)} className={`row-line ${e.card ? '' : 'unknown'}`} onMouseEnter={() => e.card && onPreview(e.card)}>
                  <b className="qty">{e.count}</b>
                  <span className="n">{e.name}</span>
                  {e.card && <ManaCost cost={e.card.manaCost} size={13} />}
                  {e.card && <span className="muted">{e.setCode}</span>}
                  {e.card && <PrintsChip card={e.card} onOpen={() => setPicking(e)} />}
                  {controls(e)}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
      {picking?.card && (
        <PrintPicker
          card={picking.card}
          sets={sets}
          action={`use it for ${picking.count === 1 ? 'this copy' : `these ${picking.count} copies`}`}
          onPreview={onPreview}
          onClose={() => setPicking(null)}
          onPick={(p) => {
            onPrint(entryKey(picking), p)
            setPicking(null)
          }}
        />
      )}
    </section>
  )
}
