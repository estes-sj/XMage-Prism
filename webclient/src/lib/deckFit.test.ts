import { describe, expect, it } from 'vitest'
import { deckFix } from './deckFit'
import type { DeckPreview } from '../protocol/dto'

const entry = (count: number, types: string[], supertypes: string[] = []) => ({ name: 'x', setCode: '', number: '', count, card: { types, supertypes } }) as unknown as DeckPreview['main'][number]
const preview = (main: number, leader: boolean, valid = false, errors: string[] = []): DeckPreview => ({
  main: [entry(main, ['Instant'])],
  sideboard: leader ? [entry(1, ['Creature'], ['Legendary'])] : [],
  errors,
  validationErrors: [],
  valid,
})

describe('deckFix', () => {
  it('says nothing for a valid deck or no check', () => {
    expect(deckFix(null, true)).toBeNull()
    expect(deckFix(preview(60, false, true), true)).toBeNull()
  })
  it('offers a duel for a 60-card deck under commander rules, with the first reason', () => {
    expect(deckFix(preview(60, false, false, ['Deck has no commander']), true)).toEqual({ reason: 'Deck has no commander', action: 'duel' })
  })
  it('offers commander for a 100-card deck with a legend under other rules', () => {
    expect(deckFix(preview(99, true), false)?.action).toBe('commander')
  })
  it('asks to review anything else', () => {
    expect(deckFix(preview(20, false), false)?.action).toBe('review')
    expect(deckFix(preview(80, true), true)?.action).toBe('review')
  })
})
