import { useCallback } from 'react'
import { seatOrder } from '../components/game/table3d/seats'
import type { Player } from '../protocol/messages'
import { useStore } from '../state/store'
import { SEAT_COLORS } from './looks'
import { useSettings } from './useSettings'

/** The colour of each player's seat, by id, in turn order. With seat colours off everyone gets the theme's accent. */
export function seatColors(players: Player[], on: boolean): Record<string, string> {
  return Object.fromEntries(seatOrder(players).map((p, i) => [p.id, on ? SEAT_COLORS[i % SEAT_COLORS.length] : 'var(--acc-hi)']))
}

export function useSeatColor(): (playerId: string | null | undefined) => string {
  const players = useStore((s) => s.game?.state?.players)
  const on = useSettings((s) => s.ui.seatColors)
  // a string, so a new game state with the same seats gives the same function back
  const key = players ? JSON.stringify(seatColors(players, on)) : '{}'
  return useCallback((id) => (JSON.parse(key) as Record<string, string>)[id ?? ''] ?? 'var(--acc-hi)', [key])
}

/** since when the player who holds priority has held it, kept outside React so every clock agrees */
let holder = { key: '', at: 0 }

export function heldSince(key: string, now = Date.now()): number {
  if (holder.key !== key) holder = { key, at: now }
  return holder.at
}
