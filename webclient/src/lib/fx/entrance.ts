import type { FxEvent } from './diff'

const met = new Set<string>()
const known = new WeakMap<FxEvent, boolean>()
let last = 0

/** Whether this is the first cast of a commander in this game: the same answer for its sound and for its animation. */
export function isEntrance(e: FxEvent): boolean {
  if (e.kind !== 'cast' || e.ability || e.copyOf || !e.card.commander) return false
  const said = known.get(e)
  if (said !== undefined) return said
  // the turns begin again: another game
  if (e.turn < last) met.clear()
  last = e.turn
  const key = `${e.by} ${e.card.name}`
  // cast before this page saw the game
  const first = !met.has(key) && (e.card.commanderInfo?.castCount ?? 0) <= 1
  met.add(key)
  known.set(e, first)
  return first
}
