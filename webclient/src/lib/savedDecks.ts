import { create } from 'zustand'
import type { DeckEntry, SavedDeck } from '../protocol/dto'
import { useStore } from '../state/store'
import { count, type Deck } from './deckModel'
import { keptList } from './kept'

export const MAX_DECKS = 50

/** A deck named "Goblins / Krenko" sits in the folder Goblins: the name is all the server and the browser keep. */
export const folderOf = (name: string) => /^(.+?) \/ \S/.exec(name)?.[1].trim() ?? ''
export const bareName = (name: string) => (folderOf(name) ? name.slice(name.indexOf(' / ') + 3).trim() : name)
export const inFolder = (name: string, folder: string) => (folder.trim() ? `${folder.replace(/\//g, '-').trim()} / ${bareName(name)}` : bareName(name))

/**
 * The deck in the .dck format, which keeps each card's printing; the server's deck parser reads it back. Chosen token art
 * goes on TOKEN: lines and the Maybe list on MAYBE: lines, which XMage's own .dck reader skips.
 */
export function toDck(deck: Deck): string {
  const line = (e: DeckEntry) => (e.setCode && e.number ? `${e.count} [${e.setCode}:${e.number}] ${e.name}` : `${e.count} ${e.name}`)
  const tokens = (deck.tokens ?? []).map((t) => `TOKEN: [${t.setCode}:${t.imageNumber}] ${t.name}${t.pt ? ` ${t.pt}` : ''}`)
  return [...deck.main.map(line), ...deck.side.map((e) => `SB: ${line(e)}`), ...tokens, ...(deck.maybe ?? []).map((e) => `MAYBE: ${line(e)}`)].join('\n')
}

export const savedOf = (deck: Deck, name: string): SavedDeck => ({ name, text: toDck(deck), cards: count(deck.main) + count(deck.side), updated: Date.now() })

const sameText = (a: string, b: string) => a.replace(/\r/g, '').trim() === b.replace(/\r/g, '').trim()

/** The name of the saved or sample deck the text came from, or null for a deck typed or pasted in. */
export function deckNameOf(text: string, decks: { name: string; text: string }[]): string | null {
  return decks.find((d) => sameText(d.text, text))?.name ?? null
}

/** The server's rule (DeckStore.put), for decks kept in the browser: same name replaces, a rename drops the old one. */
export function putDeck(list: SavedDeck[], deck: SavedDeck, oldName = ''): SavedDeck[] {
  const name = deck.name.trim()
  if (!name || name.length > 60) throw new Error('A deck name is 1 to 60 characters.')
  const rest = list.filter((d) => d.name !== name && d.name !== oldName)
  if (rest.length >= MAX_DECKS) throw new Error(`You have ${MAX_DECKS} saved decks. Delete one first.`)
  return [...rest, { ...deck, name }]
}

// ---- in this browser, for names that are not registered ----

const KEY = 'xmage.decks.v2'
const OLD_KEY = 'xmage.decks.v1'

/** the browser's decks; older saves held whole decks by name and are read the same way */
export function readLocal(): SavedDeck[] {
  try {
    if (localStorage.getItem(KEY)) return keptList<SavedDeck>(KEY, (d) => typeof d.name === 'string' && typeof d.text === 'string')
    const old = JSON.parse(localStorage.getItem(OLD_KEY) ?? '{}') as Record<string, Deck>
    return Object.values(old).map((d) => savedOf(d, d.name))
  } catch {
    return []
  }
}

function writeLocal(list: SavedDeck[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    throw new Error('The browser would not save the deck, export it instead.')
  }
}

/** the browser's decks copied to this account before, as name and time: not offered again, also after a delete there */
const copiedKey = () => `xmage.decks.copied.${useStore.getState().username}`
const copyMark = (d: SavedDeck) => `${d.updated} ${d.name}`
function readCopied(): string[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(copiedKey()) ?? '[]')
    return Array.isArray(kept) ? kept.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

/** The browser's decks an account does not have yet: neither one of the same name nor one copied before. */
export function toOffer(browser: SavedDeck[], server: SavedDeck[], copied: string[]): SavedDeck[] {
  return browser.filter((d) => !server.some((s) => s.name === d.name) && !copied.includes(copyMark(d)))
}

interface DecksStore {
  decks: SavedDeck[]
  /** the browser's decks a registered player can copy to the server */
  local: SavedDeck[]
  refresh: () => Promise<void>
  save: (deck: SavedDeck, oldName?: string) => Promise<void>
  remove: (name: string) => Promise<void>
  upload: () => Promise<void>
}

const rpc = <T,>(type: string, payload?: Record<string, unknown>) => useStore.getState().rpc<T>(type, payload)
const onServer = () => useStore.getState().registered

/** the account whose decks are shown, empty for this browser's */
let shown = ''

export const useDecks = create<DecksStore>((set, get) => ({
  decks: readLocal(),
  local: [],
  async refresh() {
    const who = onServer() ? useStore.getState().username : ''
    // someone else signed in: no list at all until theirs is here, rather than another's
    if (who && who !== shown) set({ decks: [], local: [] })
    shown = who
    if (!who) return set({ decks: readLocal(), local: [] })
    const { decks } = await rpc<{ decks: SavedDeck[] }>('savedDecks')
    if (shown !== who) return
    set({ decks, local: toOffer(readLocal(), decks, readCopied()) })
  },
  async save(deck, oldName = '') {
    if (!onServer()) {
      const next = putDeck(readLocal(), deck, oldName)
      writeLocal(next)
      return set({ decks: next })
    }
    const { decks } = await rpc<{ decks: SavedDeck[] }>('savedDeckPut', { name: deck.name, oldName, text: deck.text, cards: deck.cards })
    set({ decks, local: toOffer(get().local, decks, []) })
  },
  async remove(name) {
    if (!onServer()) {
      const next = readLocal().filter((d) => d.name !== name)
      writeLocal(next)
      return set({ decks: next })
    }
    const { decks } = await rpc<{ decks: SavedDeck[] }>('savedDeckDelete', { name })
    set({ decks })
  },
  async upload() {
    for (const d of get().local.slice(0, MAX_DECKS)) {
      await get().save(d)
      try {
        localStorage.setItem(copiedKey(), JSON.stringify([...readCopied(), copyMark(d)].slice(-200)))
      } catch {
        // offered once more next time
      }
    }
  },
}))
