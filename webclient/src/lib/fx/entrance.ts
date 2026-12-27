import { useStore } from '../../state/store'
import type { FxEvent } from './diff'

const met = new Set<string>()
const known = new WeakMap<FxEvent, boolean>()
let game = ''

/** Whether this is the first cast of a commander in this game (`id`): the same answer for its sound and for its animation. */
export function isEntrance(e: FxEvent, id = useStore.getState().game?.gameId ?? ''): boolean {
  if (e.kind !== 'cast' || e.ability || e.copyOf || !e.card.commander) return false
  const said = known.get(e)
  if (said !== undefined) return said
  if (id !== game) met.clear()
  game = id
  const key = `${e.by} ${e.card.name}`
  // cast before this page saw the game
  const first = !met.has(key) && (e.card.commanderInfo?.castCount ?? 0) <= 1
  met.add(key)
  known.set(e, first)
  return first
}
