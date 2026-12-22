import { expect, it } from 'vitest'
import type { FxEvent } from './diff'
import { isEntrance } from './entrance'

const cast = (turn: number, more: object = {}, name = 'Krenko') => ({ kind: 'cast', id: 'x', by: 'p', ability: false, turn, card: { name, commander: true, ...more } }) as unknown as FxEvent

it('greets a commander once a game', () => {
  const first = cast(4)
  expect(isEntrance(first)).toBe(true)
  // asked again for its sound: the same answer
  expect(isEntrance(first)).toBe(true)
  expect(isEntrance(cast(7))).toBe(false)
  expect(isEntrance(cast(7, { commander: false }, 'Bear'))).toBe(false)
  // a new game starts from turn one
  expect(isEntrance(cast(2))).toBe(true)
  // the page was reloaded: it was cast twice before
  expect(isEntrance(cast(9, { commanderInfo: { castCount: 3 } }, 'Tivash'))).toBe(false)
})
