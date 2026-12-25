import { expect, it } from 'vitest'
import { ROOMS, isRoom } from './looks'
import { tableRoom } from './tableArena'

it('gives everyone at a table the same room', () => {
  expect(tableRoom('g1', 'tavern')).toBe('tavern')
  expect(tableRoom('g1', 'own')).toBeNull()
  // a random one, a room this page does not know and an older server that says nothing: picked by the game's id
  const random = tableRoom('8c1f2a10-aaaa')!
  expect(isRoom(random)).toBe(true)
  expect(tableRoom('8c1f2a10-aaaa', 'random')).toBe(random)
  expect(tableRoom('8c1f2a10-aaaa', 'future')).toBe(random)
  const seen = new Set(Array.from({ length: 400 }, () => tableRoom(crypto.randomUUID())))
  expect(seen.size).toBe(ROOMS.length)
})
