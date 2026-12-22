import type { Game } from '../protocol/messages'

/** A commander game, whose players start at 40: half of that already cracks the shield. */
export const isForty = (g: Pick<Game, 'players'>) => g.players.some((p) => [...p.command, ...p.battlefield, ...p.graveyard, ...p.exile].some((c) => c.commander))

/** How many cracks a life shield shows: at 20 (of 40), 10 and 5 life. */
export const shieldLevel = (life: number, forty: boolean) => Number(forty && life <= 20) + Number(life <= 10) + Number(life <= 5)

/** How far a creature's damage has cracked it, 0 to 3: deeper as it nears its toughness. */
export function woundLevel(damage: number, toughness: string): number {
  const t = Number(toughness)
  return damage <= 0 || !(t > 0) ? 0 : damage / t > 0.66 ? 3 : damage / t > 0.33 ? 2 : 1
}

/** the cracks, on a card of 100 by 140 */
export const CARD_CRACKS = ['M62 22 50 42l12 9-16 21 7 10', 'M8 62l20 7 5 17 20 8 6 16', 'M92 78 74 84l-6 18-18 7-8 20']
