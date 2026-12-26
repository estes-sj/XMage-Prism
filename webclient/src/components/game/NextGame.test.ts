import { expect, test } from 'vitest'
import { listed } from './NextGame'

test('counts the cards of a list with its commander, not the Maybe list or token art', () => {
  expect(listed('99 [M10:242] Mountain\nSB: 1 [C20:1] Krenko\nMAYBE: 3 Shock\nTOKEN: [M10:1] Goblin 1/1')).toBe(100)
  expect(listed('')).toBe(0)
})
