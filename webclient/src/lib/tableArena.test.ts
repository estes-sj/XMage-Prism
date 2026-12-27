import { expect, it } from 'vitest'
import { ROOMS, isRoom } from './looks'
import { arenaOf, tableRoom } from './tableArena'

it('gives everyone at a table the same room', () => {
  expect(tableRoom('g1', 'tavern')).toBe('tavern')
  // a random one, a room this page does not know and an older server that says nothing: picked by the game's id
  const random = tableRoom('8c1f2a10-aaaa')!
  expect(isRoom(random)).toBe(true)
  expect(tableRoom('8c1f2a10-aaaa', 'random')).toBe(random)
  expect(tableRoom('8c1f2a10-aaaa', 'future')).toBe(random)
  const seen = new Set(Array.from({ length: 400 }, () => tableRoom(crypto.randomUUID())))
  expect(seen.size).toBe(ROOMS.length)
})

it('never shows two players two different rooms, only a room or a flat background', () => {
  const game = { gameId: 'g1', arena: 'tavern', replay: false }
  const ui = { arena: 'manor', highDetail: true, showRooms: true }
  expect(arenaOf(ui, false, game)).toBe('tavern')
  // Regular graphics too, for who picked a room
  expect(arenaOf({ ...ui, highDetail: false }, false, game)).toBe('tavern')
  expect(arenaOf({ ...ui, arena: 'duel', highDetail: false }, false, game)).toBe('duel')
  expect(arenaOf({ ...ui, arena: 'duel', showRooms: false }, false, game)).toBe('duel')
  // rooms off, with a room still in the settings
  expect(arenaOf({ ...ui, showRooms: false }, false, game)).toBe('felt')
  // no shared room: where you like
  expect(arenaOf(ui, false, { ...game, replay: true })).toBe('manor')
  expect(arenaOf(ui, true, { gameId: 'demo', replay: false })).toBe('manor')
  expect(arenaOf(ui, false, null)).toBe('manor')
})
