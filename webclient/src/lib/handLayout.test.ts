import { describe, expect, it } from 'vitest'
import { handFocus, handLayout } from './handLayout'

describe('handLayout', () => {
  it('keeps the natural gap while the cards fit', () => {
    expect(handLayout(3, 100, 1000, 1)).toEqual([0, 108, 216])
  })

  it('overlaps evenly without a focus, the last card ending at the edge', () => {
    const lefts = handLayout(40, 140, 1100, null)
    expect(lefts[39] + 140).toBeCloseTo(1100)
    expect(lefts[1] - lefts[0]).toBeCloseTo(lefts[20] - lefts[19])
  })

  it('shows the focused card and its left neighbour whole, inside the row and in order', () => {
    for (const focus of [0, 1, 20, 38, 39]) {
      const lefts = handLayout(40, 140, 1100, focus)
      if (focus < 39) expect(lefts[focus + 1] - lefts[focus]).toBeCloseTo(140)
      // by the left end there is no room for the neighbour: the card under the pointer comes first
      if (focus > 1) expect(lefts[focus] - lefts[focus - 1]).toBeCloseTo(140)
      expect(lefts[39] + 140).toBeLessThanOrEqual(1100.001)
      for (let i = 1; i < 40; i++) expect(lefts[i]).toBeGreaterThan(lefts[i - 1])
    }
  })

  it('keeps the focused card where the even layout has it, under the pointer', () => {
    const even = handLayout(40, 140, 1100, null)
    expect(handLayout(40, 140, 1100, 20)[20]).toBeCloseTo(even[20])
  })

  it('puts the focused card under the pointer all along the row, so a click takes the card that is raised', () => {
    for (const [n, width, row] of [[20, 93, 766], [20, 147, 766], [60, 64, 766], [40, 140, 1100], [12, 160, 1328]]) {
      for (let x = 0; x < row; x++) {
        const focus = handFocus(n, width, row, x)!
        const left = handLayout(n, width, row, focus)[focus]
        expect(x >= left - 0.001 && x <= left + width + 0.001, `card ${focus} of ${n} at ${left}, pointer at ${x}`).toBe(true)
      }
    }
  })

  it('does not spread cards that do not cover each other, nor bring any closer than even', () => {
    // 8 cards of 160 in 1328: they touch only through the gap
    expect(handLayout(8, 160, 1328, 0)).toEqual(handLayout(8, 160, 1328, null))
    const even = handLayout(12, 160, 1328, null)
    const spread = handLayout(12, 160, 1328, 5)
    for (let i = 1; i < 12; i++) if (i <= 3 || i >= 8) expect(spread[i] - spread[i - 1]).toBeLessThanOrEqual(even[1] + 0.001)
    for (const i of [5, 6]) expect(spread[i] - spread[i - 1]).toBeGreaterThanOrEqual(even[1] - 0.001)
  })

  it('falls back to even overlap when the row is too narrow to spread', () => {
    expect(handLayout(60, 140, 500, 30)).toEqual(handLayout(60, 140, 500, null))
  })

  it('handles one card and none', () => {
    expect(handLayout(1, 100, 50, 0)).toEqual([0])
    expect(handLayout(0, 100, 500, null)).toEqual([])
  })
})

describe('handFocus', () => {
  it('reads the card under the pointer from the even layout', () => {
    const step = handLayout(40, 140, 1100, null)[1]
    expect(handFocus(40, 140, 1100, step * 10 + 1)).toBe(10)
    expect(handFocus(40, 140, 1100, 1099)).toBe(39)
    expect(handFocus(40, 140, 1100, -5)).toBeNull()
  })
})
