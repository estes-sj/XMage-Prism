import { expect, it } from 'vitest'
import { viewAngle } from './camera'
import { seatPose } from './seats'

it("looks at an opponent from behind their seat, and from yours otherwise", () => {
  expect(viewAngle({ kind: 'seat' }, 4)).toBe(0)
  expect(viewAngle({ kind: 'board' }, 4)).toBe(0)
  expect(viewAngle({ kind: 'opponent', index: 0 }, 2)).toBeCloseTo(Math.PI)
  for (let i = 0; i < 3; i++) expect(viewAngle({ kind: 'opponent', index: i }, 4)).toBe(seatPose(i + 1, 4).angle)
  // the button cycles past the last opponent back to the first
  expect(viewAngle({ kind: 'opponent', index: 3 }, 4)).toBe(seatPose(1, 4).angle)
})

it('follows the attacked seat first, then whose turn it is, and comes home when you are attacked', async () => {
  const { followSeat } = await import('./camera')
  const p = (id: string, you = false) => ({ id, you, battlefield: [{ id: `${id}-bear` }] }) as never
  const players = [p('a'), p('me', true), p('b'), p('c')]
  // seat order starts from you: me 0, b 1, c 2, a 3
  expect(followSeat({ players, combat: [], activePlayerId: 'c' })).toBe(2)
  expect(followSeat({ players, combat: [], activePlayerId: 'me' })).toBe(0)
  expect(followSeat({ players, combat: [{ defenderId: 'b-bear' } as never], activePlayerId: 'me' })).toBe(1)
  expect(followSeat({ players, combat: [{ defenderId: 'me' } as never], activePlayerId: 'a' })).toBe(0)
})
