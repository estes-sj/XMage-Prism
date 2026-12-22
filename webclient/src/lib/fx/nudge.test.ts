import { expect, test } from 'vitest'
import { nudgeOffset } from './nudge'

test('a nudge starts and ends at rest and peaks in the middle', () => {
  expect(nudgeOffset('lunge', 0)).toMatchObject({ y: 0, z: 0 })
  expect(nudgeOffset('lunge', 1)).toMatchObject({ y: 0, z: 0 })
  expect(nudgeOffset('lunge', 0.5).z).toBeCloseTo(-1.6)
  expect(nudgeOffset('hop', 0.5)).toMatchObject({ y: 0.9, z: 0 })
})

test('a step holds its place in the middle, and a card back from the grave starts grey', () => {
  expect(nudgeOffset('step', 0.4, 2)).toEqual(nudgeOffset('step', 0.6, 2))
  expect(nudgeOffset('step', 0.5, 2).x).toBe(2)
  expect(nudgeOffset('rise', 0).shade).toBeLessThan(0.5)
  expect(nudgeOffset('rise', 1).shade).toBe(1)
})
