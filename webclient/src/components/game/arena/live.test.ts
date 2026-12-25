import { expect, it } from 'vitest'
import { nearness } from './live'

it('keeps the middle of a round fan in the middle when it is seen from the side', () => {
  const q: [number, number][] = [[2, 0], [4, 0], [6, 2], [0, 2]] // a square on the floor, its far side a third as wide
  const w = nearness(q)
  expect(w[2] / w[0]).toBeCloseTo(w[3] / w[1])
  // the diagonals cross a quarter of the way from the far corners
  const share = w[0] / (w[0] + w[2])
  expect(share).toBeCloseTo(1 / 4)
})
