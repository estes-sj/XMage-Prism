import { create } from 'zustand'
import type { Preset } from '../protocol/dto'
import { useStore } from '../state/store'
import { keptList } from './kept'

/** A computer seat's own settings in the lobby. */
export interface BotSetup {
  kind: string
  skill: number
  deck: 'random' | 'precon' | 'same' | 'saved' | 'generated'
  /** 0 any, 1 to 5, -1 the bracket of my deck */
  bracket: number
  /** colour identity letters for a random deck or precon, empty for any */
  colors: string
  /** a deck made ahead (Look, or the generator) or a saved deck's list, sent as the seat's deck; empty for a saved deck means a random one of them */
  text: string
  summary: string
}

/** A game setup against the computer, as a preset keeps it. */
export interface PresetData {
  gameType: string
  deckType: string
  computers: number
  aiKind: string
  skill: number
  aiDeck: 'random' | 'precon' | 'same' | 'generated' | 'saved'
  bracket: number
  /** each computer's own settings, or null when they all share the ones above */
  each: BotSetup[] | null
}

const COMMANDER_GAME = 'Commander Two Player Duel'
const COMMANDER_FFA = 'Commander Free For All'
const COMMANDER_DECK = 'Variant Magic - Commander'
// three computers think one after the other, so a pod gets a short think time
const pod = (bracket: number): PresetData => ({ gameType: COMMANDER_FFA, deckType: COMMANDER_DECK, computers: 3, aiKind: 'COMPUTER_MAD', skill: 2, aiDeck: 'precon', bracket, each: null })

/** the presets every player has */
export const BUILT_IN: { name: string; data: PresetData }[] = [
  { name: 'Casual pod (bracket 2)', data: pod(2) },
  { name: 'Upgraded pod (bracket 3)', data: pod(3) },
  { name: 'Optimized pod (bracket 4)', data: pod(4) },
  { name: 'cEDH pod (bracket 5)', data: pod(5) },
  { name: 'Duel practice (my bracket)', data: { gameType: COMMANDER_GAME, deckType: COMMANDER_DECK, computers: 1, aiKind: 'COMPUTER_MAD', skill: 4, aiDeck: 'precon', bracket: -1, each: null } },
]

const KEY = 'xmage.presets.v1'
export const MAX_PRESETS = 20

const readLocal = () => keptList<Preset>(KEY, (p) => typeof p.name === 'string' && typeof p.data === 'string')

function writeLocal(list: Preset[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    throw new Error('The browser would not save the preset.')
  }
}

interface PresetsStore {
  presets: Preset[]
  refresh: () => Promise<void>
  save: (name: string, data: PresetData) => Promise<void>
  remove: (name: string) => Promise<void>
}

const rpc = <T,>(type: string, payload?: Record<string, unknown>) => useStore.getState().rpc<T>(type, payload)
const onServer = () => useStore.getState().registered

/** The player's own presets: on the server for a registered name, else in this browser, as saved decks are. */
export const usePresets = create<PresetsStore>((set) => ({
  presets: readLocal(),
  async refresh() {
    if (!onServer()) return set({ presets: readLocal() })
    set({ presets: (await rpc<{ presets: Preset[] }>('presets')).presets })
  },
  async save(name, data) {
    const n = name.trim()
    if (!n || n.length > 40) throw new Error('A preset name is 1 to 40 characters.')
    if (!onServer()) {
      const rest = readLocal().filter((p) => p.name !== n)
      if (rest.length >= MAX_PRESETS) throw new Error(`You have ${MAX_PRESETS} saved presets. Delete one first.`)
      const next = [...rest, { name: n, data: JSON.stringify(data), updated: Date.now() }]
      writeLocal(next)
      return set({ presets: next })
    }
    set({ presets: (await rpc<{ presets: Preset[] }>('presetPut', { name: n, data: JSON.stringify(data) })).presets })
  },
  async remove(name) {
    if (!onServer()) {
      const next = readLocal().filter((p) => p.name !== name)
      writeLocal(next)
      return set({ presets: next })
    }
    set({ presets: (await rpc<{ presets: Preset[] }>('presetDelete', { name })).presets })
  },
}))

/** a saved preset's settings, or null when its JSON is not one */
export function presetData(p: Preset): PresetData | null {
  try {
    const d = JSON.parse(p.data) as PresetData
    return typeof d.computers === 'number' && typeof d.gameType === 'string' ? d : null
  } catch {
    return null
  }
}
