import { useEffect } from 'react'
import { useStore } from '../state/store'
import { ROOMS, isRoom } from './looks'
import { useSettings, type UiSettings } from './useSettings'

/** The room a game is played in, the same for everyone there: the one its table was made with or moved to, or for a random one the same on every page, picked by the game's id. */
export function tableRoom(gameId: string, chosen = 'random'): string {
  if (isRoom(chosen)) return chosen
  let n = 0
  for (const c of gameId) n = (n * 31 + c.charCodeAt(0)) >>> 0
  return ROOMS[n % ROOMS.length]
}

type Ui = Pick<UiSettings, 'arena' | 'highDetail' | 'showRooms'>

/** Whether this player sees rooms at all, or a flat background of their own. Regular graphics show a room only to who picked one. */
export const wantsRoom = (ui: Ui) => ui.showRooms && (ui.highDetail || isRoom(ui.arena))

/** Where a game is played: in the table's room, or before the player's flat background; a replay or a demo that names no room is where they like. */
export function arenaOf(ui: Ui, demo: boolean, game: { gameId: string; arena?: string; replay: boolean } | null): string {
  if (!game || game.replay || (demo && !game.arena)) return ui.arena
  return wantsRoom(ui) ? tableRoom(game.gameId, game.arena) : isRoom(ui.arena) ? 'felt' : ui.arena
}

export function useTableArena(): string {
  const ui = useSettings((s) => s.ui)
  return useStore((s) => arenaOf(ui, s.demo, s.game))
}

export function tableArenaNow(): string {
  const { demo, game } = useStore.getState()
  return arenaOf(useSettings.getState().ui, demo, game)
}

/** how long a background stands before it counts: who looks through the list has not chosen each one */
const STAYS_MS = 3000

/** Tells the server what this player has behind the table and whether the board is flat or 3D, for its counts without names: a room nobody sees does not count. */
export function useTellBackground(arena: string, view: '2D' | '3D') {
  // the server names the table's room right after the start; before that the page may show another one
  const gameId = useStore((s) => (s.game?.arena && !s.demo && !s.game.watching && !s.game.replay && !s.game.over ? s.game.gameId : null))
  useEffect(() => {
    if (!gameId) return
    const timer = setTimeout(() => void useStore.getState().rpc('background', { gameId, arena, view }).catch(() => undefined), STAYS_MS)
    return () => clearTimeout(timer)
  }, [gameId, arena, view])
}
