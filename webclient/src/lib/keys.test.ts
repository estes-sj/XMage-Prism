import { describe, expect, it } from 'vitest'
import { keyFor, meant, moveKey } from './keys'

describe('keys of your own', () => {
  it('moves a letter, and its old key does nothing', () => {
    const map = moveKey({}, 'u', 'Q') as Record<string, string>
    expect(map).toEqual({ u: 'q' })
    expect([meant('q', map), meant('Q', map), meant('u', map), meant('n', map), meant('Enter', map)]).toEqual(['u', 'u', '', 'n', 'enter'])
  })
  it('swaps with a letter that sits there already, and swaps back to nothing changed', () => {
    const map = moveKey({}, 'u', 'n') as Record<string, string>
    expect([keyFor('u', map), keyFor('n', map), meant('u', map), meant('n', map)]).toEqual(['n', 'u', 'n', 'u'])
    expect(moveKey(map, 'u', 'u')).toEqual({})
  })
  it('leaves the 3D table, the numbers and named keys alone', () => {
    for (const k of ['h', '3', ' ', '?', 'F5', 'Enter']) expect(typeof moveKey({}, 'u', k)).toBe('string')
  })
})
