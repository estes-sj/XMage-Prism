import { useSettings } from './useSettings'

/** The letters of the game that a player may move to another key, by the letter they come with. */
export const KEYS: Record<string, string> = {
  u: 'Undo your last action',
  w: 'Tap lands to pay the cost asked for',
  z: 'Enlarge the card under the pointer (hold)',
  n: 'To the next turn',
  e: 'To the end step',
  m: 'To the next main phase',
  t: 'To your turn',
  s: 'Until the stack is resolved',
  p: 'To the end step before your turn',
  x: 'Stop skipping',
  a: 'Press a card to show everyone which one you mean (hold)',
  r: 'Mark this moment for the replay',
  g: 'Your graveyard, with Shift the opponent’s',
  k: 'Your exile, with Shift the opponent’s',
  c: 'Your command zone, with Shift the opponent’s',
  l: 'Switch the log and chat',
}
// the 3D table's own letters
const TAKEN = 'hvbfo'

export type KeyMap = Record<string, string>

/** The key a letter of the game sits on now. */
export const keyFor = (letter: string, map: KeyMap = useSettings.getState().ui.keys) => map[letter] ?? letter

/** What a pressed key means: the letter whose place it took, nothing for a letter that moved away, else itself. */
export function meant(key: string, map: KeyMap = useSettings.getState().ui.keys): string {
  const lower = key.toLowerCase()
  const moved = Object.keys(map).find((letter) => map[letter] === lower)
  if (moved) return moved
  return lower in map ? '' : lower
}

/** The map with `letter` on `key`; the one that sat there takes the key it leaves. A string says why it cannot be. */
export function moveKey(map: KeyMap, letter: string, key: string): KeyMap | string {
  const to = key.toLowerCase()
  if (to.length !== 1 || /[\s\d?]/.test(to)) return 'Pick a letter or a sign: the numbers, Space, ? and the F keys have their own work'
  if (TAKEN.includes(to)) return `${to.toUpperCase()} turns the 3D table`
  const next = { ...map, [letter]: to }
  const there = Object.keys(KEYS).find((l) => l !== letter && keyFor(l, map) === to)
  if (there) next[there] = keyFor(letter, map)
  return Object.fromEntries(Object.entries(next).filter(([l, k]) => l !== k))
}
