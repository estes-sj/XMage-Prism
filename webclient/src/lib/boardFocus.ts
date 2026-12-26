import type { Game } from '../protocol/messages'
import type { BoardLayout } from './useSettings'

/** the flat board's layouts, as Settings and the top bar offer them */
export const BOARD_LAYOUTS: { id: BoardLayout; name: string; hint: string }[] = [
  { id: 'focus', name: 'Focus', hint: 'One opponent large, the others as panels (for three or more players)' },
  { id: 'grid', name: 'Pod grid', hint: 'Every board at once, two by two' },
  { id: 'arena', name: 'Arena', hint: 'Your board wide, opponents in a strip above' },
  { id: 'table', name: 'Round table', hint: 'Seats round a turn dial, like the 3D table' },
  { id: 'compact', name: 'Compact', hint: 'The phone screen: boards edge to edge, opponents as tabs, the hand as a fan' },
]

/** a board the player picked: it stays in front for the rest of that turn, 'all' shows every board */
export interface FocusPick {
  id: string
  turn: number
}

/**
 * The opponent whose board is in front in the Focus layout, or 'all'. A pick made this turn wins. Otherwise, when
 * following: the opponent whose turn it is, or on your own turn the opponent you attack (the controller of an attacked
 * planeswalker or battle). Otherwise the board shown last, else the next opponent in turn order.
 */
export function focusedBoard(state: Game, pick: FocusPick | null, follow: boolean, last: string | null): string | 'all' | null {
  const opponents = state.players.filter((p) => !p.you)
  if (!opponents.length) return null
  if (pick && pick.turn === state.turn && (pick.id === 'all' || opponents.some((o) => o.id === pick.id))) return pick.id
  if (follow) {
    const active = opponents.find((o) => o.id === state.activePlayerId)
    if (active) return active.id
    for (const group of state.combat) {
      const owner = opponents.find((o) => o.id === group.defenderId || o.battlefield.some((c) => c.id === group.defenderId))
      if (owner) return owner.id
    }
  }
  return opponents.some((o) => o.id === last) ? last : opponents[0].id
}

/** Where each opponent sits around the Round table, in turn order from your left: west, north (one or more), east. */
export function tableSeats<T>(opponents: T[]): { west: T | null; north: T[]; east: T | null } {
  if (opponents.length === 0) return { west: null, north: [], east: null }
  if (opponents.length === 1) return { west: null, north: opponents, east: null }
  if (opponents.length === 2) return { west: opponents[0], north: [], east: opponents[1] }
  return { west: opponents[0], north: opponents.slice(1, -1), east: opponents[opponents.length - 1] }
}
