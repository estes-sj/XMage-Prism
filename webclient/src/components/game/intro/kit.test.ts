import { afterEach, expect, test, vi } from 'vitest'
import { timeline } from './kit'

afterEach(() => void vi.unstubAllGlobals())

/** seconds a scene of six seconds takes when every frame is `ms` long */
function lasts(ms: (frame: number) => number) {
  let now = 0
  let next: ((t: number) => void) | null = null
  vi.stubGlobal('performance', { now: () => now })
  vi.stubGlobal('requestAnimationFrame', (f: (t: number) => void) => ((next = f), 1))
  let over = false
  timeline(6, 1, () => {}, () => (over = true))
  for (let i = 0; !over; i++) {
    now += ms(i)
    next!(now)
  }
  return now / 1000
}

test('a scene lasts its time on a slow device too, and one hitch only holds it for a moment', () => {
  expect(lasts(() => 16)).toBeCloseTo(6, 1)
  expect(lasts(() => 200)).toBeLessThan(6.8)
  expect(lasts((i) => (i % 2 ? 16 : 300))).toBeLessThan(6.9)
  expect(lasts((i) => (i === 10 ? 1000 : 16))).toBeCloseTo(6.98, 1)
})
