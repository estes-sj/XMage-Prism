import { expect, test } from 'vitest'
import { shieldLevel, woundLevel } from './shield'

test('a shield cracks at 20 of 40, then 10 and 5; a wound deepens towards death', () => {
  expect([40, 20, 10, 5].map((l) => shieldLevel(l, true))).toEqual([0, 1, 2, 3])
  expect([20, 10, 5].map((l) => shieldLevel(l, false))).toEqual([0, 1, 2])
  expect([0, 1, 2, 3].map((d) => woundLevel(d, '4'))).toEqual([0, 1, 2, 3])
  expect(woundLevel(2, '*')).toBe(0)
})
