import { expect, test } from 'vitest'
import { addDays, answers, axisTop, calendar, counts, gameTypes, hourly, releases, settings, type Day } from './analyticsPoints'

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

test('changed settings add up over days, the most changed first', () => {
  const days: Day[] = [
    { day: '2026-12-28', settingsTold: { '0.10.1': 2 }, settings: { '0.10.1': { calm: { true: 1 }, volume: { '0.5': 1, '1': 1 } } } },
    { day: '2026-12-29', settingsTold: { '0.10.1': 1, '0.10.2': 4 }, settings: { '0.10.1': { volume: { '1': 1 } }, '0.10.2': { calm: { true: 3 } } } },
  ]
  expect(settings(days)).toEqual({ told: 7, list: [{ key: 'calm', changed: 4, values: [['true', 4]] }, { key: 'volume', changed: 3, values: [['1', 2], ['0.5', 1]] }] })
  expect(settings(days, '0.10.2')).toEqual({ told: 4, list: [{ key: 'calm', changed: 3, values: [['true', 3]] }] })
})

test('the answers to a question of the page are put together', () => {
  const days: Day[] = [
    { day: '2026-12-30', prompts: { '0.10.1': { 'highDetail.no': 1, 'highDetail.yes': 2 } } },
    { day: '2026-12-31', prompts: { '0.10.1': { 'highDetail.yes': 1 }, '0.10.2': { 'motion.no': 1 } } },
  ]
  expect(answers(days)).toEqual([{ prompt: 'highDetail', given: [['yes', 3], ['no', 1]], total: 4 }, { prompt: 'motion', given: [['no', 1]], total: 1 }])
  expect(answers(days, '0.10.2')).toHaveLength(1)
})

test('game types keep their order whichever games are left out, and rare ones are put together', () => {
  const days = calendar('2026-12-27', '2026-12-29')
  expect(days).toEqual(['2026-12-27', '2026-12-28', '2026-12-29'])
  expect(calendar('2026-12-29', '2026-12-27')).toEqual([])
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  const games = { '2026-12-27': { Duel: { unknown: 2 } }, '2026-12-28': { Duel: { completed: 1, cutShort: 4 }, Brawl: { completed: 3 } }, '2026-12-29': { Brawl: { cutShort: 1 } } }
  expect(gameTypes(days, games, ['completed', 'cutShort', 'unknown'])).toEqual({ series: ['Duel', 'Brawl'], parts: [[2, 0], [5, 3], [0, 1]] })
  expect(gameTypes(days, games, ['completed'])).toEqual({ series: ['Duel', 'Brawl'], parts: [[0, 0], [1, 3], [0, 0]] })
  const many = { '2026-12-28': Object.fromEntries('abcdefghi'.split('').map((type) => [type, { completed: 1 }])) }
  expect(gameTypes(['2026-12-28'], many, ['completed'])).toEqual({ series: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'Other'], parts: [[1, 1, 1, 1, 1, 1, 1, 2]] })
})
