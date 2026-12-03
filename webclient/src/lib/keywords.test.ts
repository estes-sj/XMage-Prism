import { describe, expect, it } from 'vitest'
import { keywordsOf } from './keywords'

const names = (rules: string[]) => keywordsOf(rules).map((k) => k.name)

describe('keywordsOf', () => {
  it('finds plain keywords on lines of their own or listed with commas', () => {
    expect(names(['Flying, vigilance', 'Trample'])).toEqual(['Flying', 'Vigilance', 'Trample'])
    expect(names(['First strike', 'Lifelink'])).toEqual(['First strike', 'Lifelink'])
  })

  it('reads keywords with a number, a cost or a quality', () => {
    expect(names(['Ward {2}'])).toEqual(['Ward {2}'])
    expect(keywordsOf(['Ward {2}'])[0].text).toContain('pays {2}')
    expect(names(['Protection from red'])).toEqual(['Protection from red'])
    expect(names(['Equip {1}{W}'])).toEqual(['Equip {1}{W}'])
    expect(names(['Toxic 2', 'Islandwalk'])).toEqual(['Toxic 2', 'Islandwalk'])
  })

  it('ignores ordinary rules text, reminder text and markup', () => {
    expect(names(['Whenever another creature enters, you gain 1 life.'])).toEqual([])
    expect(names(['Flying, and whenever this attacks, draw a card.'])).toEqual([])
    expect(names(['<i>Haste</i> (This creature can attack and {T} as soon as it comes under your control.)'])).toEqual(['Haste'])
  })

  it('lists each keyword once', () => {
    expect(names(['Flying', 'Flying'])).toEqual(['Flying'])
  })
})
