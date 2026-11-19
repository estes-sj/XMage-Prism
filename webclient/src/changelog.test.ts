import { describe, expect, it } from 'vitest'
import { CHANGES } from './changelog'

describe('changelog', () => {
  it('lists days newest first, one entry per day', () => {
    const days = CHANGES.map((d) => d.day)
    expect(days).toEqual([...days].sort().reverse())
    expect(new Set(days).size).toBe(days.length)
  })
})
