import { expect, test } from 'vitest'
import { figure, seats, STRIDE } from './crowd'

test('nobody sits in the emperor box or before the players, and everybody looks at the sand', () => {
  const all = seats(false)
  expect(all.length / 6).toBeGreaterThan(250)
  for (let i = 0; i < all.length; i += 6) {
    const [x, y, z, face] = all.subarray(i, i + 4)
    if (y > 6) expect(Math.abs(x)).toBeGreaterThan(2.6)
    expect(z).toBeGreaterThan(1.4)
    // a step forward brings him nearer to the middle
    expect(Math.hypot(x + Math.cos(face), y + 0.6 + Math.sin(face))).toBeLessThan(Math.hypot(x, y + 0.6))
  }
  expect(seats(true).length).toBeGreaterThan(all.length)
  expect([...seats(false)]).toEqual([...all])
})

test('a figure is whole: every corner is one of its points', () => {
  const { points, index } = figure()
  expect(points.length % STRIDE).toBe(0)
  expect(Math.max(...index)).toBeLessThan(points.length / STRIDE)
  expect(points.every(Number.isFinite)).toBe(true)
})
