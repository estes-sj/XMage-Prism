import { describe, expect, it } from 'vitest'
import { bareName, folderOf, inFolder, deckNameOf, MAX_DECKS, putDeck, toDck, toOffer } from './savedDecks'
import { faceOf } from './deckModel'
import type { SavedDeck } from '../protocol/dto'

const d = (name: string): SavedDeck => ({ name, text: '1 [M10:146] Lightning Bolt', cards: 1, updated: 0 })
const full = Array.from({ length: MAX_DECKS }, (_, i) => d(`deck ${i}`))

it('a folder is the part of the name before a spaced slash', () => {
  expect(inFolder('Krenko', 'Goblins')).toBe('Goblins / Krenko')
  expect(inFolder('Goblins / Krenko', '')).toBe('Krenko')
  expect(inFolder('Goblins / Krenko', 'Red/White')).toBe('Red-White / Krenko')
  expect(folderOf('Burn w/ Bolts')).toBe('')
  expect(bareName('Burn w/ Bolts')).toBe('Burn w/ Bolts')
})

it('offers the decks an account lacks, and none that was copied before', () => {
  expect(toOffer([d('a'), d('b'), d('c')], [d('b')], ['0 c']).map((x) => x.name)).toEqual(['a'])
})

describe('putDeck', () => {
  it('refuses a deck past the limit but replaces or renames one', () => {
    expect(() => putDeck(full, d('new'))).toThrow(/Delete one first/)
    expect(putDeck(full, { ...d('deck 3'), cards: 9 })).toHaveLength(MAX_DECKS)
    const renamed = putDeck(full, d('renamed'), 'deck 3')
    expect(renamed.map((x) => x.name)).toContain('renamed')
    expect(renamed.map((x) => x.name)).not.toContain('deck 3')
  })
  it('trims and checks the name', () => {
    expect(putDeck([], d('  a  '))[0].name).toBe('a')
    expect(() => putDeck([], d('  '))).toThrow()
  })
})

describe('toDck', () => {
  it('keeps printings and marks the sideboard', () => {
    const e = (name: string, setCode: string, number: string, count: number) => ({ name, setCode, number, count }) as never
    expect(toDck({ name: '', main: [e('Lightning Bolt', 'M10', '146', 4)], side: [e('Sol Ring', '', '', 1)] })).toBe('4 [M10:146] Lightning Bolt\nSB: 1 Sol Ring')
  })

  it('keeps the Maybe list on lines of its own, which are no part of the deck', () => {
    const e = (name: string, count: number) => ({ name, setCode: 'M10', number: '1', count }) as never
    const text = toDck({ name: '', main: [e('Shock', 4)], side: [], maybe: [e('Krenko, Mob Boss', 1)] })
    expect(text).toBe('4 [M10:1] Shock\nMAYBE: 1 [M10:1] Krenko, Mob Boss')
    expect(faceOf(text)).toBe('Shock')
  })

  it('writes the chosen token art on TOKEN: lines after the cards', () => {
    const e = (name: string, setCode: string, number: string, count: number) => ({ name, setCode, number, count }) as never
    const deck = { name: '', main: [e('Krenko, Mob Boss', 'M13', '139', 1)], side: [], tokens: [{ name: 'Goblin', setCode: 'M13', imageNumber: 2 }] }
    expect(toDck(deck)).toBe('1 [M13:139] Krenko, Mob Boss\nTOKEN: [M13:2] Goblin')
  })
})

describe('deckNameOf', () => {
  it('names a saved deck whatever the line endings, and nothing for a pasted one', () => {
    const decks = [d('Burn'), { ...d('Goblins'), text: '1 Krenko, Mob Boss\n59 Mountain' }]
    expect(deckNameOf('1 Krenko, Mob Boss\r\n59 Mountain\n', decks)).toBe('Goblins')
    expect(deckNameOf('4 Shock', decks)).toBeNull()
  })
})
