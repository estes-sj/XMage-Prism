import type { Game } from '../../../protocol/messages'

/** Neutral names for the opponents in the table polish mockups, and their life totals, so seats read apart. */
const NAMES = ['Marlo', 'Ines', 'Tobin', 'Wren', 'Kasimir']
const LIFE = [17, 31, 24, 9, 38]

/** The fixture as the table polish mockups show it: named opponents and, for `wait`, an opponent's turn. */
export function stagePolish(game: Game, mock: string): Game {
  let k = 0
  let players = game.players.map((p) => (p.you ? { ...p, name: 'Avery', life: 26 } : { ...p, name: NAMES[k] ?? p.name, life: LIFE[k++] ?? p.life }))
  let activePlayerId = game.activePlayerId
  let priorityPlayerName = game.priorityPlayerName
  if (mock === 'p-wait' || mock === 'p-turn') {
    const next = players.find((p) => !p.you)
    if (next) {
      activePlayerId = mock === 'p-wait' ? next.id : activePlayerId
      priorityPlayerName = next.name
      players = players.map((p) => ({ ...p, active: mock === 'p-wait' ? p === next : p.active, hasPriority: p === next }))
    }
  }
  if (players.length > 4) players = players.map((p, i) => (i === 4 ? { ...p, life: 0, left: true } : p))
  return { ...game, players, activePlayerId, priorityPlayerName }
}
