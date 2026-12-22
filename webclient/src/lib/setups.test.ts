import { expect, it } from 'vitest'
import { setupLabel, withSetup, type Setup } from './setups'

const s = (computers: number, skill: number, humans = 0): Setup => ({ humans, data: { gameType: 'Commander Two Player Duel', deckType: '', computers, aiKind: 'COMPUTER_MAD', skill, aiDeck: 'precon', bracket: 0, each: null } })

it('names a table setting and keeps the last three, each once', () => {
  expect(setupLabel(s(1, 4))).toBe('Commander Duel, one computer, skill 4')
  expect(setupLabel(s(0, 4, 1))).toBe('Commander Duel, one open seat')
  const list = [s(1, 1), s(1, 2), s(1, 3), s(1, 1), s(1, 4)].reduce(withSetup, [] as Setup[])
  expect(list.map((x) => x.data.skill)).toEqual([4, 1, 3])
})
