import { expect, test } from 'vitest'
import { isRoom } from '../looks'
import { ANSWERS, answer, loudest } from './answers'

test('every answer belongs to a room, is as loud as the others, and begins and ends in silence', () => {
  for (const [room, kind] of Object.entries(ANSWERS)) {
    expect(isRoom(room), room).toBe(true)
    const d = answer(kind, 22050)
    expect(d.every(Number.isFinite), kind).toBe(true)
    expect(d.reduce((m, v) => Math.max(m, Math.abs(v)), 0), kind).toBeLessThan(0.91)
    expect(loudest(d, 22050), kind).toBeGreaterThan(0.13)
    expect(loudest(d, 22050), kind).toBeLessThan(0.21)
    expect(Math.abs(d[0]), kind).toBeLessThan(0.05)
    expect(Math.abs(d.at(-1)!), kind).toBeLessThan(0.01)
  }
})
