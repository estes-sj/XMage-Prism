import { expect, it } from 'vitest'
import board from '../../fixtures/board.json'
import { copiesOfOpponent } from '../../demo/Demo'
import { dressGame, printCard } from '../../demo/mock/cards'
import type { Game } from '../../protocol/messages'
import { ROUND, creature, you } from './sampleRound'

const table = (players: number): Game => {
  const g = dressGame((board as unknown as { game: Game }).game)
  Object.assign(you(g), { life: 40, command: [printCard('atraxa')] })
  you(g).battlefield = you(g).battlefield.filter((c) => !c.name.startsWith('Atraxa'))
  return structuredClone({ ...g, players: [...g.players, ...copiesOfOpponent(g, players - 2)] })
}

it.each([2, 3, 4])('a round plays through on a table of %i, and every card is in one place', (players) => {
  const g = table(players)
  const hand = you(g).handCount
  for (const { act } of ROUND) {
    act(g)
    const ids = [...g.stack, ...g.hand, ...g.players.flatMap((p) => [...p.battlefield, ...p.graveyard, ...p.command])].map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  }
  expect(you(g).life).toBe(39)
  // a card drawn, a land and a spell played
  expect(you(g).handCount).toBe(hand - 1)
  expect(g.players.flatMap((p) => p.battlefield.filter(creature).map((c) => c.name))).toEqual(["Atraxa, Praetors' Voice"])
  // the spell and the commander were paid for: {R} and up to {3}, then {G}{W}{U}{B}
  expect(you(g).battlefield.filter((c) => c.permanent!.tapped)).toHaveLength(players === 2 ? 7 : 5)
  expect(g.stack.length + g.combat.length).toBe(0)
  expect(g.activePlayerId).toBe(you(g).id)
})
