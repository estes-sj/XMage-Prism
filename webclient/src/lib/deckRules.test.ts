import { describe, expect, it } from 'vitest'
import { deckTypesFor } from './deckRules'

const ALL = ['Constructed - Standard', 'Constructed - Canadian Highlander', 'Variant Magic - Commander', 'Variant Magic - Duel Commander', 'Variant Magic - Penny Dreadful Commander', 'Variant Magic - Freeform Commander', 'Variant Magic - Freeform Unlimited Commander', 'Variant Magic - Brawl', 'Variant Magic - Momir Basic', 'Limited']

describe('deck rules for a game type', () => {
  it('gives a Commander game the Commander rules', () => expect(deckTypesFor('Commander Free For All', ALL)).toEqual(['Variant Magic - Commander', 'Variant Magic - Duel Commander']))
  it('gives a variant its own rules', () => {
    expect(deckTypesFor('Brawl Two Player Duel', ALL)).toEqual(['Variant Magic - Brawl'])
    expect(deckTypesFor('Freeform Commander Free For All', ALL)).toEqual(['Variant Magic - Freeform Commander'])
    expect(deckTypesFor('Freeform Unlimited Commander', ALL)).toEqual(['Variant Magic - Freeform Unlimited Commander'])
    expect(deckTypesFor('Canadian Highlander Two Player Duel', ALL)).toEqual(['Constructed - Canadian Highlander'])
  })
  it('gives other games the constructed and limited rules', () => expect(deckTypesFor('Two Player Duel', ALL)).toEqual(['Constructed - Standard', 'Constructed - Canadian Highlander', 'Limited']))
  it('keeps every rule when none fits', () => expect(deckTypesFor('Oathbreaker Two Player Duel', ALL)).toEqual(ALL))
})
