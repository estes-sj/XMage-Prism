import { describe, expect, it } from 'vitest'
import { amountAnswer, parseAmountLabel } from './amounts'

describe('amounts', () => {
  it('reads the limits and the default from the label', () => {
    expect(parseAmountLabel('<font color=#f>Neera</font> [d7f], P/T: 2/7 - from 0 to 4 - default 4')).toEqual({ min: 0, max: 4, value: 4 })
    expect(parseAmountLabel('Breeches [35c], P/T: 3/3 - from 0 to 4 - default 0')).toEqual({ min: 0, max: 4, value: 0 })
  })
  it('falls back to the minimum when the label says nothing', () => {
    expect(parseAmountLabel('Something')).toMatchObject({ min: 0, value: 0 })
  })
  it('separates the answer with spaces, as the engine parses it', () => {
    expect(amountAnswer([4, 0])).toBe('4 0')
  })
})
