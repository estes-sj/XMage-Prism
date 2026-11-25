import { create } from 'zustand'
import type { CardResult, SetInfo } from '../protocol/dto'
import FOREIGN from '../images/foreign-prints.json'
import { scryfallNumber } from '../images/resolver'

/** Which printings the print picker shows and Randomize prints picks from. Kept in this browser. */
export interface PrintFilter {
  /** leave out printings Scryfall has in no English version (listed by Mage.Server.WebGateway/tools/foreign-prints.mjs) */
  englishOnly: boolean
  /** leave out promos, digital-only and joke sets */
  noSpecial: boolean
  /** set codes left out by hand */
  skipSets: string[]
}

export type PrintSort = 'newest' | 'oldest' | 'set'

export const SPECIAL_TYPES = ['Promotional', 'Magic Arena', 'Magic Online', 'Joke Set', 'Unofficial Set']
const FOREIGN_PRINTS: Record<string, string[] | undefined> = FOREIGN

export function keepPrint(p: CardResult, f: PrintFilter, sets: Map<string, SetInfo>): boolean {
  if (f.englishOnly && FOREIGN_PRINTS[p.setCode]?.includes(scryfallNumber(p.number))) return false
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
const DEFAULT: PrintFilter = { englishOnly: true, noSpecial: false, skipSets: [] }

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
