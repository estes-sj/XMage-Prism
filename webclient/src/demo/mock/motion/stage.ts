import type { Game } from '../../../protocol/messages'

/** Neutral names and life totals for the motion mockups, so seats read apart. */
const NAMES = ['Marlo', 'Ines', 'Tobin', 'Wren', 'Kasimir']
const LIFE = [17, 4, 24, 9, 38]

export function stageMotion(game: Game): Game {
  let k = 0
  const players = game.players.map((p) => (p.you ? { ...p, name: 'Avery', life: 26 } : { ...p, name: NAMES[k] ?? p.name, life: LIFE[k++] ?? p.life }))
  return { ...game, players, priorityPlayerName: players.find((p) => p.hasPriority)?.name ?? game.priorityPlayerName }
}
