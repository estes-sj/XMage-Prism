import { expect, it } from 'vitest'
import { pressMana } from './manaRange'

it('picks one mana value, then a range, then starts over', () => {
  expect(pressMana(null, 3)).toEqual([3, 3])
  expect(pressMana([3, 3], 1)).toEqual([1, 3])
  expect(pressMana([3, 3], 3)).toBeNull()
  expect(pressMana([1, 3], 5)).toEqual([5, 5])
})
