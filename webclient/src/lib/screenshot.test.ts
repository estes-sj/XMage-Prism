import { expect, it } from 'vitest'
import { screenshotName } from './screenshot'

it('names a screenshot after the turn and the time', () => {
  expect(screenshotName(7, new Date(2026, 10, 20, 9, 5))).toBe('xmage-turn-7-2026-11-20-0905.png')
  expect(screenshotName(undefined, new Date(2026, 0, 2, 23, 59))).toBe('xmage-2026-01-02-2359.png')
})
