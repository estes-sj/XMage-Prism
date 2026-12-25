import { expect, it } from 'vitest'
import { boxOf } from './entrance'

const picture = (w: number, h: number, on: (x: number, y: number) => boolean) => Array.from({ length: w * h * 4 }, (_, i) => (on((i >> 2) % w, Math.floor((i >> 2) / w)) ? 255 : 0))

it('finds the figure in a mask, its weight in the middle rather than a sword', () => {
  const at = boxOf(picture(20, 10, (x, y) => (x >= 4 && x < 8 && y >= 2) || (y === 5 && x < 16)), 20, 10)!
  expect(at[1]).toBeCloseTo(0.2)
  expect(at[2]).toBeCloseTo(0.8)
  expect(at[3]).toBeCloseTo(0.8)
  expect(at[0]).toBeGreaterThan(0.3)
  expect(at[0]).toBeLessThan(0.4)
})

it('takes a mask of nothing or of everything for no figure', () => {
  expect(boxOf(picture(20, 10, () => false), 20, 10)).toBeNull()
  expect(boxOf(picture(20, 10, () => true), 20, 10)).toBeNull()
})
