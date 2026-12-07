import { create } from 'zustand'
import type { CardResult, SetInfo } from '../protocol/dto'
import FOREIGN from '../images/foreign-prints.json'
import { scryfallNumber } from '../images/resolver'
import { TYPE_ORDER } from './deckModel'

/** Which printings the print picker shows and Randomize prints picks from. Kept in this browser. */
export interface PrintFilter {
  /** leave out printings Scryfall has in no English version (listed by Mage.Server.WebGateway/tools/scryfall-bulk.mjs) */
  englishOnly: boolean
  /** leave out promos, digital-only and joke sets */
  noSpecial: boolean
  /** set codes left out by hand */
  skipSets: string[]
  /** the card types Randomize prints changes, RANDOM_KINDS; a card counts when it has any of them */
  randomTypes: string[]
}

/** What Randomize prints can be limited to: the deck's card types, and the tokens the deck makes. */
export const RANDOM_KINDS = [...TYPE_ORDER, 'Token'] as const

export type PrintSort = 'newest' | 'oldest' | 'set'

export const SPECIAL_TYPES = ['Promotional', 'Magic Arena', 'Magic Online', 'Joke Set', 'Unofficial Set']
const FOREIGN_PRINTS: Record<string, Record<string, string> | undefined> = FOREIGN
const LANGUAGES: Record<string, string> = {
  es: 'Spanish', fr: 'French', de: 'German', it: 'Italian', pt: 'Portuguese', ja: 'Japanese', ko: 'Korean', ru: 'Russian',
  zhs: 'Simplified Chinese', zht: 'Traditional Chinese', he: 'Hebrew', la: 'Latin', grc: 'Ancient Greek', ar: 'Arabic',
  sa: 'Sanskrit', ph: 'Phyrexian', qya: 'Quenya',
}

/** The language of a printing Scryfall has in no English version, such as "Japanese"; undefined for English. */
export function printLanguage(p: CardResult): string | undefined {
  const code = FOREIGN_PRINTS[p.setCode]?.[scryfallNumber(p.number)]
  return code && (LANGUAGES[code] ?? code)
}

export function keepPrint(p: CardResult, f: PrintFilter, sets: Map<string, SetInfo>): boolean {
  if (f.englishOnly && printLanguage(p)) return false
  if (f.noSpecial && SPECIAL_TYPES.includes(sets.get(p.setCode)?.type ?? '')) return false
  return !f.skipSets.includes(p.setCode)
}

/** The server sends newest first; ties keep that order. */
export function sortPrints(list: CardResult[], sort: PrintSort, sets: Map<string, SetInfo>): CardResult[] {
  if (sort === 'newest') return list
  if (sort === 'oldest') return [...list].reverse()
  const name = (p: CardResult) => sets.get(p.setCode)?.name ?? p.setCode
  return [...list].sort((a, b) => name(a).localeCompare(name(b)))
}

const KEY = 'xmage.printFilter.v1'
const DEFAULT: PrintFilter = { englishOnly: true, noSpecial: false, skipSets: [], randomTypes: [...RANDOM_KINDS] }

function read(): PrintFilter {
  try {
    return { ...DEFAULT, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<PrintFilter>) }
  } catch {
    return DEFAULT
  }
}

export const usePrintFilter = create<{ filter: PrintFilter; set: (change: Partial<PrintFilter>) => void }>((set, get) => ({
  filter: read(),
  set: (change) => {
    const filter = { ...get().filter, ...change }
    set({ filter })
    try {
      localStorage.setItem(KEY, JSON.stringify(filter))
    } catch {
      // blocked storage: the filter lasts for this visit
    }
  },
}))
