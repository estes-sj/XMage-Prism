import { describe, expect, it } from 'vitest'
import { keepGroups } from './store'
import type { Card, CardGroup } from '../protocol/dto'

const group = (name: string, ...ids: string[]): CardGroup => ({ name, cards: ids.map((id) => ({ id }) as Card) })

describe('keepGroups', () => {
  it('keeps a group after the engine clears it, and replaces one of the same name', () => {
    const shown = keepGroups([], [group('Orb of Dragonkind', 'a', 'b')])
    expect(keepGroups(shown, [])).toBe(shown)
    expect(keepGroups(shown, [group('Orb of Dragonkind', 'c')])).toEqual([group('Orb of Dragonkind', 'c')])
    expect(keepGroups(shown, [group('Brainstone', 'd')]).map((g) => g.name)).toEqual(['Orb of Dragonkind', 'Brainstone'])
  })
})
