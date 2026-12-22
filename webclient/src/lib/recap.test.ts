import { expect, it } from 'vitest'
import type { Game } from '../protocol/messages'
import { recapOf } from './recap'

const card = (id: string, name: string, types = ['Creature'], token = false) => ({ id, name, types, token })
const game = (life: number, mine: object[], theirs: object[], left = false) =>
  ({ players: [{ id: 'a', name: 'Ann', you: true, life, battlefield: mine }, { id: 'b', name: 'Bo', you: false, life: 40, left, battlefield: theirs }] }) as unknown as Game

it('says what changed while the others played', () => {
  const before = game(34, [card('1', 'Bear'), card('t', 'Soldier', ['Creature'], true)], [card('2', 'Forest', ['Land'])])
  const now = game(31, [], [card('2', 'Forest', ['Land']), card('3', 'Tivash'), card('4', 'Swamp', ['Land'])])
  expect(recapOf(before, now)?.text).toBe('You went from 34 to 31 life. You lost Bear. Bo added Tivash.')
  expect(recapOf(before, now)?.cards.map((c) => c.id)).toEqual(['1', '3'])
  expect(recapOf(now, now)).toBeNull()
  expect(recapOf(before, game(34, [card('1', 'Bear')], [], true))?.text).toBe('Bo is out.')
})
