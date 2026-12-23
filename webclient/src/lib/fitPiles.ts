import type { DeckEntry } from '../protocol/dto'

export interface Pile {
  title: string
  entries: DeckEntry[]
  /** the rest of the pile before it, cut because it was too tall */
  more: boolean
}

export interface PileLayout {
  /** a card's width */
  card: number
  /** how much of a covered card shows */
  strip: number
  columns: Pile[][]
}

export const PILE_GAP = 10
/** a pile's title and the room above the next pile in the same column */
export const PILE_HEAD = 26
const SIZES = [148, 138, 128, 118, 108]

/** where the Prints badge starts on a covered card, under its name */
export const badgeTop = (card: number) => Math.round(card * 0.145)
/** a covered card shows at least its name and its Prints badge */
const minStrip = (card: number) => badgeTop(card) + 16

function pack(groups: { title: string; entries: DeckEntry[] }[], card: number, strip: number, height: number, stack: boolean): Pile[][] {
  const tall = (n: number) => PILE_HEAD + Math.round(card * 1.4) + (n - 1) * strip
  const cap = Math.max(1, Math.floor((height - tall(1)) / strip) + 1)
  const columns: Pile[][] = []
  const used: number[] = []
  for (const { title, entries } of groups) {
    // under the nearest column with room for all of it
    const under = stack ? used.findLastIndex((h) => h + PILE_GAP + tall(entries.length) <= height) : -1
    if (under >= 0) {
      columns[under].push({ title, entries, more: false })
      used[under] += PILE_GAP + tall(entries.length)
      continue
    }
    // a long pile is cut into even parts
    const per = Math.ceil(entries.length / Math.ceil(entries.length / cap))
    for (let i = 0; i < entries.length; i += per) {
      const part = entries.slice(i, i + per)
      columns.push([{ title, entries: part, more: i > 0 }])
      used.push(tall(part.length))
    }
  }
  return columns
}

/**
 * The piles as columns that fill the width and, where they can, fit the height: the largest cards that do, long piles cut
 * into several and, when columns run short, short piles standing under one another. A deck too big for the space gets
 * longer columns and scrolls.
 */
export function fitPiles(groups: { title: string; entries: DeckEntry[] }[], width: number, height: number): PileLayout {
  const least = SIZES[SIZES.length - 1]
  const fits = (columns: Pile[][], card: number) => columns.length * (card + PILE_GAP) - PILE_GAP <= Math.max(width, least)
  for (let h = height; ; h += 60) {
    // past the screen's height the cards need not grow: that would only make the scroll longer
    for (const card of h === height ? SIZES : SIZES.slice(-2)) {
      for (const stack of [false, true]) {
        for (let strip = Math.round(card * 0.37); strip >= minStrip(card); strip -= 3) {
          const columns = pack(groups, card, strip, h, stack)
          if (fits(columns, card)) return { card, strip, columns }
        }
      }
    }
  }
}
