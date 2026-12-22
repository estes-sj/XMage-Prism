import { expect, it, vi } from 'vitest'
import { addMark, markIndex, marksOf } from './marks'

const kept = new Map<string, string>()
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v) })

it('keeps one mark a step and finds it on the timeline', () => {
  expect(addMark('g', { turn: 3, step: 'UPKEEP' })).toBe(true)
  expect(addMark('g', { turn: 3, step: 'UPKEEP' })).toBe(false)
  expect(marksOf('g')).toHaveLength(1)
  expect(marksOf('other')).toEqual([])
  const steps = [
    { index: 0, turn: 1, step: 'UPKEEP', player: 'Ann' },
    { index: 9, turn: 3, step: 'UPKEEP', player: 'Ann' },
    { index: 12, turn: 3, step: 'DRAW', player: 'Ann' },
  ]
  expect(markIndex(steps, { turn: 3, step: 'DRAW' })).toBe(12)
  // the replay has no state for that step: the turn it was in
  expect(markIndex(steps, { turn: 3, step: 'END_TURN' })).toBe(9)
  expect(markIndex(steps, { turn: 8, step: 'DRAW' })).toBeNull()
})
