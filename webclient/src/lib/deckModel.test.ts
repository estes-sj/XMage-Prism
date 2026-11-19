import { describe, expect, it } from 'vitest'
import type { CardResult, DeckEntry } from '../protocol/dto'
import { statsOf } from './deckModel'

const card = (over: Partial<CardResult>): CardResult => ({
  name: 'x', setCode: 'ABC', number: '1', manaCost: '', manaValue: 0, types: ['Creature'], subtypes: [], supertypes: [],
  colors: '', rarity: 'Common', power: '', toughness: '', loyalty: '', rules: [], ...over,
})
const entry = (count: number, c: CardResult): DeckEntry => ({ name: c.name, count, setCode: c.setCode, number: c.number, card: c })

describe('statsOf', () => {
  it('splits the curve by colour and counts rarities', () => {
    const stats = statsOf([
      entry(2, card({ manaValue: 2, manaCost: '{1}{R}', colors: 'R', rarity: 'Rare' })),
      entry(1, card({ manaValue: 2, manaCost: '{W}{U}', colors: 'WU' })),
      entry(1, card({ manaValue: 3, colors: '' })),
      entry(4, card({ name: 'Mountain', types: ['Land'], rarity: 'Common' })),
    ])
    expect(stats.curveColors[2]).toEqual({ R: 2, M: 1 })
    expect(stats.curveColors[3]).toEqual({ C: 1 })
    expect(stats.rarities).toEqual({ Rare: 2, Common: 6 })
    expect(stats.curve[2]).toBe(3)
  })
})
