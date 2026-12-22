import type { DeckEntry } from '../protocol/dto'
import { isLand, statsOf } from './deckModel'

export interface Advice {
  /** what to look at, or a line of praise when nothing stands out */
  text: string
  /** the cards counted, for the tooltip */
  names?: string[]
}

const REMOVES = /(destroy|exile) (up to \w+ )?(another )?target (?!land|artifact or enchantment|card)[^.]*(creature|permanent)|deals? (\d+|x|that much) damage to (any target|target (creature|attacking)|[^.]*target creature)|target creature gets -\d+\/-\d+|destroy all (other )?creatures|all creatures get -|exile all creatures|fights? (up to one )?(another )?target/i
const DRAWS = /\bdraws? (a|an|two|three|four|five|six|seven|x|that many|cards)\b|\binto your hand\b.*\binstead\b/i
const RAMPS = /\{T\}[^.]*: add |search your library for (a|up to \w+) [^.]*land|treasure token/i

const plain = (e: DeckEntry) => (e.card?.rules ?? []).join(' ').replace(/<[^>]*>/g, '')
const w = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

/** Lands a curve usually wants, by the averages of winning decks (Frank Karsten's regression), with what makes mana or draws counted. */
export function usualLands(size: number, average: number, cheapHelp: number): number {
  const n = size >= 80 ? 31.42 + 3.13 * average - 0.28 * cheapHelp : (19.59 + 1.9 * average - 0.28 * cheapHelp) * (size / 60)
  return Math.round(n)
}

/**
 * A few plain remarks about a deck list. Rules of thumb, never a verdict: it reads card texts for familiar words, so it
 * counts what most players would and misses the odd card.
 */
export function checkup(main: DeckEntry[]): Advice[] {
  const s = statsOf(main)
  // under this there is no deck to talk about yet
  if (s.total < 35 || main.some((e) => !e.card)) return []
  const spells = main.filter((e) => !isLand(e))
  const which = (test: RegExp) => spells.filter((e) => test.test(plain(e)))
  const copies = (list: DeckEntry[]) => list.reduce((n, e) => n + e.count, 0)
  const names = (list: DeckEntry[]) => list.map((e) => e.name)
  const big = s.total >= 80
  const [removal, draw, ramp] = [which(REMOVES), which(DRAWS), which(RAMPS)]
  const out: Advice[] = []
  const help = copies([...new Set([...draw, ...ramp])].filter((e) => (e.card?.manaValue ?? 9) <= 2))
  const lands = usualLands(s.total, s.averageValue, help)
  if (s.lands <= lands - 3) out.push({ text: `Few lands for this curve: ${s.lands}, where about ${lands} is usual.` })
  else if (s.lands >= lands + 4) out.push({ text: `Many lands for this curve: ${s.lands}, where about ${lands} is usual.` })
  const few = (n: number) => (n === 0 ? 'No' : n === 1 ? 'Only one' : `Only ${n}`)
  const r = copies(removal)
  if (r < (big ? 5 : s.total >= 55 ? 4 : 2)) out.push({ text: `${few(r)} ${r === 1 ? 'way' : r ? 'ways' : 'way'} to remove a creature.`, names: names(removal) })
  const d = copies(draw)
  if (d < (big ? 6 : 1)) out.push({ text: d ? `${few(d)} ${d === 1 ? 'card draws' : 'cards draw'} more cards.` : 'No card draw.', names: names(draw) })
  const m = copies(ramp)
  if (big && m < 6) out.push({ text: `${few(m)} ${m === 1 ? 'card speeds' : m ? 'cards speed' : 'card speeds'} up your mana.`, names: names(ramp) })
  const early = s.curve[0] + s.curve[1] + s.curve[2]
  if (early < s.spells * 0.25) out.push({ text: `Slow start: ${w(early, 'spell')} for two mana or less.` })
  return out.length ? out : [{ text: 'Nothing stands out: lands, removal and card draw are near what is usual.' }]
}
