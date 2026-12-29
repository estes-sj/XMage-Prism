import { expect, test } from 'vitest'
import { axisTop, counts, hourly, releases, type Day } from './analyticsPoints'

test('an hour nobody counted is a zero, and hours to come are left out', () => {
  const points = hourly([{ day: '2026-12-28', mostOnlineByHour: { '1': 3 } }], 'mostOnline', Date.parse('2026-12-28T02:30:00Z'))
  expect(points.map((p) => p.value)).toEqual([0, 3, 0])
  expect(points[1].at.toISOString()).toBe('2026-12-28T01:00:00.000Z')
})

test('the axis ends on a round number whose half is whole', () => {
  expect([0, 4, 5, 31, 40, 97, 101].map(axisTop)).toEqual([4, 4, 6, 40, 40, 100, 200])
})

test('counts add up over days, for all versions or one', () => {
  const days: Day[] = [
    { day: '2026-12-27', version: '0.10.0', skipped: { '0.10.0': { jig: 1, reel: 3 } } },
    { day: '2026-12-28', version: '0.10.1', skipped: { '0.10.0': { jig: 1 }, '0.10.1': { jig: 5 } } },
  ]
  expect(counts(days, 'skipped')).toEqual([['jig', 7], ['reel', 3]])
  expect(counts(days, 'skipped', '0.10.1')).toEqual([['jig', 5]])
  expect(releases(days)).toEqual({ '2026-12-28': '0.10.1' })
})
