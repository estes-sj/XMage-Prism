import type { Bracket, CardResult, DeckEntry, TokenPrint } from '../protocol/dto'
import type { Card } from '../protocol/messages'

export interface Deck {
  name: string
  main: DeckEntry[]
  side: DeckEntry[]
  /** token art chosen for what the deck's cards make: one printing per token name, or per name and power/toughness */
  tokens?: TokenPrint[]
  /** cards kept beside the deck while deciding; they never enter a game */
  maybe?: DeckEntry[]
}

/** the lists of a deck; the commander is kept in `side`, where the engine looks for it */
export type Zone = 'main' | 'side' | 'maybe'

export const EMPTY_DECK: Deck = { name: '', main: [], side: [] }

export const COLOR_NAMES: Record<string, string> = { W: 'White', U: 'Blue', B: 'Black', R: 'Red', G: 'Green', C: 'Colorless' }
export const TYPE_ORDER = ['Creature', 'Planeswalker', 'Instant', 'Sorcery', 'Enchantment', 'Artifact', 'Battle', 'Land'] as const
export const RARITIES = ['Common', 'Uncommon', 'Rare', 'Mythic', 'Special', 'Bonus', 'Land']

export const count = (list: DeckEntry[]) => list.reduce((n, e) => n + e.count, 0)

/** Tells two printings of a card apart: a list can hold the same name from two sets. */
export const entryKey = (e: { name: string; setCode: string; number: string }) => `${e.name}|${e.setCode}|${e.number}`

/**
 * One more copy, merging with the same printing, else (anyPrint) with the card already in the list whatever its printing.
 * A print picked on purpose passes anyPrint false and gets its own entry.
 */
export function addCard(list: DeckEntry[], card: CardResult, n = 1, anyPrint = true): DeckEntry[] {
  const exact = list.findIndex((e) => entryKey(e) === entryKey(card))
  const at = exact >= 0 || !anyPrint ? exact : list.findIndex((e) => e.name === card.name)
  if (at >= 0) return list.map((e, i) => (i === at ? { ...e, count: e.count + n } : e))
  return [...list, { name: card.name, setCode: card.setCode, number: card.number, count: n, card }]
}

/** n copies fewer of one printing (see entryKey), the card leaves the list at zero. */
export function removeCard(list: DeckEntry[], key: string, n = 1): DeckEntry[] {
  return list.flatMap((e) => (entryKey(e) !== key ? [e] : e.count - n > 0 ? [{ ...e, count: e.count - n }] : []))
}

/** Every copy of one entry (see entryKey) in another printing, merged with that printing if the list holds it already. */
export function setPrint(list: DeckEntry[], key: string, card: CardResult): DeckEntry[] {
  const e = list.find((x) => entryKey(x) === key)
  return e ? addCard(list.filter((x) => x !== e), card, e.count, false) : list
}

/** Each copy in a printing picked at random from the card's prints; cards without known prints stay as they are. */
export function randomizePrints(list: DeckEntry[], printsOf: (name: string) => CardResult[] | undefined, random = Math.random): DeckEntry[] {
  let out: DeckEntry[] = []
  for (const e of list) {
    const prints = printsOf(e.name)
    if (!e.card || !prints?.length) out = [...out, e]
    else for (let i = 0; i < e.count; i++) out = addCard(out, prints[Math.floor(random() * prints.length)], 1, false)
  }
  return out
}

export function setCount(list: DeckEntry[], name: string, n: number): DeckEntry[] {
  return n <= 0 ? list.filter((e) => e.name !== name) : list.map((e) => (e.name === name ? { ...e, count: n } : e))
}

/** One copy (or every copy) of an entry from one of the deck's lists to another, in the printing it has. */
export function moveCard(d: Deck, from: Zone, key: string, to: Zone, all = false): Deck {
  const entry = d[from]?.find((e) => entryKey(e) === key)
  if (!entry?.card || from === to) return d
  const n = all ? entry.count : 1
  return { ...d, [from]: removeCard(d[from]!, key, n), [to]: addCard(d[to] ?? [], entry.card, n, false) }
}

const rulesOf = (c: CardResult) => c.rules.join('\n').replace(/<[^>]*>/g, '')
export const isCompanion = (c: CardResult) => /^Companion\b/m.test(rulesOf(c))
/** Whether a card can sit in the command zone: the engine's rule (AbstractCommander), with Brawl's and Oathbreaker's planeswalkers. */
export const canLead = (c: CardResult) =>
  (c.supertypes.includes('Legendary') && (c.types.includes('Creature') || c.types.includes('Planeswalker') || c.subtypes.some((s) => ['Vehicle', 'Spacecraft', 'Background'].includes(s)))) ||
  /can be your commander/i.test(rulesOf(c))
/** Whether a second commander may join this one. */
export const canPair = (c: CardResult) => /\bPartner\b|Choose a Background|Friends forever|Doctor's companion/i.test(rulesOf(c)) || c.subtypes.includes('Doctor') || c.subtypes.includes('Background')

const COMMANDER_FORMAT = /commander|brawl|oathbreaker|tiny leaders/i

export interface SideParts {
  /** a deck with a commander, so the side holds no sideboard */
  commander: boolean
  /** an empty side and nothing that tells which kind of deck this will be */
  open: boolean
  commanders: DeckEntry[]
  companions: DeckEntry[]
  /** what is left for the sideboard */
  rest: DeckEntry[]
  /** cards the finished deck has with its commander, 0 when the format sets no number */
  size: number
}

/** What the side of a deck holds, by the format it is for (empty: any) and by what is in it. */
export function sideParts(deck: Pick<Deck, 'main' | 'side'>, format: string): SideParts {
  const known = (e: DeckEntry, is: (c: CardResult) => boolean) => !!e.card && is(e.card)
  let companions = deck.side.filter((e) => known(e, isCompanion))
  let commanders = deck.side.filter((e) => !companions.includes(e) && known(e, canLead))
  // a companion alone is the commander itself
  if (!commanders.length) [commanders, companions] = [companions.slice(0, 1), companions.slice(1)]
  const rest = deck.side.filter((e) => !companions.includes(e) && !commanders.includes(e))
  const shaped = commanders.length >= 1 && commanders.length <= 2 && companions.length <= 1 && !rest.length
  const playset = deck.main.some((e) => e.count > 1 && !e.card?.supertypes.includes('Basic'))
  const commander = COMMANDER_FORMAT.test(format) || (shaped && (count(deck.main) > 75 || (!format && !playset)))
  if (!commander) return { commander, open: !format && !deck.side.length && !playset, commanders: [], companions: [], rest: deck.side, size: 0 }
  return { commander, open: false, commanders, companions, rest, size: /brawl|oathbreaker/i.test(format) ? 60 : /tiny|unlimited/i.test(format) ? 0 : 100 }
}

export interface DeckFilter {
  text: string
  type: string
  /** the bar of the curve, 7 for seven or more; null for all */
  value: number | null
}
export const NO_FILTER: DeckFilter = { text: '', type: '', value: null }
export const isFiltered = (f: DeckFilter) => !!f.text.trim() || !!f.type || f.value !== null

/** The entries whose name, type line or rules hold every word, of one type and one mana value (lands have no place in the curve). */
export function filterDeck(list: DeckEntry[], f: DeckFilter): DeckEntry[] {
  const words = f.text.toLowerCase().split(/\s+/).filter(Boolean)
  return list.filter((e) => {
    const c = e.card
    const all = [e.name, ...(c ? [...c.supertypes, ...c.types, ...c.subtypes, rulesOf(c)] : [])].join(' ').toLowerCase()
    return words.every((w) => all.includes(w)) && (!f.type || typeOf(e) === f.type) && (f.value === null || (!!c && !isLand(e) && Math.min(c.manaValue, 7) === f.value))
  })
}

/** Every copy of the list as its own entry, in random order. */
export function shuffled(list: DeckEntry[], random = Math.random): DeckEntry[] {
  const out = list.flatMap((e) => Array<DeckEntry>(e.count).fill({ ...e, count: 1 }))
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export const isLand = (e: DeckEntry) => !!e.card?.types.includes('Land')
export const typeOf = (e: DeckEntry) => (e.card ? (TYPE_ORDER.find((t) => e.card!.types.includes(t)) ?? 'Other') : 'Unknown')

/** The deck as plain MTGO-style text: main, a blank line, then the sideboard or commander. What the lobby's box holds. */
export function toText(deck: Deck): string {
  const lines = (list: DeckEntry[]) => list.map((e) => `${e.count} ${e.name}`).join('\n')
  return deck.side.length ? `${lines(deck.main)}\n\n${lines(deck.side)}` : lines(deck.main)
}

const lettersOf = (c: CardResult) => (c.colors + c.manaCost).replace(/[^WUBRG]/g, '')

/**
 * The deck's colours as WUBRG letters, what replacement cards must fit: the commander's colours when the sideboard holds
 * only one or two legendary creatures, otherwise every colour in the main deck.
 */
export function deckColors(deck: Pick<Deck, 'main' | 'side'>): string {
  const commanders = deck.side.filter((e) => e.card?.supertypes.includes('Legendary') && e.card.types.includes('Creature'))
  const from = commanders.length >= 1 && commanders.length === deck.side.length && deck.side.length <= 2 ? commanders : deck.main
  const found = new Set(from.flatMap((e) => (e.card ? [...lettersOf(e.card)] : [])))
  return [...'WUBRG'].filter((ch) => found.has(ch)).join('')
}

export type SortBy = 'type' | 'cost' | 'color' | 'rarity' | 'name' | 'bracket'

export const SORTS: { id: SortBy; label: string }[] = [
  { id: 'type', label: 'Card type' },
  { id: 'cost', label: 'Casting cost' },
  { id: 'color', label: 'Color' },
  { id: 'rarity', label: 'Rarity' },
  { id: 'name', label: 'Name (A to Z)' },
  { id: 'bracket', label: 'Bracket' },
]

/** the bracket piles, in order: what pushes a Commander deck up first */
const BRACKET_PILES = ['Game Changer', 'Mass land denial', 'Extra turn', 'Other']

/** The entries in columns, like the original's piles: each column a heading and its cards in name order. */
export function groupDeck(list: DeckEntry[], by: SortBy, bracket?: Bracket | null): { title: string; entries: DeckEntry[] }[] {
  const groups = new Map<string, DeckEntry[]>()
  const put = (title: string, e: DeckEntry) => groups.set(title, [...(groups.get(title) ?? []), e])
  for (const e of list) {
    const c = e.card
    switch (by) {
      case 'type':
        put(typeOf(e), e)
        break
      case 'cost':
        put(isLand(e) ? 'Land' : c ? String(Math.min(c.manaValue, 7)) + (c.manaValue >= 7 ? '+' : '') : '?', e)
        break
      case 'color':
        put(!c ? '?' : c.colors.length > 1 ? 'Multicolor' : c.colors ? COLOR_NAMES[c.colors] : isLand(e) ? 'Land' : 'Colorless', e)
        break
      case 'rarity':
        put(c?.rarity || '?', e)
        break
      case 'bracket':
        put(bracket?.gameChangers.includes(e.name) ? 'Game Changer' : bracket?.landDenial.includes(e.name) ? 'Mass land denial' : bracket?.extraTurns.includes(e.name) ? 'Extra turn' : 'Other', e)
        break
      default:
        put(e.name[0]?.toUpperCase() ?? '?', e)
    }
  }
  const order = (t: string): number => {
    if (by === 'type') return (TYPE_ORDER as readonly string[]).indexOf(t) + (t === 'Other' ? 50 : 0)
    if (by === 'rarity') return RARITIES.indexOf(t)
    if (by === 'bracket') return BRACKET_PILES.indexOf(t)
    if (by === 'color') return ['White', 'Blue', 'Black', 'Red', 'Green', 'Multicolor', 'Colorless', 'Land'].indexOf(t)
    return t === 'Land' ? 99 : t.charCodeAt(0)
  }
  return [...groups.entries()]
    .sort((a, b) => order(a[0]) - order(b[0]) || a[0].localeCompare(b[0]))
    .map(([title, entries]) => ({ title, entries: entries.sort((a, b) => (by === 'name' ? 0 : (a.card?.manaValue ?? 0) - (b.card?.manaValue ?? 0)) || a.name.localeCompare(b.name)) }))
}

export interface Stats {
  total: number
  lands: number
  spells: number
  averageValue: number
  /** copies by mana value, 0 to 7 (7 means 7 or more), lands left out */
  curve: number[]
  /** cards by colour letter, a gold card counts once for each of its colours */
  colors: Record<string, number>
  /** coloured mana symbols in the costs, what the basic lands should follow */
  symbols: Record<string, number>
  types: Record<string, number>
  /** the curve split by colour: one letter, M for a gold card, C for colourless */
  curveColors: Record<string, number>[]
  /** spells and lands by rarity */
  rarities: Record<string, number>
}

export function statsOf(list: DeckEntry[]): Stats {
  const stats: Stats = { total: 0, lands: 0, spells: 0, averageValue: 0, curve: Array(8).fill(0), colors: {}, symbols: {}, types: {}, curveColors: Array.from({ length: 8 }, () => ({})), rarities: {} }
  let valueSum = 0
  for (const e of list) {
    stats.total += e.count
    stats.types[typeOf(e)] = (stats.types[typeOf(e)] ?? 0) + e.count
    const rarity = e.card?.rarity || 'Unknown'
    stats.rarities[rarity] = (stats.rarities[rarity] ?? 0) + e.count
    if (isLand(e)) {
      stats.lands += e.count
      continue
    }
    stats.spells += e.count
    const c = e.card
    if (!c) continue
    valueSum += c.manaValue * e.count
    stats.curve[Math.min(c.manaValue, 7)] += e.count
    const colour = c.colors.length > 1 ? 'M' : c.colors || 'C'
    const slot = stats.curveColors[Math.min(c.manaValue, 7)]
    slot[colour] = (slot[colour] ?? 0) + e.count
    for (const ch of c.colors || 'C') stats.colors[ch] = (stats.colors[ch] ?? 0) + e.count
    for (const m of c.manaCost.matchAll(/\{([^}]+)}/g)) {
      for (const ch of 'WUBRG') if (m[1].includes(ch)) stats.symbols[ch] = (stats.symbols[ch] ?? 0) + e.count
    }
  }
  stats.averageValue = stats.spells ? valueSum / stats.spells : 0
  return stats
}

/** How many basic lands of each colour bring the main deck to `size`, in proportion to the coloured symbols. */
export function suggestLands(list: DeckEntry[], size: number): Record<string, number> {
  const stats = statsOf(list)
  const need = Math.max(0, size - stats.total)
  const sum = Object.values(stats.symbols).reduce((a, b) => a + b, 0)
  const out: Record<string, number> = { W: 0, U: 0, B: 0, R: 0, G: 0 }
  if (!need || !sum) return out
  let left = need
  for (const [c, n] of Object.entries(stats.symbols).sort((a, b) => b[1] - a[1])) {
    out[c] = Math.floor((need * n) / sum)
    left -= out[c]
  }
  const order = Object.keys(stats.symbols).sort((a, b) => stats.symbols[b] - stats.symbols[a])
  for (let i = 0; left > 0; i++, left--) out[order[i % order.length]]++
  return out
}

/** A card for the existing card picture, which was written for cards in a game. */
export function toCard(r: CardResult): Card {
  return {
    id: `${r.setCode}|${r.number}|${r.name}`,
    name: r.name,
    prismImplemented: r.prismImplemented,
    setCode: r.setCode,
    number: r.number,
    manaCost: r.manaCost,
    manaValue: r.manaValue,
    types: r.types,
    subtypes: r.subtypes,
    supertypes: r.supertypes,
    colors: r.colors.split(''),
    rules: r.rules,
    power: r.power,
    toughness: r.toughness,
    loyalty: r.loyalty,
    defense: '',
    faceDown: false,
    token: false,
    ability: false,
    commander: false,
    playable: false,
    canAttack: false,
    canBlock: false,
    zone: '',
    counters: [],
    targets: [],
    abilityId: '',
    abilityRule: '',
    imageFileName: '',
    imageNumber: 0,
  } as unknown as Card
}

/** A token printing drawn like a card: the image comes from the token table, by set, name and image number. */
export function tokenCard(t: TokenPrint): Card {
  const blank = { name: t.name, setCode: t.setCode, number: '', manaCost: '', manaValue: 0, types: ['Token'], subtypes: [], supertypes: [], colors: '', rarity: '', power: '', toughness: '', loyalty: '', rules: [] }
  return { ...toCard(blank), id: `token|${t.setCode}|${t.imageNumber}|${t.name}`, token: true, imageNumber: t.imageNumber }
}

/** The deck's choice for each token name, replacing an earlier one for the same name. */
/** Sets the art for a token name, or for the tokens of that name with one power and toughness (t.pt). */
export const chooseToken = (tokens: TokenPrint[] | undefined, t: TokenPrint): TokenPrint[] => [...(tokens ?? []).filter((x) => x.name !== t.name || (x.pt ?? null) !== (t.pt ?? null)), t]

export const BASIC_LANDS: Record<string, string> = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' }

const BASICS = /^(Snow-Covered )?(Plains|Island|Swamp|Mountain|Forest|Wastes)$/
/** The card that stands for a deck written as text: its commander (one or two cards after the blank line), else its most played spell. */
export function faceOf(text: string): string {
  // a .dck file marks its sideboard and commander with SB:, a pasted list puts them after a blank line
  const lines = text.trim().split('\n')
  const dck = lines.some((l) => l.startsWith('SB:'))
  const [main = '', side = ''] = dck ? [lines.filter((l) => !l.startsWith('SB:')).join('\n'), lines.filter((l) => l.startsWith('SB:')).map((l) => l.slice(3)).join('\n')] : text.trim().split(/\n\s*\n/)
  const rows = (part: string) =>
    part.split('\n').flatMap((l) => {
      // 4 Lightning Bolt, 4x Lightning Bolt (M10) 146, 4 [M10:146] Lightning Bolt
      const m = /^\s*(\d+)x?\s+(?:\[[^\]]*\]\s*)?(.+?)\s*(?:\(.*)?$/.exec(l)
      return m && !BASICS.test(m[2]) ? [{ count: Number(m[1]), name: m[2] }] : []
    })
  const commanders = rows(side)
  if (commanders.length >= 1 && commanders.length <= 2) return commanders[0].name
  return rows(main).sort((a, b) => b.count - a.count)[0]?.name ?? ''
}

/** What came into a list and what left it, by card name whatever the printing. */
export function changesOf(before: DeckEntry[], after: DeckEntry[]): Record<'in' | 'out', { name: string; count: number }[]> {
  const tally = new Map<string, number>()
  for (const e of after) tally.set(e.name, (tally.get(e.name) ?? 0) + e.count)
  for (const e of before) tally.set(e.name, (tally.get(e.name) ?? 0) - e.count)
  const list = [...tally].map(([name, count]) => ({ name, count }))
  return { in: list.filter((c) => c.count > 0), out: list.filter((c) => c.count < 0).map((c) => ({ ...c, count: -c.count })) }
}
