import { expect, test } from 'vitest'
import { nudgeOffset } from './nudge'

test('a nudge starts and ends at rest and peaks in the middle', () => {
  expect(nudgeOffset('lunge', 0)).toEqual({ y: 0, z: 0 })
  expect(nudgeOffset('lunge', 1)).toEqual({ y: 0, z: 0 })
  expect(nudgeOffset('lunge', 0.5).z).toBeCloseTo(-1.6)
  expect(nudgeOffset('hop', 0.5)).toEqual({ y: 0.9, z: 0 })
})
