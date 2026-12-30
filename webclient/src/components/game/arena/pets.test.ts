import { expect, test } from 'vitest'
import { coverOf, inPicture } from './pets'

test('a place in the room is found in its picture', () => {
  // what the camera looks at is the middle
  const [x, y] = inPicture([0, 0, -0.75])
  expect(x).toBeCloseTo(0.5)
  expect(y).toBeCloseTo(0.5)
  // right is right, the back is higher up, and what is nearer is larger
  expect(inPicture([4, 0, 0])[0]).toBeGreaterThan(0.6)
  expect(inPicture([0, 0, -5])[1]).toBeLessThan(0.4)
  expect(inPicture([0, 0, 3])[2]).toBeGreaterThan(inPicture([0, 0, -5])[2])
})

test('a wide window cuts the picture above and below, a tall one at the sides', () => {
  expect(coverOf(1600, 900)).toEqual([1, 1])
  expect(coverOf(2100, 900)[1]).toBeLessThan(1)
  expect(coverOf(900, 900)[0]).toBeLessThan(1)
})
