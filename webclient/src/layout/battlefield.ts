/**
 * Battlefield layout, a port of the original client's CardPluginImpl.sortPermanents and CardLayoutStrategyImpl:
 *
 * - three kinds of rows: creatures, lands and everything else, mirrored for the player at the top
 * - lands and tokens that are identical stack up (at most five), every other card stands alone
 * - attachments sit behind their host, peeking out above and to the left of it
 * - room is kept beside every stack for a tapped (rotated) card
 * - the card size starts at its maximum and shrinks until everything fits, below the minimum the rows scroll
 * - beyond the original: with `shareRows`, lands and other permanents first try to sit in the free space of the creature
 *   rows (right-aligned), which fits larger cards when the screen is wide and not tall
 * - with `rows`, a simpler board instead: every land of a name in one pile at the back, all other permanents in one row
 *   in front, both centred, the cards as large as the two rows allow and only tapped cards given room to turn; when one
 *   line fits larger cards (a wide board) and `shareRows` allows it, the piles sit at the end of the permanents' line instead
 *
 * It is a pure function of the permanents and the available size, so it is tested without a browser.
 */
import type { Card } from '../protocol/messages'

const GUTTER = 15
const EXTRA_CARD_SPACING_X = 0.04
const CARD_SPACING_Y = 0.03
const STACK_SPACING_X = 0.07
const STACK_SPACING_Y = 0.1
// rows fan a pile mostly sideways, to keep the two rows low
const PILE_SPACING_Y = 0.04
const ATTACHMENT_SPACING_Y = 0.13
const ATTACHMENT_OFFSET_X = 12
const ATTACHMENT_OFFSET_Y = 12
const ATTACHMENTS_MAX_COLUMNS = 10
const STACK_MAX = 5
// in rows, a pile of lands shows this many cards fanned, the rest lie hidden under the top one
const PILE_SHOWN = 4
const WIDTH_STEP = 6
export const CARD_ASPECT = 3.5 / 2.5

export interface LayoutOptions {
  width: number
  height: number
  /** the player at the top of the screen gets the rows in the opposite order */
  top: boolean
  minCardWidth: number
  maxCardWidth: number
  /** let lands and other permanents share the creature rows, with `rows` the one line of a wide board, default true */
  shareRows?: boolean
  /** lands grouped by name in a row behind the other permanents, see the top of the file */
  rows?: boolean
  /** artifacts that are not creatures go in the lands' row, to the right of them */
  artifactsWithLands?: boolean
  /** a narrow seat: with `rows`, what is no creature may stand beside the lands when that saves a row */
  tight?: boolean
  /** height over width of a card, default CARD_ASPECT; a compact landscape tile is turned only a little when tapped */
  aspect?: number
  /** creatures that attack: never in one pile with those that do not, so a click on either reaches it */
  attackers?: Set<string>
}

export interface Placed {
  x: number
  y: number
  /** higher is drawn on top */
  z: number
  /** an attachment drawn behind its host */
  attachment: boolean
}

export interface PlacedStack {
  /** the cards of the stack, bottom first */
  ids: string[]
  x: number
  y: number
}

export interface Layout {
  cardWidth: number
  cardHeight: number
  placed: Map<string, Placed>
  stacks: PlacedStack[]
  /** the height the rows need, larger than the available height only when the cards are at their minimum size */
  contentHeight: number
}

type RowType = 'land' | 'creature' | 'other'

interface Stack {
  cards: Card[]
  attachments: number
  columns: number
}

interface Dims {
  cardWidth: number
  cardHeight: number
  extraSpacingX: number
  spacingX: number
  spacingY: number
  stackX: number
  stackY: number
  attachmentY: number
}

const isLand = (c: Card) => c.types.includes('Land')
const isCreature = (c: Card) => c.types.includes('Creature')

function rowTypeOf(c: Card): RowType {
  if (isCreature(c)) return 'creature'
  return isLand(c) ? 'land' : 'other'
}

function sameList(a: string[], b: string[]) {
  return a.length === b.length && a.every((v, i) => v === b[i])
}

function countersKey(c: Card) {
  return c.counters
    .map((k) => `${k.name}:${k.count}`)
    .sort()
    .join('|')
}

/** Identical lands and tokens share a stack. Everything else, creature cards and spells alike, never does. */
function canStack(a: Card, b: Card): boolean {
  return (
    a.token === b.token &&
    a.name === b.name &&
    a.power === b.power &&
    a.toughness === b.toughness &&
    sameList(a.rules, b.rules) &&
    countersKey(a) === countersKey(b) &&
    (!isCreature(b) || a.permanent?.summoningSick === b.permanent?.summoningSick)
  )
}

function hasAttachments(c: Card) {
  return (c.permanent?.attachments.length ?? 0) > 0
}

/** The board at its usual smallest card size, or with cards down to `least` wide when that brings every row into view without scrolling. */
export function fitBattlefield(cards: Card[], options: LayoutOptions, least: number): Layout {
  const usual = layoutBattlefield(cards, options)
  if (usual.contentHeight <= options.height || least >= options.minCardWidth) return usual
  const small = layoutBattlefield(cards, { ...options, minCardWidth: least })
  return small.contentHeight <= options.height ? small : usual
}

export function layoutBattlefield(cards: Card[], options: LayoutOptions): Layout {
  const byId = new Map(cards.map((c) => [c.id, c]))
  // an attachment whose host is not on this battlefield is laid out as a normal card
  const attachedToHere = (c: Card) => !!c.permanent?.attachedTo && byId.has(c.permanent.attachedTo)

  const withLands = (c: Card) => isLand(c) || (!!options.artifactsWithLands && c.types.includes('Artifact') && !isCreature(c))
  const rowType = (c: Card): RowType => (withLands(c) && !isCreature(c) ? 'land' : rowTypeOf(c))

  // ---- stacks ----
  const attacks = (c: Card) => !!options.attackers?.has(c.id)
  function createStacks(type: RowType): Stack[] {
    const row: Stack[] = []
    for (const card of cards) {
      if (rowType(card) !== type || attachedToHere(card)) continue
      if ((!isLand(card) && !card.token) || (isCreature(card) && !card.token)) {
        row.push(newStack(card))
        continue
      }
      let insertAt = -1
      let joined = false
      for (let i = 0; i < row.length; i++) {
        const stack = row[i]
        const first = stack.cards[0]
        if (canStack(first, card) && attacks(first) === attacks(card)) {
          if (hasAttachments(first)) {
            insertAt = i // goes to the left of equal cards that carry attachments
            break
          }
          if (hasAttachments(card) || stack.cards.length === STACK_MAX) {
            insertAt = i + 1 // goes to the right
            continue
          }
          stack.cards.unshift(card)
          joined = true
          break
        }
        if (insertAt !== -1) break
      }
      if (joined) continue
      const stack = newStack(card)
      // attackers in a pile of their own, right beside the ones that stay home
      if (insertAt === -1 && options.attackers?.size) {
        const beside = row.findLastIndex((s) => canStack(s.cards[0], card))
        if (beside !== -1) insertAt = attacks(card) ? beside + 1 : beside
      }
      if (insertAt === -1) row.push(stack)
      else row.splice(insertAt, 0, stack)
    }
    return row
  }

  function attachmentInfo(host: Card, depth = 0): { columns: number; count: number } {
    let columns = depth + 1
    let count = 0
    for (const id of host.permanent?.attachments ?? []) {
      const a = byId.get(id)
      if (!a) continue
      count++
      if (hasAttachments(a)) {
        const inner = attachmentInfo(a, depth + 1)
        if (inner.columns > columns) {
          columns = inner.columns
          count += inner.count
        }
      }
    }
    return { columns, count }
  }

  function newStack(card: Card): Stack {
    if (hasAttachments(card)) {
      const info = attachmentInfo(card)
      return { cards: [card], attachments: info.count, columns: info.columns }
    }
    return { cards: [card], attachments: 0, columns: 0 }
  }

  // artifacts in the lands' row stay to the right of the lands, whatever came down first
  const allLands = (options.rows ? landPiles() : createStacks('land')).sort((a, b) => Number(isLand(b.cards[0])) - Number(isLand(a.cards[0])))
  // in rows a land that is a creature stands with the lands (landPiles), and must not hold a second place here
  const allCreatures = createStacks('creature').filter((s) => !options.rows || !isLand(s.cards[0]))
  const allOthers = createStacks('other')

  /** rows: every land of a name in one pile, tapped and untapped apart, and apart from lands that carry attachments */
  function landPiles(): Stack[] {
    const piles = new Map<string, Stack>()
    const out: Stack[] = []
    for (const card of cards) {
      if (!withLands(card) || attachedToHere(card)) continue
      if (hasAttachments(card) || isCreature(card)) {
        out.push(newStack(card))
        continue
      }
      const key = `${card.name}|${card.permanent?.tapped ? 't' : ''}|${countersKey(card)}`
      const pile = piles.get(key)
      if (pile) pile.cards.unshift(card)
      else {
        const stack = newStack(card)
        piles.set(key, stack)
        out.push(stack)
      }
    }
    return out
  }

  // ---- fit ----
  let dims = dimsFor(options.maxCardWidth)
  let rows: Stack[][] = []
  const fanned = (s: Stack) => (options.rows ? Math.min(s.cards.length, PILE_SHOWN) : s.cards.length) - 1
  // rows keep room to turn only beside a tapped card, the original beside every stack
  const turnRoom = (s: Stack) => (!options.rows || s.cards.some((c) => c.permanent?.tapped) ? dims.spacingX : dims.extraSpacingX)
  const stackWidth = (s: Stack) => dims.cardWidth + fanned(s) * dims.stackX + turnRoom(s) + ATTACHMENT_OFFSET_X * s.columns
  const stackHeight = (s: Stack) => dims.cardHeight + fanned(s) * dims.stackY + dims.spacingY + dims.attachmentY * s.attachments
  const rowWidth = (r: Stack[]) => (r.length === 0 ? 0 : r.reduce((w, s) => w + stackWidth(s), 0) + GUTTER * 2 - dims.extraSpacingX)
  const rowHeight = (r: Stack[]) => r.reduce((h, s) => Math.max(h, stackHeight(s)), 0)
  const rowsHeight = (rs: Stack[][]) => rs.reduce((h, r) => h + rowHeight(r), 0) - dims.spacingY + GUTTER * 2

  function dimsFor(cardWidth: number): Dims {
    const cardHeight = Math.round(cardWidth * (options.aspect ?? CARD_ASPECT))
    const extraSpacingX = Math.round(cardWidth * EXTRA_CARD_SPACING_X)
    return {
      cardWidth,
      cardHeight,
      extraSpacingX,
      // room for the tapped (rotated) card beside it; a landscape tile needs none
      spacingX: Math.max(0, cardHeight - cardWidth) + extraSpacingX,
      spacingY: Math.round(cardHeight * CARD_SPACING_Y),
      stackX: Math.round(cardWidth * STACK_SPACING_X),
      stackY: Math.round(cardHeight * (options.rows ? PILE_SPACING_Y : STACK_SPACING_Y)),
      attachmentY: Math.round(cardHeight * ATTACHMENT_SPACING_Y),
    }
  }

  /** Moves as many stacks of `source` into new rows as fit, returns nothing, `source` loses what was placed. */
  function wrap(source: Stack[], insertIndex: number) {
    const allowOverflow = dims.cardWidth <= options.minCardWidth
    let current: Stack[] = []
    const sourceHeight = rowHeight(source)
    for (let i = 0; i < source.length; i++) {
      const stack = source[i]
      const width = rowWidth(current)
      if (current.length > 0 && width + stackWidth(stack) > options.width) {
        if (!allowOverflow && width > options.width) break
        if (!allowOverflow && rowsHeight(rows) + sourceHeight > options.height) break
        rows.splice(insertIndex === -1 ? rows.length : insertIndex, 0, current)
        current = []
      }
      current.push(stack)
    }
    if (current.length > 0) {
      const width = rowWidth(current)
      if (allowOverflow || width <= options.width) {
        if (allowOverflow || rowsHeight(rows) + sourceHeight <= options.height) {
          rows.splice(insertIndex === -1 ? rows.length : insertIndex, 0, current)
        }
      }
    }
    for (const row of rows) for (const stack of row) {
      const at = source.indexOf(stack)
      if (at >= 0) source.splice(at, 1)
    }
  }

  /** Puts leftover stacks into the free space at the end of an existing row. */
  function fillRow(source: Stack[], row: Stack[]) {
    let width = rowWidth(row)
    while (source.length > 0) {
      const stack = source[0]
      width += stackWidth(stack)
      if (width > options.width) break
      if (stackHeight(stack) > rowHeight(row) && rowsHeight(rows) - rowHeight(row) + stackHeight(stack) > options.height) break
      row.push(source.shift()!)
    }
  }

  /**
   * Fewest rows: creatures first, then lands and other permanents fill the free space at the end of those rows, and only
   * what is left gets rows of its own.
   */
  function attemptShared(): boolean {
    rows = []
    const lands = [...allLands]
    const creatures = [...allCreatures]
    const others = [...allOthers]
    wrap(creatures, -1)
    const creatureRows = rows.length
    for (const row of rows) {
      fillRow(lands, row)
      fillRow(others, row)
    }
    wrap(lands, -1)
    wrap(others, -1)
    if (options.top && rows.length > creatureRows) {
      // the top player's lands and others sit above the creatures, nearest the opponent's side
      rows.unshift(...rows.splice(creatureRows))
    }
    return creatures.length === 0 && lands.length === 0 && others.length === 0
  }

  /** rows: the permanents in front and the land piles behind, each wrapped onto more lines only when they must */
  function attemptRows(): boolean {
    rows = []
    const front = [...allCreatures, ...allOthers]
    const back = [...allLands]
    const lines = (source: Stack[]) => {
      const out: Stack[][] = []
      let line: Stack[] = []
      for (const stack of source) {
        if (line.length && rowWidth([...line, stack]) > options.width) {
          out.push(line)
          line = []
        }
        line.push(stack)
      }
      if (line.length) out.push(line)
      return out
    }
    const fits = () => rows.every((r) => rowWidth(r) <= options.width) && rowsHeight(rows) <= options.height
    // everything on one line when that fits (a wide board), the land piles at its right end
    rows = [[...front, ...back]]
    if (options.shareRows !== false && front.length && back.length && fits()) return true
    const frontLines = lines(front)
    const backLines = lines(back)
    rows = options.top ? [...backLines, ...frontLines] : [...frontLines, ...backLines]
    if (fits()) return true
    if (options.tight && frontLines.length > 1 && back.length) {
      const usual = rows
      // the fewest that make it fit
      for (let n = 1; n <= allOthers.length; n++) {
        const [near, far] = [lines(front.slice(0, front.length - n)), lines([...back, ...front.slice(front.length - n)])]
        rows = options.top ? [...far, ...near] : [...near, ...far]
        if (fits()) return true
      }
      rows = usual
    }
    return false
  }

  let cardWidth = options.maxCardWidth
  // a few pixels count where cards are small
  const step = options.tight ? 2 : WIDTH_STEP
  for (;;) {
    dims = dimsFor(cardWidth)
    if (options.rows) {
      if (attemptRows() || cardWidth <= options.minCardWidth) break
      cardWidth = Math.max(options.minCardWidth, cardWidth - step)
      continue
    }
    if (options.shareRows !== false && attemptShared()) break
    rows = []
    const lands = [...allLands]
    const creatures = [...allCreatures]
    let others = [...allOthers]

    let addOthersIndex: number
    if (options.top) {
      wrap(lands, -1)
      wrap(others, rows.length)
      addOthersIndex = rows.length
      wrap(creatures, addOthersIndex)
    } else {
      wrap(creatures, -1)
      addOthersIndex = rows.length
      wrap(lands, rows.length)
      wrap(others, rows.length)
    }

    const storedRows = rows.map((r) => [...r])
    const storedOthers = [...others]
    for (const row of rows) fillRow(others, row)
    if (creatures.length === 0 && lands.length === 0 && others.length === 0) break

    rows = storedRows
    others = storedOthers
    wrap(others, addOthersIndex)
    for (const row of rows) fillRow(others, row)
    if (creatures.length === 0 && lands.length === 0 && others.length === 0) break

    if (cardWidth <= options.minCardWidth) break // the rows scroll, wrap() has accepted the overflow
    cardWidth = Math.max(options.minCardWidth, cardWidth - step)
  }

  // ---- positions ----
  const placed = new Map<string, Placed>()
  const placedStacks: PlacedStack[] = []
  let z = 1
  // rows sit in the middle of a board taller than they need
  let y = options.rows && rows.length ? GUTTER + Math.max(0, Math.floor((options.height - rowsHeight(rows)) / 2)) : GUTTER
  for (const row of rows) {
    let rowBottom = 0
    let x = GUTTER
    const hasCreatures = row.some((st) => rowType(st.cards[0]) === 'creature')
    const tailStart = row.findIndex((st) => (hasCreatures ? rowType(st.cards[0]) !== 'creature' : rowType(st.cards[0]) === 'other'))
    // rows are centred
    if (options.rows) x = Math.max(GUTTER, Math.round((options.width - rowWidth(row)) / 2) + GUTTER)
    for (let si = 0; si < row.length; si++) {
      const stack = row[si]
      // lands and other permanents that share a row with creatures, and other permanents on their own, sit at the right edge
      if (si === tailStart && !options.rows) {
        x = options.width - GUTTER + dims.extraSpacingX
        for (let i = si; i < row.length; i++) x -= stackWidth(row[i])
      }
      const n = stack.cards.length
      stack.cards.forEach((card, index) => {
        // a pile in rows fans its top cards, the others lie under the first of them
        const position = options.rows ? Math.min(n - index - 1, fanned(stack)) : n - index - 1
        const px = x + position * dims.stackX
        const py = y + position * dims.stackY
        // the card furthest down and to the right is on top, so it is the one that is fully visible
        placed.set(card.id, { x: px, y: py, z: z + (options.rows ? n - index - 1 : position), attachment: false })
      })
      z += n
      placedStacks.push({ ids: [...stack.cards].reverse().map((c) => c.id), x, y })
      rowBottom = Math.max(rowBottom, y + stackHeight(stack))
      x += stackWidth(stack)
    }
    y = rowBottom
  }

  // ---- attachments: behind the host, the host moves down and right to leave them visible ----
  const dx = Math.max(Math.floor(dims.cardWidth / ATTACHMENTS_MAX_COLUMNS), ATTACHMENT_OFFSET_X)
  const dy = Math.max(Math.floor(dims.cardHeight / ATTACHMENTS_MAX_COLUMNS), ATTACHMENT_OFFSET_Y)
  for (const row of rows) {
    for (const stack of row) {
      for (const host of stack.cards) {
        if (!hasAttachments(host)) continue
        const origin = placed.get(host.id)!
        const flat: { card: Card; depth: number }[] = []
        const collect = (h: Card, depth: number) => {
          for (const id of h.permanent?.attachments ?? []) {
            const a = byId.get(id)
            if (!a) continue
            if (hasAttachments(a)) collect(a, depth + 1)
            flat.push({ card: a, depth: depth + 1 })
          }
        }
        collect(host, 0)
        const columns = Math.max(1, ...flat.map((f) => f.depth))
        flat.forEach((f, i) => {
          placed.set(f.card.id, {
            x: origin.x + (columns - f.depth) * dx,
            y: origin.y + i * dy,
            z: origin.z - flat.length + i,
            attachment: true,
          })
        })
        placed.set(host.id, { ...origin, x: origin.x + columns * dx, y: origin.y + flat.length * dy, z: origin.z })
      }
    }
  }

  return { cardWidth: dims.cardWidth, cardHeight: dims.cardHeight, placed, stacks: placedStacks, contentHeight: options.rows ? (rows.length ? rowsHeight(rows) : 0) : Math.max(y, rows.length ? rowsHeight(rows) : 0) }
}
