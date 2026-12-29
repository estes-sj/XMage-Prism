import { existsSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { ARENAS, ROOMS, isRoom } from './looks'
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

const GATEWAY = '../Mage.Server.WebGateway/src/main/java/mage/server/web/TableArenas.java'
it.skipIf(!existsSync(GATEWAY))('picks the random room the gateway counts', () => {
  const java = readFileSync(GATEWAY, 'utf8')
  expect(/ROOMS = \(([^;]*)\)\.split/.exec(java)![1].match(/[a-z]+/g)).toEqual(ROOMS)
  expect(/FLATS = "([^"]*)"\.split/.exec(java)![1].split(' ')).toEqual(ARENAS.map((a) => a.id).filter((id) => !isRoom(id)))
  // the same two games as in TableArenasTest
  expect(tableRoom('8c1f2a10-0000-4000-8000-000000000001')).toBe('galleon')
  expect(tableRoom('f5dcbbf0-7544-4f58-bc08-ba0da986b200')).toBe('skyline')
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
