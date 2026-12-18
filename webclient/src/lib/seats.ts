import { useCallback } from 'react'
import { seatOrder } from '../components/game/table3d/seats'
import type { Player } from '../protocol/messages'
import { useStore } from '../state/store'
import { AVATAR_IDS, avatarFor, avatarUrl, SEAT_COLORS } from './looks'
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

/** Each seat's avatar, by id: yours as chosen, the others from their names but never one already at the table. */
export function seatAvatars(players: Player[], mine: string | null): Record<string, string> {
  const taken = new Set<string>()
  const out: Record<string, string> = {}
  for (const p of [...players].sort((a, b) => Number(b.you) - Number(a.you))) {
    let i = AVATAR_IDS.indexOf(avatarFor(p.name, p.you ? mine : null))
    // with more seats than pictures, repeats are unavoidable
    for (let n = 0; n < AVATAR_IDS.length && taken.has(AVATAR_IDS[i]); n++) i = (i + 1) % AVATAR_IDS.length
    taken.add(AVATAR_IDS[i])
    out[p.id] = AVATAR_IDS[i]
  }
  return out
}

/** The avatar picture of a player in this game; one not seated here falls back to their name's. */
export function useSeatAvatar(): (p: { id: string; name: string; you: boolean }) => string {
  const players = useStore((s) => s.game?.state?.players)
  const mine = useSettings((s) => s.ui.avatar)
  // a string, so a new game state with the same seats gives the same function back
  const key = players ? JSON.stringify(seatAvatars(players, mine)) : '{}'
  return useCallback((p) => avatarUrl((JSON.parse(key) as Record<string, string>)[p.id] ?? avatarFor(p.name, p.you ? mine : null)), [key, mine])
}

/** since when the player who holds priority has held it, kept outside React so every clock agrees */
let holder = { key: '', at: 0 }

export function heldSince(key: string, now = Date.now()): number {
  if (holder.key !== key) holder = { key, at: now }
  return holder.at
}
