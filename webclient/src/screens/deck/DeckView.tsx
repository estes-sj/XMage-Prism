import { PrismBadge } from '../../components/PrismBadge'
import { Pill, viewSwap } from '../../lib/viewSwap'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { TOUCH } from '../../lib/touch'
import { flushSync } from 'react-dom'
import { flyIn } from '../../lib/deckFlight'
import { motionOn } from '../../lib/fx/useFx'
import { imageCandidates } from '../../images/resolver'
import type { Bracket, CardResult, DeckEntry, SetInfo } from '../../protocol/dto'
import { CardTile } from '../../components/CardTile'
import { ManaCost } from '../../lib/richText'
import { count, entryKey, filterDeck, groupDeck, isFiltered, NO_FILTER, SORTS, toCard, TYPE_ORDER, typeOf, type DeckFilter, type SortBy, type Zone } from '../../lib/deckModel'
import { badgeTop, fitPiles } from '../../lib/fitPiles'
import { PrintPicker, PrintsChip } from './PrintPicker'

export type View = 'piles' | 'rows' | 'cards'
const VIEWS: { id: View; label: string; title: string }[] = [
  { id: 'piles', label: 'Piles', title: 'Piles sized so the whole deck shows' },
  { id: 'rows', label: 'Rows', title: 'One line for each card' },
  { id: 'cards', label: 'Whole cards', title: 'Every card uncovered' },
]
const TITLES: Record<Zone, string> = { main: 'Deck', side: 'Sideboard', maybe: 'Maybe' }
const MOVE: Record<Zone, { label: string; to: string }> = { main: { label: 'Deck', to: 'the deck' }, side: { label: 'Side', to: 'the sideboard' }, maybe: { label: 'Maybe', to: 'the Maybe list' } }

interface Props {
  /** which list this is: a card dropped on another list moves there */
  zone: Zone
  entries: DeckEntry[]
  onAdd: (card: CardResult) => void
  onRemove: (key: string) => void
  /** one copy to another list, or every copy (a card dragged there); 'lead' is the commander's slot */
  onMove: (key: string, to: Zone | 'lead', all?: boolean) => void
  /** the lists a card's buttons move it to */
  moves: Zone[]
  /** every copy of the entry (see entryKey) in the picked printing */
  onPrint: (key: string, card: CardResult) => void
  sets: SetInfo[]
  onPreview: (card: CardResult | null) => void
  /** what an empty list says */
  empty: string
  /** the deck itself has views, an order and a search; the lists beside it are plain rows */
  main?: {
    view: View
    setView: (v: View) => void
    sort: SortBy
    setSort: (s: SortBy) => void
    filter: DeckFilter
    setFilter: (f: DeckFilter) => void
    /** the deck's Commander bracket, for the Bracket sort; null hides it */
    bracket?: Bracket | null
  }
}

/** The room the piles have: the panel's width, and the screen's height under the panel's own head. */
function usePileRoom(on: boolean) {
  const [room, setRoom] = useState({ width: 800, height: 600 })
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    const pane = el?.closest<HTMLElement>('.right')
    const head = el?.parentElement?.querySelector('.deck-view-head')
    if (!on || !el || !pane || !head) return
    const measure = () => {
      // on a phone the page scrolls, not the pane: its own height says nothing there
      const screen = Math.min(pane.clientHeight, window.innerHeight)
      // the overview's one line, the gaps and the panel's padding stand above and below the piles
      setRoom({ width: el.clientWidth, height: Math.max(320, screen - head.clientHeight - 126) })
    }
    measure()
    const watch = new ResizeObserver(measure)
    for (const part of [el, pane, head]) watch.observe(part)
    return () => watch.disconnect()
  }, [on])
  return { ref, room }
}

/** One of a deck's lists: the deck as piles, rows or whole cards, or the sideboard and Maybe list as rows beside it. */
export function DeckView({ zone, entries, onAdd, onRemove, onMove, moves, onPrint, sets, onPreview, empty, main }: Props) {
  const title = TITLES[zone]
  const view = main?.view ?? 'rows'
  const sort = main?.sort ?? 'type'
  const bracket = main?.bracket
  const filter = main?.filter ?? NO_FILTER
  const setFilter = (f: Partial<DeckFilter>) => main?.setFilter({ ...filter, ...f })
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
    for (const el of box.current?.querySelectorAll<HTMLElement>('.dentry.fresh') ?? []) {
      const title = el.closest('.dpile')?.querySelector('h4')
      if (flyIn(el.dataset.name!, el, () => title?.animate([{ color: '#fff3c9', textShadow: '0 0 14px var(--acc-hi)' }, { textShadow: '0 0 0 transparent' }], { duration: 700, easing: 'ease-out' })))
        el.getAnimations().forEach((a) => a.cancel())
    }
  })
  const drag = useRef<{ key: string; x: number; y: number; from: { x: number; y: number }; started: boolean } | null>(null)
  const startDrag = (key: string) => (e: PointerEvent) => {
    // a drag may start on a card's buttons, which cover most of a narrow row: a press that does not move still clicks them
    if (e.button !== 0) return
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
  /** Another list under the pointer, where a dragged card would go. */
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
    const to = d?.started && e.type === 'pointerup' ? dropTarget(e.clientX, e.clientY) : null
    if (d && to) {
      // the card left this list: it has no place here to remember
      setMoved(({ [d.key]: _gone, ...rest }) => rest)
      onMove(d.key, to.dataset.zone as Zone | 'lead', true)
    } else if (d?.started && (view !== 'piles' || e.type !== 'pointerup')) {
      // only a pile's card stays where it is dropped: rows and the grid keep their order
      setMoved(({ [d.key]: _back, ...rest }) => rest)
    }
  }
  const by = sort === 'bracket' && !bracket ? 'type' : sort
  const shown = main ? filterDeck(entries, filter) : entries
  const groups = groupDeck(shown, by, bracket)
  const { ref: field, room } = usePileRoom(view === 'piles')
  const piles = view === 'piles' ? fitPiles(groups, room.width, room.height) : null

  /** the cards slide from their old piles to the new ones */
  const sortBy = (to: SortBy) => {
    const cards = () => [...(box.current?.querySelectorAll<HTMLElement>('.dentry') ?? [])]
    const was = new Map(cards().map((el) => [el.dataset.key, el.getBoundingClientRect()]))
    flushSync(() => main?.setSort(to))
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
      {moves.map((to) => (
        <button key={to} className="small" disabled={!e.card} title={`Move one to ${MOVE[to].to}`} onClick={() => onMove(entryKey(e), to)} aria-label={`Move to ${MOVE[to].to}: ${e.name}`}>
          {MOVE[to].label}
        </button>
      ))}
    </div>
  )
  /** what every entry has in every view: its place in the drag, its preview and its key */
  const entry = (e: DeckEntry, kind: string) => {
    const key = entryKey(e)
    return {
      'data-key': key,
      'data-name': e.name,
      // a tap gives it the focus, which shows its buttons as the pointer does
      tabIndex: TOUCH ? -1 : undefined,
      className: `dentry ${kind} ${e.card ? '' : 'unknown'} ${moved[key] ? 'moved' : ''} ${dragging === key ? 'dragging' : ''}${fresh(key)}`,
      style: moved[key] && { transform: `translate(${moved[key].x}px, ${moved[key].y}px)` },
      onMouseEnter: () => e.card && !drag.current && onPreview(e.card),
      onPointerDown: startDrag(key),
      onPointerMove: moveDrag,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    }
  }
  const tile = (e: DeckEntry, kind: string, width: number) => (
    <div key={entryKey(e)} {...entry(e, kind)}>
      {e.card ? <CardTile card={toCard(e.card)} width={width} stacked={e.count} /> : <div className="unknown-card">{e.name}</div>}
      {e.card && <PrintsChip card={e.card} onOpen={() => setPicking(e)} plain />}
      {controls(e)}
    </div>
  )
  const heading = (title: string, list: DeckEntry[]) => (
    <h4>
      {title} <span className="muted">{count(list)}</span>
    </h4>
  )

  return (
    <section ref={box} className="deck-view" data-zone={zone} data-testid={`deck-${title.toLowerCase()}`}>
      <header className="deck-view-head">
        <h3>
          {title} <span className="muted">({count(entries)})</span>
        </h3>
        {main && (
          <>
            <input type="search" className="deck-find" value={filter.text} onChange={(e) => setFilter({ text: e.target.value })} placeholder="Find in this deck" title="Name, type or rules text" aria-label="Find in this deck" />
            {view === 'piles' && Object.keys(moved).length > 0 && (
              <button className="small" onClick={() => setMoved({})} title="Put every dragged card back in its pile">
                Reset view
              </button>
            )}
            <select value={by} onChange={(e) => sortBy(e.target.value as SortBy)} aria-label="Sort by">
              {SORTS.filter((s) => s.id !== 'bracket' || bracket).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <span className="view-switch" role="group" aria-label="Show the deck as">
              {VIEWS.map((v) => (
                <button key={v.id} className={`small ${view === v.id ? 'on' : ''}`} aria-pressed={view === v.id} title={v.title} onClick={() => view !== v.id && viewSwap(() => (setMoved({}), main.setView(v.id)))}>
                  {view === v.id && <Pill name="pill-deck-view" />}
                  {v.label}
                </button>
              ))}
            </span>
            {entries.length > 0 && (
              <div className="deck-types" role="group" aria-label="Show only">
                {[...TYPE_ORDER, 'Other', 'Unknown'].map((t) => {
                  const n = count(entries.filter((e) => typeOf(e) === t))
                  return (
                    n > 0 && (
                      <button key={t} className={`tog ${filter.type === t ? 'on' : ''}`} aria-pressed={filter.type === t} onClick={() => setFilter({ type: filter.type === t ? '' : t })}>
                        {t} <span className="muted">{n}</span>
                      </button>
                    )
                  )
                })}
                {isFiltered(filter) && (
                  <button className="link" onClick={() => setFilter(NO_FILTER)}>
                    Show all
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </header>
      {entries.length === 0 && <p className="muted pad">{empty}</p>}
      {entries.length > 0 && shown.length === 0 && <p className="muted pad">No card in this deck matches. Press Show all to see it whole.</p>}
      {piles ? (
        <div ref={field} className="piles" style={{ '--card': `${piles.card}px`, '--strip': `${piles.strip}px`, '--badge': `${badgeTop(piles.card)}px` } as CSSProperties} onMouseLeave={() => onPreview(null)}>
          {piles.columns.map((column) => (
            <div key={`${column[0].title}|${entryKey(column[0].entries[0])}`} className="dcol">
              {column.map((p) => (
                <div key={p.title} className="dpile">
                  {p.more ? <h4 aria-hidden="true">&nbsp;</h4> : heading(p.title, groups.find((g) => g.title === p.title)!.entries)}
                  <div className="dpile-cards">{p.entries.map((e) => tile(e, 'dpile-card', piles.card))}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : view === 'cards' ? (
        <div className="whole-cards" onMouseLeave={() => onPreview(null)}>
          {groups.map((g) => (
            <div key={g.title}>
              {heading(g.title, g.entries)}
              <div className="whole-row">{g.entries.map((e) => tile(e, 'whole-card', 150))}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="deck-list" onMouseLeave={() => onPreview(null)}>
          {groups.map((g) => (
            <div key={g.title} className="drows">
              {main && heading(g.title, g.entries)}
              {g.entries.map((e) => (
                <div key={entryKey(e)} {...entry(e, 'row-line')}>
                  <b className="qty">{e.count}</b>
                  {e.card && <img className="row-art" src={imageCandidates(toCard(e.card))[0]} alt="" loading="lazy" draggable={false} onError={(ev) => (ev.currentTarget.style.visibility = 'hidden')} />}
                  <span className="n" title={e.name}>
                    {e.name}
                    {e.card?.prismImplemented && <PrismBadge />}
                  </span>
                  {e.card && <ManaCost cost={e.card.manaCost} size={13} />}
                  {e.card && <PrintsChip card={e.card} onOpen={() => setPicking(e)} plain />}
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
