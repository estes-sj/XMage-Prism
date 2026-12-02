import { describe, expect, it } from 'vitest'
import { timerChange } from './SavedBoards'

describe('timerChange', () => {
  it('warns only when the load turns the match timer on or off', () => {
    expect(timerChange(1200, false)).toContain('turns this game\'s timer on')
    expect(timerChange(0, true)).toContain('turns this game\'s timer off')
    expect(timerChange(1200, true)).toBe('')
    expect(timerChange(0, false)).toBe('')
    expect(timerChange(-1, true)).toBe('')
    expect(timerChange(undefined, false)).toBe('')
  })
})
