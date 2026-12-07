import { describe, expect, it } from 'vitest'
import type { CardResult, SetInfo } from '../protocol/dto'
import { keepPrint, printLanguage, sortPrints } from './printFilter'

const print = (setCode: string, number = '1'): CardResult => ({
  name: 'Forest', setCode, number, manaCost: '', manaValue: 0, types: ['Land'], subtypes: [], supertypes: ['Basic'],
  colors: '', rarity: 'Common', power: '', toughness: '', loyalty: '', rules: [],
})
const sets = new Map<string, SetInfo>([
  ['ZEN', { code: 'ZEN', name: 'Zendikar', type: 'Expansion', block: '', released: '2009-10-02' }],
  ['PMPS', { code: 'PMPS', name: 'Magic Premiere Shop 2005', type: 'Promotional', block: '', released: '2005-01-01' }],
  ['ANA', { code: 'ANA', name: 'Arena New Player Experience', type: 'Magic Arena', block: '', released: '2018-07-14' }],
])

describe('print filter', () => {
  it('leaves out foreign, special and hand-picked sets only when asked', () => {
    const all = { englishOnly: false, noSpecial: false, skipSets: [], randomTypes: [] }
    expect(['ZEN', 'PMPS', 'ANA'].map((c) => print(c)).filter((p) => keepPrint(p, all, sets))).toHaveLength(3)
    // Scryfall has Premiere Shop 287 only in Japanese, 1 is not in the list
    expect(keepPrint(print('PMPS', '287'), { ...all, englishOnly: true }, sets)).toBe(false)
    expect(keepPrint(print('PMPS', '1'), { ...all, englishOnly: true }, sets)).toBe(true)
    expect(keepPrint(print('ANA'), { ...all, noSpecial: true }, sets)).toBe(false)
    expect(keepPrint(print('ZEN'), { ...all, noSpecial: true, englishOnly: true }, sets)).toBe(true)
    expect(keepPrint(print('ZEN'), { ...all, skipSets: ['ZEN'] }, sets)).toBe(false)
  })

  it('names the language of a printing that has no English version', () => {
    expect(printLanguage(print('PMPS', '287'))).toBe('Japanese')
    expect(printLanguage(print('PMPS', '1'))).toBeUndefined()
    expect(printLanguage(print('ZEN'))).toBeUndefined()
  })

  it('sorts newest first as sent, oldest first, or by set name', () => {
    const list = ['ANA', 'ZEN', 'PMPS'].map((c) => print(c))
    expect(sortPrints(list, 'oldest', sets).map((p) => p.setCode)).toEqual(['PMPS', 'ZEN', 'ANA'])
    expect(sortPrints(list, 'set', sets).map((p) => p.setCode)).toEqual(['ANA', 'PMPS', 'ZEN'])
  })
})
