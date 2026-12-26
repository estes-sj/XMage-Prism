import { expect, test } from 'vitest'
import { BACK, DROP, FALL, hammerNow, leanNow, LOW, smithNow, toastNow } from './smith'

test('the hammer never jumps, and the work glows when it lands', () => {
  let [last] = smithNow(0)
  for (let t = 0; t < 40; t += 0.01) {
    const [angle] = smithNow(t)
    expect(Math.abs(angle - last)).toBeLessThan(0.25)
    last = angle
  }
  const [angle, heat] = smithNow(2.3 * 0.65 + 0.001)
  expect(angle).toBeCloseTo(FALL, 1)
  expect(heat).toBeGreaterThan(0.95)
  // he swings far back for it, and stands straight when it lands
  expect(smithNow(2.3 * 0.559)[0]).toBeCloseTo(BACK, 1)
  expect(leanNow(FALL)).toBe(0)
})

test('the guest sips, sets his mug down, and holds it high when something great happens', () => {
  let [last] = toastNow(0, 0)
  for (let t = 0; t < 50; t += 0.02) {
    const [angle] = toastNow(t, 0)
    expect(Math.abs(angle - last)).toBeLessThan(0.05)
    last = angle
  }
  expect(toastNow(10, 0)[0]).toBeCloseTo(LOW)
  expect(toastNow(10, 1)[0]).toBeGreaterThan(-0.1)
})

test('the trip hammer waits raised, and falls again and again when something great happens', () => {
  expect(hammerNow(5.2, 0)[0]).toBeCloseTo(0)
  const falls = Array.from({ length: 300 }, (_, i) => hammerNow(3 + i / 100, 1)[0]).filter((a, i, all) => a < DROP * 0.95 && !(all[i - 1] < DROP * 0.95))
  expect(falls.length).toBeGreaterThanOrEqual(2)
})
