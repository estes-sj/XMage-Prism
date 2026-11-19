import { describe, expect, it } from 'vitest'
import { CHANGES, MAX_ITEMS } from './changelog'

describe('changelog', () => {
  it('holds at most MAX_ITEMS bullets, newest day first, one entry per day', () => {
    expect(CHANGES.reduce((n, d) => n + d.items.length, 0)).toBeLessThanOrEqual(MAX_ITEMS)
    const days = CHANGES.map((d) => d.day)
    expect(days).toEqual([...days].sort().reverse())
    expect(new Set(days).size).toBe(days.length)
  })
})
