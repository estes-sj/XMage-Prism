import { PrismBadge } from '../../components/PrismBadge'
import { Pill, viewSwap } from '../../lib/viewSwap'
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { flushSync } from 'react-dom'
import { flyIn } from '../../lib/deckFlight'
import { motionOn } from '../../lib/fx/useFx'
import type { Bracket, CardResult, DeckEntry, SetInfo } from '../../protocol/dto'
import { CardTile } from '../../components/CardTile'
import { ManaCost } from '../../lib/richText'
import { count, entryKey, groupDeck, SORTS, toCard, type SortBy } from '../../lib/deckModel'
import { PrintPicker, PrintsChip } from './PrintPicker'

/** no mouse: a finger cannot double-click or hold Alt */
const TOUCH = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches

interface Props {
  title: string
  /** which list this is: a card dropped on the other list moves there */
  zone: 'main' | 'side'
  entries: DeckEntry[]
  onAdd: (card: CardResult) => void
  onRemove: (key: string) => void
  /** one copy to the other list, or every copy (a card dragged there) */
  onMove: (key: string, all?: boolean) => void
  /** every copy of the entry (see entryKey) in the picked printing */
  onPrint: (key: string, card: CardResult) => void
  moveLabel: string
  sets: SetInfo[]
  onPreview: (card: CardResult | null) => void
  /** the deck's Commander bracket, for the Bracket sort; null hides it */
  bracket?: Bracket | null
}

/** A deck list as the original shows it: columns of overlapping cards, or a plain list, sorted by type, cost, colour or rarity. */
export function DeckView({ title, zone, entries, onAdd, onRemove, onMove, onPrint, moveLabel, sets, onPreview, bracket }: Props) {
  const [sort, setSort] = useState<SortBy>('type')
  const [images, setImages] = useState(true)
  const [picking, setPicking] = useState<DeckEntry | null>(null)
  // cards dragged out of their pile, by entry key; Reset view puts them back
  const [moved, setMoved] = useState<Record<string, { x: number; y: number }>>({})
  const [dragging, setDragging] = useState<string | null>(null)
  // an entry this list has not shown before fades in; the first draw (and a switch of view) shows all at once
  const seen = useRef<Set<string> | null>(null)
  const fresh = (key: string) => (seen.current && !seen.current.has(key) ? ' fresh' : '')
  useEffect(() => void (seen.current = new Set(entries.map(entryKey))))
  // a card just picked in the browser flies into its pile, and the pile's title glints as it lands
  const box = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    for (const el of box.current?.querySelectorAll<HTMLElement>('.dpile-card.fresh') ?? []) {
      const name = el.querySelector<HTMLElement>('[data-name]')?.dataset.name
      const title = el.closest('.dpile')?.querySelector('h4')
      if (name && flyIn(name, el, () => title?.animate([{ color: '#fff3c9', textShadow: '0 0 14px var(--acc-hi)' }, { textShadow: '0 0 0 transparent' }], { duration: 700, easing: 'ease-out' })))
        el.getAnimations().forEach((a) => a.cancel())
    }
  })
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
    light(dropTarget(e.clientX, e.clientY))
  }
  /** The other list under the pointer, where a dragged card would go. */
  const dropTarget = (x: number, y: number) => {
    // the dragged card itself is on top, look through it
    for (const el of document.elementsFromPoint(x, y)) {
      const view = el.closest<HTMLElement>('.deck-view')
      if (view && view.dataset.zone !== zone) return view
    }
    return null
  }
  const lit = useRef<HTMLElement | null>(null)
  const light = (el: HTMLElement | null) => {
    if (lit.current === el) return
    lit.current?.classList.remove('drop-target')
    el?.classList.add('drop-target')
    lit.current = el
  }
  const endDrag = (e: PointerEvent) => {
    const d = drag.current
    drag.current = null
    setDragging(null)
    light(null)
    if (d?.started && e.type === 'pointerup' && dropTarget(e.clientX, e.clientY)) {
      // the card left this list: it has no place here to remember
      setMoved(({ [d.key]: _gone, ...rest }) => rest)
      onMove(d.key, true)
    }
  }
  const by = sort === 'bracket' && !bracket ? 'type' : sort
  const groups = groupDeck(entries, by, bracket)

  /** the cards slide from their old piles to the new ones */
  const sortBy = (to: SortBy) => {
    const cards = () => [...(box.current?.querySelectorAll<HTMLElement>('.dpile-card') ?? [])]
    const was = new Map(cards().map((el) => [el.dataset.key, el.getBoundingClientRect()]))
    flushSync(() => setSort(to))
    if (!motionOn()) return
    const moves = cards().map((el) => ({ el, from: was.get(el.dataset.key), to: el.getBoundingClientRect() }))
    for (const { el, from, to } of moves) if (from) el.animate([{ translate: `${from.x - to.x}px ${from.y - to.y}px` }, {}], { duration: 620, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' })
  }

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
    <section ref={box} className="deck-view" data-zone={zone} data-testid={`deck-${title.toLowerCase()}`}>
      <header className="deck-view-head">
        <h3>
          {title} <span className="muted">({count(entries)})</span>
        </h3>
        <span className="spacer" />
        <select value={by} onChange={(e) => sortBy(e.target.value as SortBy)} aria-label="Sort by">
          {SORTS.filter((s) => s.id !== 'bracket' || bracket).map((s) => (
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
        <button className={`small ${images ? 'on' : ''}`} onClick={() => viewSwap(() => setImages(true), true)}>
          {images && <Pill name={`pill-piles-${zone}`} />}
          Piles
        </button>
        <button className={`small ${!images ? 'on' : ''}`} onClick={() => viewSwap(() => setImages(false))}>
          {!images && <Pill name={`pill-piles-${zone}`} />}
          List
        </button>
      </header>
      {entries.length === 0 && <p className="muted pad">{TOUCH ? (zone === 'main' ? 'Nothing here yet. Tap + Deck on a card to add it.' : 'Empty. Tap + Side on a card to put it here.') : zone === 'main' ? 'Nothing here yet. Double-click a card on the left to add it.' : 'Empty. Alt + double-click a card, or drag one here.'}</p>}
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
                    data-key={entryKey(e)}
                    className={`dpile-card ${moved[entryKey(e)] ? 'moved' : ''} ${dragging === entryKey(e) ? 'dragging' : ''}${fresh(entryKey(e))}`}
                    style={moved[entryKey(e)] && { transform: `translate(${moved[entryKey(e)].x}px, ${moved[entryKey(e)].y}px)` }}
                    title={`Drag to move this card around, or onto the ${zone === 'main' ? 'sideboard' : 'deck'} to move every copy there`}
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
                <div key={entryKey(e)} className={`row-line ${e.card ? '' : 'unknown'}${fresh(entryKey(e))}`} onMouseEnter={() => e.card && onPreview(e.card)}>
                  <b className="qty">{e.count}</b>
                  <span className="n">{e.name}{e.card?.prismImplemented && <PrismBadge />}</span>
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
