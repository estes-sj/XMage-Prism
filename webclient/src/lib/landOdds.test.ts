import { expect, it } from 'vitest'
import { landOdds } from './landOdds'

it('counts the chance of enough lands', () => {
  // one card from half lands, two cards worked out by hand: 1 - (2/4 * 1/3)
  expect(landOdds(60, 30, 1, 1)).toBe(50)
  expect(landOdds(4, 2, 2, 1)).toBe(83)
  expect(landOdds(99, 37, 11, 4)).toBe(65)
  expect(landOdds(60, 0, 10, 1)).toBe(0)
  expect(landOdds(40, 40, 9, 2)).toBe(100)
})
