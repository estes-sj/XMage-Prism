import { useStore } from '../state/store'
import { ROOMS, isRoom } from './looks'
import { useSettings } from './useSettings'

/** The room a game is played in: the one its table was made with, or for a random one the same on every page, picked by the game's id. */
export function tableRoom(gameId: string, chosen = 'random'): string | null {
  if (chosen === 'own') return null
  if (isRoom(chosen)) return chosen
  let n = 0
  for (const c of gameId) n = (n * 31 + c.charCodeAt(0)) >>> 0
  return ROOMS[n % ROOMS.length]
}

const pick = (highDetail: boolean, own: string, demo: boolean, game: { gameId: string; arena?: string; replay: boolean } | null) =>
  (highDetail && game && (!demo || game.arena) && !game.replay && tableRoom(game.gameId, game.arena)) || own

/** Where this game is played: with High detail in the table's room, else, and in a replay or a demo that names no room, where you like. */
export function useTableArena(): string {
  const own = useSettings((s) => s.ui.arena)
  const highDetail = useSettings((s) => s.ui.highDetail)
  return useStore((s) => pick(highDetail, own, s.demo, s.game))
}

export function tableArenaNow(): string {
  const { ui } = useSettings.getState()
  const { demo, game } = useStore.getState()
  return pick(ui.highDetail, ui.arena, demo, game)
}
