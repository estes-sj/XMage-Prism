import { describe, expect, it } from 'vitest'
import { flashDirection } from './useFlash'

describe('flashDirection', () => {
  it('names the direction of a change', () => {
    expect(flashDirection(40, 37)).toBe('loss')
    expect(flashDirection(37, 40)).toBe('gain')
  })
  it('stays quiet on the first value and when nothing changed', () => {
    expect(flashDirection(undefined, 40)).toBeNull()
    expect(flashDirection(40, 40)).toBeNull()
  })
})
