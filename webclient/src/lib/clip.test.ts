import { expect, it } from 'vitest'
import { clipStart } from './clip'

it('a clip has its moment in the middle, except near the ends of the game', () => {
  expect(clipStart(50, 100)).toBe(45)
  expect(clipStart(2, 100)).toBe(0)
  expect(clipStart(99, 100)).toBe(90)
  expect(clipStart(3, 6)).toBe(0)
})
