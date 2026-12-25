import { expect, test } from 'vitest'
import { FALL, smithNow } from './smith'

test('the hammer never jumps, and the work glows when it lands', () => {
  let [last] = smithNow(0)
  for (let t = 0; t < 40; t += 0.01) {
    const [angle] = smithNow(t)
    expect(Math.abs(angle - last)).toBeLessThan(0.2)
    last = angle
  }
  const [angle, heat] = smithNow(1.7 * 0.62 + 0.001)
  expect(angle).toBeCloseTo(FALL, 1)
  expect(heat).toBeGreaterThan(0.95)
})
