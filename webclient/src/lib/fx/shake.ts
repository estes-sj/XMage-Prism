import type { FxEvent } from './diff'

/** How hard the table shakes for an event, if at all: a board wipe hard; a player knocked out, or a big hit to you, a little. */
export function shakeFor(e: FxEvent): 'big' | 'small' | null {
  if (e.kind === 'wipe') return 'big'
  if (e.kind === 'out') return 'small'
  // the same 5 the heavy hit sound plays at
  if (e.kind === 'life' && e.you && e.delta <= -5) return 'small'
  return null
}
