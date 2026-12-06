import { describe, expect, it } from 'vitest'
import { tokenMakers, tokenVariants } from './cardTokens'
import type { Deck } from './deckModel'
import type { DeckEntry } from '../protocol/dto'

const entry = (name: string, rules: string[]) => ({ name, setCode: 'X', number: '1', count: 1, card: { name, rules } }) as unknown as DeckEntry

describe('tokenMakers', () => {
  it('reads the size and words of a token from rules text', () => {
    expect(tokenMakers('Generous Gift', ['Destroy target permanent. Its controller creates a 3/3 green Elephant creature token.'], 'Elephant')).toEqual([
      { card: 'Generous Gift', pt: '3/3', text: '3/3 green Elephant creature token' },
    ])
    expect(tokenMakers('Treasure Map', ['create three Treasure tokens'], 'Treasure')).toEqual([{ card: 'Treasure Map', pt: null, text: '' }])
  })
})

describe('tokenVariants', () => {
  it('splits a token the deck makes in two sizes, and keeps one tile for one size', () => {
    const deck: Deck = {
      name: '',
      main: [entry('Generous Gift', ['Its controller creates a 3/3 green Elephant creature token.']), entry('Big Maker', ['Create a 5/5 green Elephant creature token with trample.']), entry('Elf Maker', ['Create a 1/1 green Elf Warrior creature token.'])],
      side: [],
    }
    const map = { 'Generous Gift': ['Elephant'], 'Big Maker': ['Elephant'], 'Elf Maker': ['Elf Warrior'] }
    const v = tokenVariants(deck, map)
    expect(v.map((x) => [x.name, x.pt])).toEqual([
      ['Elephant', '3/3'],
      ['Elephant', '5/5'],
      ['Elf Warrior', null],
    ])
    expect(v[1].makers[0].text).toBe('5/5 green Elephant creature token with trample')
  })
})
