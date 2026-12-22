import { expect, test } from 'vitest'
import { fanPile } from './pileFan'

test('the top card stays, the others go to the side with room and never off the board', () => {
  const right = fanPile(['a', 'b', 'c'], 100, 5, 100, 1000)!
  expect([...right.x.values()]).toEqual([224, 162, 100])
  const left = fanPile(['a', 'b', 'c'], 890, 5, 100, 1000)!
  expect([...left.x.values()]).toEqual([766, 828, 890])
  expect(fanPile(Array.from({ length: 30 }, (_, i) => `${i}`), 400, 0, 100, 1000)!.right).toBeLessThanOrEqual(1000)
  expect(fanPile(['a', 'b'], 0, 0, 100, 104)).toBeNull()
})
