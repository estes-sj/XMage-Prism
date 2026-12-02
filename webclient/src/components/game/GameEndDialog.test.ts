import { describe, expect, it } from 'vitest'
import { plain } from '../../lib/richText'
import { lostPattern } from './GameEndDialog'

describe('lostPattern', () => {
  it('reads both ways the engine logs a loss, for that player only', () => {
    expect(lostPattern('alice').test('alice has lost the game')).toBe(true)
    expect(lostPattern('alice').test('alice lost the game due to having 0 or less life')).toBe(true)
    expect(lostPattern('alice').test('Bob has lost the game')).toBe(false)
    expect(lostPattern('a.b (x)').test('a.b (x) has lost the game')).toBe(true)
    expect(lostPattern('a.b').test('axb has lost the game')).toBe(false)
    // the engine colours the name
    expect(lostPattern('alice').test(plain("<font color='#20B2AA'>alice</font> has lost the game"))).toBe(true)
  })
})
