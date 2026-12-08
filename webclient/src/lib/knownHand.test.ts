import { describe, expect, it } from 'vitest'
import type { Card } from '../protocol/dto'
import { isRevealedHand, knownHand } from './knownHand'

const card = (id: string) => ({ id }) as Card

describe('knownHand', () => {
  it('finds a hand played revealed, or one shared with you, by player name', () => {
    const groups = { revealed: [{ name: "Cards in Bob's hand", cards: [card('a')] }, { name: 'Orb of Dragonkind', cards: [card('b')] }], otherHands: [{ name: 'Cy', cards: [card('c')] }] }
    expect(knownHand(groups, { name: 'Bob', handCount: 1 })?.map((c) => c.id)).toEqual(['a'])
    expect(knownHand(groups, { name: 'Cy', handCount: 5 })?.map((c) => c.id)).toEqual(['c'])
    expect(knownHand(groups, { name: 'Al', handCount: 1 })).toBeNull()
    expect(groups.revealed.map(isRevealedHand)).toEqual([true, false])
  })
  it('drops a kept revealed hand once its size no longer matches the hand', () => {
    expect(knownHand({ revealed: [{ name: "Cards in Bob's hand", cards: [card('a')] }] }, { name: 'Bob', handCount: 2 })).toBeNull()
  })
})
