import { expect, test } from 'vitest'
import type { Card, Game } from '../protocol/messages'
import { stackOwner } from './stackOwner'

test('a spell the page did not see cast belongs to nobody, not to whoever answers it', () => {
  const seat = (name: string) => ({ id: name, name, battlefield: [], graveyard: [], exile: [], command: [] })
  const game = { players: [seat('Ann'), seat('Bob')], priorityPlayerName: 'Ann' } as unknown as Game
  const bolt = { id: 'bolt', source: null } as unknown as Card
  expect(stackOwner(game, bolt, {})).toBeUndefined()
  expect(stackOwner(game, bolt, { bolt: 'Bob' })?.name).toBe('Bob')
})
