import { PrismBadge } from '../../components/PrismBadge'
import { Pill, viewSwap } from '../../lib/viewSwap'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CardQuery, CardResult, SetInfo } from '../../protocol/dto'
import { CardTile } from '../../components/CardTile'
import { ManaCost, ManaSymbol } from '../../lib/richText'
import { MOST, pressMana, type ManaRange } from '../../lib/manaRange'
import { markLaunch } from '../../lib/deckFlight'
import { toCard } from '../../lib/deckModel'
import { useStore } from '../../state/store'
import { PrintPicker, PrintsChip } from './PrintPicker'
import { Skel } from '../../components/Skeleton'

const COLORS = ['W', 'U', 'B', 'R', 'G', 'C']
const TYPES = ['Land', 'Creature', 'Artifact', 'Sorcery', 'Instant', 'Enchantment', 'Planeswalker']
const RARITIES = ['Common', 'Uncommon', 'Rare', 'Mythic', 'Special']
const PAGE = 60

interface Copies {
  deck: number
  side: number
  maybe: number
}

interface Props {
  /** `second`: to where the second button puts it. anyPrint false: a printing picked on purpose, kept apart from the card's other prints in the deck */
  onAdd: (card: CardResult, second: boolean, anyPrint?: boolean) => void
  /** the second button's name and the list it adds to, by card: the sideboard, the Maybe list or the commander's slot */
  second: (card: CardResult) => { label: string; to: string }
  onFold: () => void
  onPreview: (card: CardResult | null) => void
  sets: SetInfo[]
  /** copies of a card name already in the deck and beside it, shown beside its add buttons */
  countOf: (name: string) => Copies
  /** names of the deck's commanders, whose colors the search can keep to */
  commanders: string[]
}

/** A double-click that started on a button (an add button, the prints chip) already did that button's job. */
const onControl = (e: React.MouseEvent) => (e.target as Element).closest('button, a, input, select, label') !== null

function Toggle({ on, label, title, onClick, className = '' }: { on: boolean; label: React.ReactNode; title: string; onClick: (e: React.MouseEvent) => void; className?: string }) {
  return (
    <button className={`tog ${className} ${on ? 'on' : ''}`} title={title} aria-pressed={on} onClick={onClick}>
      {label}
    </button>
  )
}

/** thin line pictures for the type filters, drawn in the text colour on a 16 unit grid */
const TYPE_GLYPH: Record<string, string> = {
  Land: 'M2 13 6.5 5l3 5 1.5-2.5L14 13z',
  Creature: 'M4 3c1 3 1 6 0 10M8 2.5c1 3.5 1 7.5 0 11M12 3c1 3 1 6 0 10',
  Artifact: 'M8 1.8 13.5 5v6L8 14.2 2.5 11V5zM2.5 5 8 8.2 13.5 5M8 8.2v6',
  Sorcery: 'M8 14c-3 0-4.5-2-4.5-4.2C3.5 6.5 7 5.5 6.5 2c2.5 1.2 6 4 6 7.6C12.5 12 11 14 8 14zM8 14c-1.2 0-2-.8-2-2 0-1.5 2-2.2 2-3.8 1 .8 2 2.2 2 3.8 0 1.2-.8 2-2 2z',
  Instant: 'M9.5 1.5 3.5 9h4l-1 5.5 6-7.5h-4z',
  Enchantment: 'M8 2v3M8 11v3M2 8h3M11 8h3M4 4l2 2M10 10l2 2M12 4l-2 2M6 10l-2 2',
  Planeswalker: 'M8 1.5v13M4.5 4v6.5M11.5 4v6.5M2 14.5h12',
}

/** Flip one value in a list; alt keeps only it, ctrl keeps everything else, as the original's toggles do. */
/** "2 + 1" beside a result: copies in the deck and beside it, nothing when there are none */
function InDeck({ n }: { n: Copies }) {
  const beside = n.side + n.maybe
  if (!n.deck && !beside) return null
  const text = [`${n.deck} in the deck`, n.side && `${n.side} in the sideboard`, n.maybe && `${n.maybe} in the Maybe list`].filter(Boolean).join(', ')
  return (
    <span className="in-deck" title={text}>
      <span aria-hidden="true">{beside ? `${n.deck} + ${beside}` : n.deck}</span>
      <span className="sr-only">{text}</span>
    </span>
  )
}

function flip(list: string[], all: string[], value: string, e: React.MouseEvent): string[] {
  if (e.altKey) return [value]
  if (e.ctrlKey || e.metaKey) return all.filter((v) => v !== value)
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

/** The original's card selector: search by text with name, type and rules switches, filter by colour, type, rarity and set. */
/** A "+1" that rises off the pointer where a card was added, and goes. Only with motion on. */
function plusOne(x: number, y: number) {
  if (document.documentElement.dataset.motion !== 'on') return
  const chip = document.createElement('span')
  chip.className = 'plus-one'
  chip.textContent = '+1'
  chip.setAttribute('aria-hidden', 'true')
  chip.style.left = `${x}px`
  chip.style.top = `${y}px`
  chip.addEventListener('animationend', () => chip.remove())
  document.body.append(chip)
}

export function CardBrowser({ onAdd, second, onFold, onPreview, sets, countOf, commanders }: Props) {
  const add = (c: CardResult, side: boolean, e: React.MouseEvent) => {
    markLaunch(c.name, (e.currentTarget as HTMLElement).closest('.result'))
    onAdd(c, side)
    // a key press has no pointer: rise off the button instead
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    plusOne(e.clientX || r.left + r.width / 2, e.clientY || r.top)
  }
  const rpc = useStore((s) => s.rpc)
  const [text, setText] = useState('')
  const [fields, setFields] = useState({ names: true, types: false, rules: false })
  const [colors, setColors] = useState<string[]>([])
  const [types, setTypes] = useState<string[]>([])
  const [rarities, setRarities] = useState<string[]>([])
  const [set, setSet] = useState('')
  const [prismOnly, setPrismOnly] = useState(false)
  const [mana, setMana] = useState<ManaRange>(null)
  const [fitting, setFitting] = useState(false)
  const fits = fitting ? commanders.join('|') : ''
  const [unique, setUnique] = useState(true)
  const [picking, setPicking] = useState<CardResult | null>(null)
  const [images, setImages] = useState(true)
  const [cards, setCards] = useState<CardResult[]>([])
  const [more, setMore] = useState(false)
  // busy from the start: the first search is on its way, the list is not empty
  const [busy, setBusy] = useState(true)
  const [failed, setFailed] = useState<string | null>(null)
  const request = useRef(0)

  const query = useMemo(
    (): Omit<CardQuery, 'offset'> => ({
      text,
      inNames: fields.names,
      inTypes: fields.types,
      inRules: fields.rules,
      colors: colors.join(''),
      types: types.map((t) => t.toUpperCase()),
      rarities: rarities.map((r) => r.toUpperCase()),
      sets: set ? [set] : [],
      manaValueMin: (mana?.[0] ?? null) as number,
      manaValueMax: (mana && mana[1] < MOST ? mana[1] : null) as number,
      fits: fits ? fits.split('|') : [],
      unique,
      prismOnly,
      limit: PAGE,
    }),
    [text, fields, colors, types, rarities, set, unique, prismOnly, mana, fits],
  )

  const run = async (offset: number) => {
    const mine = ++request.current
    setBusy(true)
    try {
      const { result } = await rpc<{ result: { cards: CardResult[]; more: boolean } }>('cardSearch', { query: { ...query, offset } })
      if (mine !== request.current) return
      setCards((old) => (offset ? [...old, ...result.cards] : result.cards))
      setMore(result.more)
      setFailed(null)
    } catch (e) {
      if (mine === request.current) setFailed(e instanceof Error ? e.message : String(e))
    } finally {
      if (mine === request.current) setBusy(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => void run(0), 250)
    return () => clearTimeout(timer)
    // run reads `query`, which is what this reacts to
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  const clear = () => {
    setText('')
    setColors([])
    setTypes([])
    setRarities([])
    setSet('')
    setPrismOnly(false)
    setMana(null)
    setFitting(false)
  }

  return (
    <section className="browser" data-testid="card-browser">
      <div className="browser-head">
        <h2 className="panel-tab">Add cards</h2>
        <button className="small fold" onClick={onFold} title="Put the card search away and give the deck its room">
          Fold away
        </button>
      </div>
      <div className="search-row">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search cards, or mana symbols like {W}" aria-label="Search cards" />
        <button className="small" onClick={clear}>
          Clear
        </button>
      </div>
      <div className="filter-row">
        <label className="check">
          <input type="checkbox" checked={fields.names} onChange={() => setFields({ ...fields, names: !fields.names })} /> Names
        </label>
        <label className="check">
          <input type="checkbox" checked={fields.types} onChange={() => setFields({ ...fields, types: !fields.types })} /> Types
        </label>
        <label className="check">
          <input type="checkbox" checked={fields.rules} onChange={() => setFields({ ...fields, rules: !fields.rules })} /> Rules
        </label>
        <label className="check" title="Show only the first card found of every name">
          <input type="checkbox" checked={unique} onChange={() => setUnique(!unique)} /> Unique
        </label>
        <span className="spacer" />
        <span className="view-switch">
          <button className={`small ${images ? 'on' : ''}`} onClick={() => viewSwap(() => setImages(true), true)} title="Show the cards as pictures">
            {images && <Pill name="pill-cards" />}
            Cards
          </button>
          <button className={`small ${!images ? 'on' : ''}`} onClick={() => viewSwap(() => setImages(false))} title="Show the cards as a list">
            {!images && <Pill name="pill-cards" />}
            List
          </button>
        </span>
      </div>
      <div className="filter-row">
        {COLORS.map((c) => (
          <Toggle key={c} on={colors.includes(c)} className={`color-${c} sym`} label={<ManaSymbol symbol={c} size={20} />} title={`${c === 'C' ? 'Colorless' : c}. Alt-click keeps only this, ctrl-click keeps all the others.`} onClick={(e) => setColors(flip(colors, COLORS, c, e))} />
        ))}
        <span className="sep" />
        {RARITIES.map((r) => (
          <Toggle key={r} on={rarities.includes(r)} className={`rarity-${r}`} label={<><span className="rarity-gem" aria-hidden="true" /><span className="sr-only">{r}</span></>} title={r} onClick={(e) => setRarities(flip(rarities, RARITIES, r, e))} />
        ))}
      </div>
      <div className="filter-row wrap">
        {TYPES.map((t) => (
          <Toggle key={t} on={types.includes(t)} label={<><svg className="type-glyph" viewBox="0 0 16 16" aria-hidden="true"><path d={TYPE_GLYPH[t]} /></svg>{t}</>} title={`${t}. Alt-click keeps only this, ctrl-click keeps all the others.`} onClick={(e) => setTypes(flip(types, TYPES, t, e))} />
        ))}
      </div>
      <div className="filter-row mana-row" role="group" aria-label="Mana value">
        <span className="muted small-text">Mana value</span>
        {Array.from({ length: MOST + 1 }, (_, n) => (
          <Toggle key={n} on={!!mana && n >= mana[0] && n <= mana[1]} label={n === MOST ? `${n}+` : n} title={`Mana value ${n}${n === MOST ? ' or more' : ''}. Press a second one for a range`} onClick={() => setMana(pressMana(mana, n))} />
        ))}
        {commanders.length > 0 && <Toggle on={fitting} label="Fits my commander" title={`Only cards in the colors of ${commanders.join(' and ')}`} onClick={() => setFitting(!fitting)} />}
      </div>
      <div className="filter-row">
        <Toggle label="◆ Prism cards" title="Only cards implemented by Prism" on={prismOnly} onClick={() => setPrismOnly(!prismOnly)} />
        <select value={set} onChange={(e) => setSet(e.target.value)} aria-label="Set">
          <option value="">Any set</option>
          {sets.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name} ({s.code})
            </option>
          ))}
        </select>
        <span className="muted small-text" title="Number of cards currently shown">
          {cards.length}
          {more ? '+' : ''} cards {busy ? '…' : ''}
        </span>
      </div>

      {failed && (
        <p className="bad small-text">
          {failed}{' '}
          <button className="small" onClick={() => void run(0)}>
            Try again
          </button>
        </p>
      )}
      {/* old results dim while a new search runs; the first search shows a shimmering grid */}
      <div className={`results ${images ? 'images' : 'list'} ${busy && cards.length ? 'stale' : ''}`} onMouseLeave={() => onPreview(null)} aria-busy={busy}>
        {busy && !cards.length && Array.from({ length: images ? 12 : 10 }, (_, i) => (images ? <span key={i} className="skel card" style={{ width: 118, animationDelay: `${i * 60}ms` }} /> : <Skel key={i} w={`${50 + ((i * 17) % 40)}%`} />))}
        {images
          ? cards.map((c) => (
              <div key={`${c.setCode}|${c.number}|${c.name}`} className="result" onMouseEnter={() => onPreview(c)} onFocus={() => onPreview(c)} onDoubleClick={(e) => !onControl(e) && add(c, e.altKey, e)} title={`Double-click to add to the deck, alt + double-click for ${second(c).to}`}>
                <CardTile card={toCard(c)} width={118} />
                <PrintsChip card={c} onOpen={() => setPicking(c)} />
                <InDeck n={countOf(c.name)} />
                <div className="result-buttons">
                  <button className="small" onClick={(e) => add(c, false, e)} aria-label={`Deck: add ${c.name}`}>
                    + Deck
                  </button>
                  <button className="small" onClick={(e) => add(c, true, e)} title={`Add to ${second(c).to}`} aria-label={`${second(c).label}: add ${c.name} to ${second(c).to}`}>
                    + {second(c).label}
                  </button>
                </div>
              </div>
            ))
          : cards.map((c) => (
              <div key={`${c.setCode}|${c.number}|${c.name}`} className="row-line" onMouseEnter={() => onPreview(c)} onFocus={() => onPreview(c)} onDoubleClick={(e) => !onControl(e) && add(c, e.altKey, e)}>
                <span className="n">{c.name}{c.prismImplemented && <PrismBadge />}</span>
                <ManaCost cost={c.manaCost} size={13} />
                <span className="t muted">{[...c.supertypes, ...c.types].join(' ')}</span>
                <span className="muted">{c.setCode}</span>
                <PrintsChip card={c} onOpen={() => setPicking(c)} />
                <InDeck n={countOf(c.name)} />
                <button className="small" onClick={(e) => add(c, false, e)} aria-label={`Deck: add ${c.name}`}>
                  Deck
                </button>
                <button className="small" onClick={(e) => add(c, true, e)} title={`Add to ${second(c).to}`} aria-label={`${second(c).label}: add ${c.name} to ${second(c).to}`}>
                  {second(c).label}
                </button>
              </div>
            ))}
        {!busy && cards.length === 0 && !failed && <p className="muted">No cards match.</p>}
        {more && (
          <button className="load-more" onClick={() => void run(cards.length)} disabled={busy}>
            Show more
          </button>
        )}
      </div>
      {picking && (
        <PrintPicker
          card={picking}
          sets={sets}
          action={`add it to the deck, alt-click for ${second(picking).to}`}
          onPreview={onPreview}
          onClose={() => setPicking(null)}
          onPick={(p, alt) => {
            onAdd(p, alt, false)
            setPicking(null)
          }}
        />
      )}
    </section>
  )
}
