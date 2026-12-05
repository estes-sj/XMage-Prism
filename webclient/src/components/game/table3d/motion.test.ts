import { describe, expect, it } from 'vitest'
import { ease } from './motion'

describe('ease', () => {
  it('moves part of the way, further when faster, and never past the goal', () => {
    expect(ease(0.016, 1)).toBeGreaterThan(0.1)
    expect(ease(0.016, 1.5)).toBeGreaterThan(ease(0.016, 0.5))
    expect(ease(10, 1.5)).toBeLessThan(1)
  })
})
