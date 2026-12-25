import { expect, test } from 'vitest'
import { advise, SLOW_MS } from './detailAdvice'

const good = { reduced: false, webgl: true, renderer: 'ANGLE (NVIDIA GeForce RTX 2060)', ms: 1 }

test('only a device that draws the test picture fast gets High detail', () => {
  expect(advise(good).high).toBe(true)
  expect(advise({ ...good, ms: SLOW_MS + 1 }).high).toBe(false)
  expect(advise({ ...good, ms: undefined }).high).toBe(false)
  expect(advise({ ...good, webgl: false }).high).toBe(false)
})

test('says what to change: hardware acceleration, or that the system asks for less motion', () => {
  expect(advise({ ...good, renderer: 'Google SwiftShader' }).why).toContain('hardware acceleration')
  expect(advise({ ...good, reduced: true })).toMatchObject({ high: false, why: expect.stringContaining('less motion') })
})
