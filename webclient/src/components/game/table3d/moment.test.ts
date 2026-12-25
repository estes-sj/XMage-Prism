import { expect, it } from 'vitest'
import { momentNow, momentOf, startMoment, swell } from './moment'

it('answers the big effects only', () => {
  expect(momentOf('wipe 7')?.shake).toBeGreaterThan(0)
  expect(momentOf('wipe 7 ice')?.color).not.toBe(momentOf('wipe 7')?.color)
  for (const small of ['untap 4', 'cast R', 'draw', 'daylight']) expect(momentOf(small)).toBeNull()
})

it('begins and ends at rest, and a weaker moment does not cut off a stronger one', () => {
  expect([swell(0), swell(1)]).toEqual([0, 0])
  expect(swell(0.2)).toBe(1)
  const [big, small] = [momentOf('final blow')!, momentOf('control')!]
  startMoment(big, 1000)
  startMoment(small, 1200)
  expect(momentNow(1300)?.moment).toBe(big)
  expect(momentNow(1000 + big.dur * 1000 + 1)).toBeNull()
  startMoment(small, 5000)
  expect(momentNow(5100)?.moment).toBe(small)
})
