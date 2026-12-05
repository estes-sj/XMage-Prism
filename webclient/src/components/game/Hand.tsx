import { memo, useMemo, useRef, useState } from 'react'
import type { Card } from '../../protocol/messages'
import { useElementSize } from '../../lib/useElementSize'
import { useSettings, type HandSort } from '../../lib/useSettings'
import { useUi } from '../../lib/useUi'
import { handFocus, handLayout } from '../../lib/handLayout'
import { useStore } from '../../state/store'
import { CardTile, type Highlight } from '../CardTile'
import { DRAG_TYPE } from './table3d/seats'
import { why3dUnavailable } from '../../lib/webgl'
import { FloatingWindow } from './ZoneViewer'

type Interaction = (card: Card) => { highlight: Highlight; uuid: string } | null

/** The type chips of the hand's filter: a card matches a chip when it has one of its types. */
const TYPE_GROUPS: { key: string; label: string; title?: string; types: string[] }[] = [
  { key: 'Land', label: 'Land', types: ['Land'] },
  { key: 'Creature', label: 'Creature', types: ['Creature'] },
  { key: 'Spell', label: 'Inst/sorc', title: 'Instants and sorceries', types: ['Instant', 'Sorcery'] },
  { key: 'Artifact', label: 'Art/ench', title: 'Artifacts and enchantments', types: ['Artifact', 'Enchantment'] },
  { key: 'Other', label: 'Other', types: [] },
]
const GROUPED = TYPE_GROUPS.flatMap((g) => g.types)
const inGroup = (card: Card, key: string) => {
  const group = TYPE_GROUPS.find((g) => g.key === key)!
  return group.types.length ? card.types.some((t) => group.types.includes(t)) : !card.types.some((t) => GROUPED.includes(t))
}
const typeRank = (card: Card) => {
  const i = TYPE_GROUPS.findIndex((g) => g.types.length && inGroup(card, g.key))
  return i < 0 ? TYPE_GROUPS.length : i
}

const SORTS: [HandSort, string][] = [
  ['dealt', 'As drawn'],
  ['cost', 'Mana value'],
  ['type', 'Type'],
  ['name', 'Name'],
]
const byName = (a: Card, b: Card) => a.name.localeCompare(b.name)
const COMPARE: Record<HandSort, ((a: Card, b: Card) => number) | null> = {
  dealt: null,
  cost: (a, b) => a.manaValue - b.manaValue || byName(a, b),
  type: (a, b) => typeRank(a) - typeRank(b) || a.manaValue - b.manaValue || byName(a, b),
  name: byName,
}

/** The hand in the chosen order, and which cards the filters keep bright. Shared by the row and the Show all window. */
function useHandView(cards: Card[], interaction: Interaction) {
  const sort = useSettings((s) => s.ui.handSort)
  const filter = useUi((s) => s.handFilter)
  const sorted = useMemo(() => {
    const compare = COMPARE[sort]
    return compare ? [...cards].sort(compare) : cards
  }, [cards, sort])
  const text = filter.text.trim().toLowerCase()
  const filtering = filter.playable || filter.types.length > 0 || text !== ''
  const matches = (card: Card) =>
    !filtering ||
    ((!filter.playable || (interaction(card)?.highlight ?? (card.playable ? 'playable' : null)) === 'playable') &&
      (filter.types.length === 0 || filter.types.some((key) => inGroup(card, key))) &&
      (text === '' || card.name.toLowerCase().includes(text) || card.rules.some((r) => r.toLowerCase().includes(text))))
  return { sorted, matches }
}

/** Sort, filter and Show all, above the hand and at the top of its window. */
function HandTools({ count, showAll }: { count?: number; showAll: boolean }) {
  const sort = useSettings((s) => s.ui.handSort)
  const setUi = useSettings((s) => s.setUi)
  const filter = useUi((s) => s.handFilter)
  const setFilter = useUi((s) => s.setHandFilter)
  const setWindow = useUi((s) => s.setHandWindow)
  const on = filter.playable || filter.types.length > 0 || filter.text !== ''
  const toggle = (key: string) => setFilter({ types: filter.types.includes(key) ? filter.types.filter((k) => k !== key) : [...filter.types, key] })
  return (
    <div className="hand-tools" data-testid="hand-tools">
      {count !== undefined && <span className="hand-count">{count} cards</span>}
      <select value={sort} onChange={(e) => setUi({ handSort: e.target.value as HandSort })} aria-label="Sort the hand" data-testid="hand-sort">
        {SORTS.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <button className={`hand-chip ${filter.playable ? 'on' : ''}`} aria-pressed={filter.playable} onClick={() => setFilter({ playable: !filter.playable })} data-testid="hand-filter-playable">
        Playable
      </button>
      {TYPE_GROUPS.map((g) => (
        <button key={g.key} title={g.title} className={`hand-chip ${filter.types.includes(g.key) ? 'on' : ''}`} aria-pressed={filter.types.includes(g.key)} onClick={() => toggle(g.key)} data-testid={`hand-filter-${g.key}`}>
          {g.label}
        </button>
      ))}
      <input type="search" value={filter.text} onChange={(e) => setFilter({ text: e.target.value })} placeholder="Find…" aria-label="Find in hand" data-testid="hand-search" />
      {on && (
        <button className="hand-chip" onClick={() => setFilter({ playable: false, types: [], text: '' })}>
          Clear
        </button>
      )}
      {showAll && (
        <button className="hand-chip" onClick={() => setWindow(true)} data-testid="hand-show-all">
          Show all
        </button>
      )}
    </div>
  )
}

const Slot = memo(function Slot({ card, width, left, z, dim, highlight, uuid }: { card: Card; width: number; left: number; z: number; dim: boolean; highlight: Highlight; uuid: string | null }) {
  // with the 3D table, a playable card can also be dragged onto it
  const draggable = useSettings((s) => s.ui.view === '3d') && !why3dUnavailable() && !!uuid
  return (
    <CardTile
      card={card}
      width={width}
      highlight={highlight}
      className={dim ? 'hand-card hand-dim' : 'hand-card'}
      // translate, not left: the spread around the pointer then runs on the compositor
      style={{ translate: `${left}px 0`, zIndex: z }}
      onClick={uuid ? () => void useStore.getState().answerUuid(uuid) : undefined}
      drag={draggable && uuid ? { type: DRAG_TYPE, value: uuid } : null}
    />
  )
})

interface Props {
  cards: Card[]
  interaction: Interaction
}

/** cards in hand from which the sort and filter column shows */
const TOOLS_FROM = 5
/** the column left of the cards, with the gap after it: beside the cards, so they keep the whole height */
const TOOLS_WIDTH = 158

/**
 * Your hand along the bottom. When it is too wide for the screen the cards overlap, and the row spreads around the card
 * under the pointer so it and its neighbours show whole.
 */
export const Hand = memo(function Hand({ cards, interaction }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const size = useElementSize(ref)
  const scale = useSettings((s) => s.ui.handScale)
  const { sorted, matches } = useHandView(cards, interaction)
  const [focus, setFocus] = useState<number | null>(null)

  const n = sorted.length
  const tools = n >= TOOLS_FROM
  const maxWidth = Math.round(200 * scale)
  const byHeight = Math.floor((size.h - 14) / 1.4)
  const row = size.w - 16 - (tools ? TOOLS_WIDTH : 0)
  // overlapping cards still show more than half of each, so the middle of every card can be pointed at without the
  // spread; past the smallest size a big hand overlaps further and the spread shows the card under the pointer
  const halfShown = Math.floor(row / (0.55 * n + 0.45))
  const width = Math.max(64, Math.min(maxWidth, byHeight, halfShown))
  const lefts = handLayout(n, width, row, focus !== null && focus < n ? focus : null)
  const overlapping = n > 1 && n * width + (n - 1) * 8 > row

  return (
    <div ref={ref} className={`hand ${tools ? 'with-tools' : ''}`} aria-label="hand" data-testid="hand">
      {tools && <HandTools count={n} showAll={overlapping} />}
      <div
        className="hand-row"
        onPointerMove={(e) => setFocus(handFocus(n, width, row, e.clientX - e.currentTarget.getBoundingClientRect().left))}
        onPointerLeave={() => setFocus(null)}
      >
        {size.w > 0 &&
          sorted.map((card, index) => {
            const i = interaction(card)
            const z = index === focus ? n + 1 : index + 1
            return <Slot key={card.id} card={card} width={width} left={lefts[index]} z={z} dim={!matches(card)} highlight={i?.highlight ?? null} uuid={i?.uuid ?? null} />
          })}
        {n === 0 && <span className="muted hand-empty">Your hand is empty.</span>}
      </div>
    </div>
  )
})

/** The whole hand as a grid of readable cards, sorted and filtered like the row. The table stays live behind it. */
export function HandWindow({ cards, interaction }: Props) {
  const setWindow = useUi((s) => s.setHandWindow)
  const { sorted, matches } = useHandView(cards, interaction)
  return (
    <FloatingWindow title={`Hand (${sorted.length})`} onClose={() => setWindow(false)} testId="hand-window" start={{ x: 120, y: 60 }}>
      <HandTools showAll={false} />
      <div className="card-grid">
        {sorted.map((card) => {
          const i = interaction(card)
          return (
            <div key={card.id} className="grid-card">
              <CardTile
                card={card}
                width={150}
                highlight={i?.highlight ?? null}
                className={matches(card) ? undefined : 'hand-dim'}
                onClick={
                  i
                    ? () => {
                        // the cast goes on, the window would only hide the table
                        setWindow(false)
                        void useStore.getState().answerUuid(i.uuid)
                      }
                    : undefined
                }
              />
            </div>
          )
        })}
      </div>
    </FloatingWindow>
  )
}
