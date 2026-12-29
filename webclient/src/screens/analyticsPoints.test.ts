import { expect, test } from 'vitest'
import { axisTop, hourly } from './analyticsPoints'

test('an hour nobody counted is a zero, and hours to come are left out', () => {
  const points = hourly([{ day: '2026-12-28', mostOnlineByHour: { '1': 3 } }], 'mostOnline', Date.parse('2026-12-28T02:30:00Z'))
  expect(points.map((p) => p.value)).toEqual([0, 3, 0])
  expect(points[1].at.toISOString()).toBe('2026-12-28T01:00:00.000Z')
})

test('the axis ends on a round number whose half is whole', () => {
  expect([0, 4, 5, 31, 40, 97, 101].map(axisTop)).toEqual([4, 4, 6, 40, 40, 100, 200])
})
