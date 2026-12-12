import { describe, expect, it } from 'vitest'
import { stableKeys } from './stableKeys'

describe('stableKeys', () => {
  it('keeps a key when older lines are trimmed from the front', () => {
    const lines = ['a', 'b', 'b', 'c']
    const full = stableKeys(lines, (l) => l)
    const trimmed = stableKeys(lines.slice(1), (l) => l)
    expect(full).toEqual(['a', 'b', 'b#2', 'c'])
    // 'c' keeps its key; the second 'b' is now the first, its row is the only one that remounts
    expect(trimmed.at(-1)).toBe(full.at(-1))
  })
})
