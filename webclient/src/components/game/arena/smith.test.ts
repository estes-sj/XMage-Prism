import { expect, test } from 'vitest'
import { DROP, frameAt, hammerNow, LOW, poseAt, smithNow, toastNow } from './smith'

test('a blow goes through all his poses and back to the first, and the work glows when it lands', () => {
  const times = [0, 0.3, 0.6, 0.65, 0.8]
  const poses = times.map((t) => [Math.sin(t * Math.PI * 2)])
  let [last] = poseAt(times, poses, smithNow(0)[0])
  for (let t = 0; t < 40; t += 0.005) {
    const [angle] = poseAt(times, poses, smithNow(t)[0])
    expect(Math.abs(angle - last)).toBeLessThan(0.05)
    last = angle
  }
  expect(frameAt(times, 0.3)).toBe(1)
  expect(frameAt(times, 0.9)).toBeCloseTo(4.5)
  expect(smithNow(2.3 * 0.65 + 0.001)[1]).toBeGreaterThan(0.95)
  // between two rounds his hammer rests
  expect(smithNow(2.3 * 5 + 2)[0]).toBe(0)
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
