import { usePeek } from '../../lib/useShortScreen'
import { useSeatLook } from '../../lib/seatLook'
import { memo, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { Card, Player } from '../../protocol/messages'
import { CardImage } from '../CardImage'
import { useElementSize } from '../../lib/useElementSize'
import { useSettings, type HandSort } from '../../lib/useSettings'
import { isRoom } from '../../lib/looks'
import { useTableArena } from '../../lib/tableArena'
import { useUi } from '../../lib/useUi'
import { handFocus, handLayout } from '../../lib/handLayout'
import { useStore } from '../../state/store'
import { CardTile, type Highlight } from '../CardTile'
import { DRAG_TYPE } from './table3d/seats'
import { startHandDrag } from './handDrop'
import { FloatingWindow } from './ZoneViewer'
import { ZoneExile, ZoneGrave, ZoneLibrary } from './forge'
import { cardInteraction } from './interaction'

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
export const COMPARE: Record<HandSort, ((a: Card, b: Card) => number) | null> = {
  dealt: null,
  cost: (a, b) => a.manaValue - b.manaValue || byName(a, b),
  type: (a, b) => typeRank(a) - typeRank(b) || a.manaValue - b.manaValue || byName(a, b),
  name: byName,
}

/** The hand in the chosen order, and which cards the filters keep bright. Shared by the row and the Show all window. */
export function useHandView(cards: Card[], interaction: Interaction) {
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
  return { sorted, matches, filtering }
}

/** Sort and filter, in the hand's popover and at the top of its window. */
function HandTools({ count }: { count?: number }) {
  const sort = useSettings((s) => s.ui.handSort)
  const setUi = useSettings((s) => s.setUi)
  const filter = useUi((s) => s.handFilter)
  const setFilter = useUi((s) => s.setHandFilter)
  const on = filter.playable || filter.types.length > 0 || filter.text !== ''
  const toggle = (key: string) => setFilter({ types: filter.types.includes(key) ? filter.types.filter((k) => k !== key) : [...filter.types, key] })
  return (
    <div className="hand-tools" data-testid="hand-tools">
      {count !== undefined && <span className="hand-count">{count === 1 ? '1 card' : `${count} cards`}</span>}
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
    </div>
  )
}

// a long press on a touch screen would start a drag instead of the card's zoom: there only the 3D table drags
const FINE = typeof matchMedia !== 'undefined' && matchMedia('(pointer: fine)').matches

/** on your own hand, while the game waits for you to play something */
const canAskWhy = (s: ReturnType<typeof useStore.getState>) => s.game?.prompt?.type === 'GAME_SELECT' && !s.demo && !s.remote && !s.game.watching && !s.game.replay

const Slot = memo(function Slot({ card, width, left, z, dim, highlight, uuid, lean }: { card: Card; width: number; left: number; z: number; /** degrees it leans in a fanned hand */ lean: number; dim: boolean; highlight: Highlight; uuid: string | null }) {
  const draggable = useSettings((s) => FINE || s.ui.view === '3d') && !!uuid
  // a card that cannot be played now says why when pressed
  const asks = useStore((s) => !uuid && canAskWhy(s))
  return (
    <CardTile
      card={card}
      width={width}
      highlight={highlight}
      className={dim ? 'hand-card hand-dim' : 'hand-card'}
      // translate, not left: the spread around the pointer then runs on the compositor
      // the outer cards of a fan lean away and lie a little lower
      style={{ translate: `${left}px ${((lean * lean * width) / 420).toFixed(1)}px`, rotate: lean ? `${lean}deg` : undefined, zIndex: z }}
      onClick={uuid ? () => void useStore.getState().answerUuid(uuid) : asks ? () => void useStore.getState().whyNot(card.id) : undefined}
      // a card you can play can also be dragged onto your battlefield
      drag={draggable && uuid ? { type: DRAG_TYPE, value: uuid, start: startHandDrag } : null}
    />
  )
})

/** Show all, and the hand's sort and filter behind a button. */
function SortButton({ count, showAll }: { count: number; showAll: boolean }) {
  const filter = useUi((s) => s.handFilter)
  const [open, setOpen] = useState(false)
  const filtering = filter.playable || filter.types.length > 0 || filter.text !== ''
  const showWindow = useUi((s) => s.setHandWindow)
  // a click anywhere outside the sort button and its popover, or Escape, closes it
  const toolsRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => !toolsRef.current?.contains(e.target as Node) && setOpen(false)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('pointerdown', away)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('pointerdown', away)
      window.removeEventListener('keydown', key)
    }
  }, [open])
  return (
    <div className="pile-tools" ref={toolsRef}>
      {showAll && (
        <button className="small" onClick={() => showWindow(true)} data-testid="hand-show-all">
          Show all
        </button>
      )}
      <button className={`small ${filtering ? 'on' : ''}`} title="Sort and filter your hand" aria-expanded={open} onClick={() => setOpen(!open)} data-testid="hand-tools-open">
        Sort ▾
      </button>
      {open && (
        <div className="pile-popover">
          <HandTools count={count} />
        </div>
      )}
    </div>
  )
}

/** Your library, graveyard and exile beside the hand, with the hand's sort and filter behind a button. */
function Piles({ player, count, showAll, tools }: { player: Player; count: number; showAll: boolean; tools: boolean }) {
  const openZone = useUi((s) => s.openZone)
  const look = useSeatLook()
  // a revealed top card (Oracle of Mul Daya) is played with a click, like a card in hand; one that cannot be played opens large
  const Library = player.topCard ? 'button' : 'div'
  const prompt = useStore((s) => s.game?.prompt ?? null)
  const step = useStore((s) => s.game?.state?.step ?? null)
  const top = player.topCard && !!player.you && cardInteraction(prompt, player.topCard, true, step)
  const zone = (z: 'graveyard' | 'exile', name: string) => {
    const cards = player[z]
    return (
      <button className="pile" onClick={() => openZone({ playerId: player.id, zone: z })} title={`Look at your ${name.toLowerCase()}`} data-testid={`pile-${z}`}>
        <span className="pile-name">
          {name} <b>{cards.length}</b>
        </span>
        <span className={`pile-cards ${cards.length ? '' : 'empty'}`} data-zone={z}>
          {cards.length > 0 ? <CardImage card={cards[cards.length - 1]} /> : z === 'graveyard' ? <ZoneGrave /> : <ZoneExile />}
        </span>
      </button>
    )
  }
  return (
    <div className="zone-piles" data-player={player.id} aria-label="Your zones" style={look(player).css}>
      {tools && <SortButton count={count} showAll={showAll} />}
      <Library
        className="pile"
        title={`${player.libraryCount} cards in your library${player.topCard ? `, on top: ${player.topCard.name}` : ''}${top ? ', click to play it' : ''}`}
        onClick={top ? () => void useStore.getState().answerUuid(top.uuid) : player.topCard ? () => openZone({ playerId: player.id, zone: 'library' }) : undefined}
        data-testid="pile-library"
      >
        <span className="pile-name">
          Library <b>{player.libraryCount}</b>
        </span>
        <span className={`pile-cards ${player.libraryCount ? '' : 'empty'} ${top ? 'lit' : ''}`} data-zone="library">
          {player.topCard ? <CardImage card={player.topCard} /> : player.libraryCount > 0 ? <span className="card-back" /> : <ZoneLibrary />}
        </span>
      </Library>
      {zone('graveyard', 'Graveyard')}
      {zone('exile', 'Exile')}
    </div>
  )
}

interface Props {
  cards: Card[]
  interaction: Interaction
}

/** cards in hand from which the sort and filter column shows */
const TOOLS_FROM = 5
/** the column left of the cards, with the gap after it: beside the cards, so they keep the whole height */
const TOOLS_WIDTH = 76
/** the piles right of the cards, with the sort and filter button */
const PILES_WIDTH = 276
/** in a room each pile lies in a tray with an edge */
const TRAYS_WIDTH = 38
/** how much of a card shows above the bottom edge when the hand peeks: its name and picture */
const SHOWN = 0.72

/**
 * Your hand along the bottom. When it is too wide for the screen the cards overlap, and the row spreads around the card
 * under the pointer so it and its neighbours show whole.
 */
export const Hand = memo(function Hand({ cards, interaction, owner }: Props & { owner?: Player }) {
  const ref = useRef<HTMLDivElement>(null)
  const size = useElementSize(ref)
  const scale = useSettings((s) => s.ui.handScale)
  const view = useSettings((s) => s.ui.handView)
  const { sorted, matches } = useHandView(cards, interaction)
  const [focus, setFocus] = useState<number | null>(null)

  const n = sorted.length
  // on a wide screen with a mouse the cards run off the bottom edge and rise whole under the pointer
  const peek = usePeek() && !!owner
  // the cards run off the edge in the peek views; the other views keep the piles beside whole cards
  const cut = peek && (view === 'peek' || view === 'open')
  // Peek and open: the pointer (or the keyboard) entering the cards raises the whole hand, larger; the dock lowers it
  const opens = cut && view === 'open'
  const open = useUi((s) => s.handOpen) && opens
  const tools = n >= TOOLS_FROM
  const maxWidth = Math.round(200 * scale)
  const byHeight = Math.floor(cut ? (size.h - 6) / (1.4 * SHOWN) : (size.h - 14) / 1.4)
  // High detail: the hand is held in the middle, below your board, as a slight fan
  const fanned = useSettings((s) => s.ui.highDetail) && peek
  const trays = isRoom(useTableArena()) || fanned
  const wide = size.w - 16 - (peek ? PILES_WIDTH + (trays ? TRAYS_WIDTH : 0) : tools ? TOOLS_WIDTH : 0)
  const leaning = fanned ? Math.min(1.3, 9 / n) : 0
  // the top corner of the outermost cards leans out by this much: they turn about a point 30% below their foot
  const out = (w: number) => Math.ceil(1.82 * w * Math.sin((((n - 1) / 2) * leaning * Math.PI) / 180))
  const row = wide - 2 * out(Math.min(Math.round(200 * scale), Math.floor(wide / (0.55 * n + 0.45))))
  // overlapping cards still show more than half of each, so the middle of every card can be pointed at without the
  // spread; past the smallest size a big hand overlaps further and the spread shows the card under the pointer
  const halfShown = Math.floor(row / (0.55 * n + 0.45))
  // a peeking card never gets so small that it floats above the bottom edge
  const smallest = cut ? Math.min(maxWidth, Math.max(64, Math.ceil(size.h / 1.4))) : 64
  // the larger view fills its taller area and lets a big hand overlap further, the spread shows the card under the pointer
  const width = Math.max(smallest, Math.min(maxWidth, byHeight, view === 'large' && peek ? Infinity : halfShown))
  // the open hand: a third larger, overlapping further (each card still shows 40%, the spread shows the one pointed at)
  const openWidth = Math.max(width, Math.min(Math.round(width * 1.3), 260, Math.floor(row / (0.4 * n + 0.6))))
  const w = open ? openWidth : width
  // how far the open hand rises so its cards stand whole above the bottom edge; the action bar rises with it
  const lift = Math.max(0, Math.round(openWidth * 1.4) + 12 - size.h)
  useEffect(() => {
    if (opens) useUi.setState({ handLift: lift })
    else if (useUi.getState().handOpen) useUi.setState({ handOpen: false })
  }, [opens, lift])
  // the card the keyboard is on, by id so a new sort order still raises it; the pointer's card wins while it is over the row
  const [keyFocus, setKeyFocus] = useState<string | null>(null)
  const keyIndex = keyFocus ? sorted.findIndex((c) => c.id === keyFocus) : -1
  const lastKeyIndex = useRef(-1)
  if (keyIndex >= 0) lastKeyIndex.current = keyIndex
  // a focused card that leaves the hand hands the focus to the card now in its place
  useEffect(() => {
    if (!keyFocus || keyIndex >= 0) return
    const next = sorted[Math.min(lastKeyIndex.current, sorted.length - 1)]
    const el = next && ref.current?.querySelector<HTMLElement>(`.hand-row [data-card-id="${CSS.escape(next.id)}"][tabindex]`)
    if (el) el.focus()
    else setKeyFocus(null)
  }, [keyFocus, keyIndex, sorted])
  const raised = focus !== null && focus < n ? focus : keyIndex >= 0 ? keyIndex : null
  const lefts = handLayout(n, w, row, raised)
  const lean = (i: number) => (fanned && i !== raised ? Math.round((i - (n - 1) / 2) * leaning * 100) / 100 : 0)
  // measured at rest, so that the row does not shift while it spreads
  const free = fanned && n > 0 ? Math.max(0, Math.round((wide - (handLayout(n, w, row, null)[n - 1] + w)) / 2)) : 0
  const overlapping = n > 1 && n * width + (n - 1) * 8 > row

  return (
    <div
      ref={ref}
      className={`hand ${peek ? 'peek' : tools ? 'with-tools' : ''}${open ? ' open' : ''}`}
      // how far a card has to rise to show whole
      style={cut ? ({ '--rise': `${Math.max(0, Math.round(width * 1.4) - size.h + 16)}px` } as CSSProperties) : undefined}
      aria-label="hand"
      data-testid="hand"
    >
      {tools && !peek && <SortButton count={n} showAll={overlapping} />}
      <div
        className="hand-row"
        style={free ? { marginLeft: free } : undefined}
        onPointerEnter={opens ? () => useUi.setState({ handOpen: true }) : undefined}
        onFocus={(e) => {
          if (opens) useUi.setState({ handOpen: true })
          const card = (e.target as HTMLElement).closest<HTMLElement>('[data-card-id]')
          if (card?.matches(':focus-visible')) setKeyFocus(card.dataset.cardId ?? null)
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null) && e.relatedTarget) setKeyFocus(null)
        }}
        onPointerMove={(e) => setFocus(handFocus(n, w, row, e.clientX - e.currentTarget.getBoundingClientRect().left))}
        onPointerLeave={() => setFocus(null)}
      >
        {keyIndex >= 0 && focus === null && (
          <span className="hand-focus-name" style={{ translate: `${lefts[keyIndex]}px 0`, width: w }} aria-hidden="true">
            {sorted[keyIndex].name}
          </span>
        )}
        {size.w > 0 &&
          sorted.map((card, index) => {
            const i = interaction(card)
            const z = index === raised ? n + 1 : index + 1
            return <Slot key={card.id} card={card} width={w} left={lefts[index]} z={z} lean={lean(index)} dim={!matches(card)} highlight={i?.highlight ?? null} uuid={i?.uuid ?? null} />
          })}
        {n === 0 && <span className="muted hand-empty">Your hand is empty.</span>}
      </div>
      {peek && owner && <Piles player={owner} count={n} showAll={overlapping} tools={tools} />}
    </div>
  )
})

/** the raised hand has its sort and filters only when it holds more cards than this */
const MANY = 10

/** The whole hand as a grid of readable cards, sorted and filtered like the row. The table stays live behind it. */
export function HandWindow({ cards, interaction }: Props) {
  const setWindow = useUi((s) => s.setHandWindow)
  const { sorted, matches, filtering } = useHandView(cards, interaction)
  const scale = useSettings((s) => s.ui.handScale)
  const grip = useRef<{ y: number; scale: number } | null>(null)
  const asks = useStore(canAskWhy)
  // the same 60-180% as the hand size setting, in its 5% steps
  const resize = (to: number) => {
    const next = Math.round(Math.min(1.8, Math.max(0.6, to)) * 20) / 20
    if (next !== scale) useSettings.getState().setUi({ handScale: next })
  }
  const keys: Record<string, number> = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1 }
  return (
    <FloatingWindow title={`Hand (${sorted.length})`} onClose={() => setWindow(false)} testId="hand-window" start={{ x: 120, y: 60 }}>
      {/* drag up for larger cards, down for smaller */}
      <div
        className="hand-grip"
        role="slider"
        tabIndex={0}
        aria-label="Card size"
        aria-valuemin={60}
        aria-valuemax={180}
        aria-valuenow={Math.round(scale * 100)}
        aria-valuetext={`${Math.round(scale * 100)}%`}
        onPointerDown={(e) => {
          grip.current = { y: e.clientY, scale }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => grip.current && resize(grip.current.scale + (grip.current.y - e.clientY) / 150)}
        onPointerUp={() => (grip.current = null)}
        onPointerCancel={() => (grip.current = null)}
        onKeyDown={(e) => {
          if (!(e.key in keys)) return
          e.preventDefault()
          resize(scale + keys[e.key])
        }}
        data-testid="hand-grip"
      />
      {(sorted.length > MANY || filtering) && <HandTools />}
      <div className="card-grid">
        {sorted.map((card) => {
          const i = interaction(card)
          return (
            <div key={card.id} className="grid-card">
              <CardTile
                card={card}
                width={Math.round(150 * scale)}
                highlight={i?.highlight ?? null}
                className={matches(card) ? undefined : 'hand-dim'}
                onClick={
                  i
                    ? () => {
                        // the cast goes on, the window would only hide the table
                        setWindow(false)
                        void useStore.getState().answerUuid(i.uuid)
                      }
                    : asks
                      ? () => (setWindow(false), void useStore.getState().whyNot(card.id))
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
