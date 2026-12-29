import { expect, test } from 'vitest'
import { loudest } from './answers'
import { touch, TOUCHES } from './touch'

test('every sound of a thing that is clicked is about as loud as the others, and begins and ends in silence', () => {
  for (const kind of TOUCHES) {
    const d = touch(kind, 22050)
    expect(d.every(Number.isFinite), kind).toBe(true)
    expect(d.reduce((m, v) => Math.max(m, Math.abs(v)), 0), kind).toBeLessThan(0.91)
    expect(loudest(d, 22050), kind).toBeGreaterThan(0.04)
    expect(loudest(d, 22050), kind).toBeLessThan(0.21)
    expect(Math.abs(d[0]), kind).toBeLessThan(0.05)
    expect(Math.abs(d.at(-1)!), kind).toBeLessThan(0.01)
  }
})
