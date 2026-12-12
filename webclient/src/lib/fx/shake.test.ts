import { expect, it } from 'vitest'
import { shakeFor } from './shake'
import type { FxEvent } from './diff'

it('shakes hard for a wipe, a little for a player out or a big hit to you, and not otherwise', () => {
  expect(shakeFor({ kind: 'wipe', cards: [] })).toBe('big')
  expect(shakeFor({ kind: 'out', playerId: 'p', name: 'P', place: 3, of: 4, turn: 5 })).toBe('small')
  const life = (delta: number, you: boolean): FxEvent => ({ kind: 'life', playerId: 'p', delta, life: 20 + delta, you, combat: false })
  expect(shakeFor(life(-5, true))).toBe('small')
  expect(shakeFor(life(-4, true))).toBeNull()
  expect(shakeFor(life(-7, false))).toBeNull()
  expect(shakeFor(life(5, true))).toBeNull()
  expect(shakeFor({ kind: 'tap', id: 'c', playerId: 'p' })).toBeNull()
})
