import { describe, expect, it } from 'vitest'
import type { Card } from '../../protocol/messages'
import { soundFor } from './fxSounds'

const card = (types: string[]) => ({ types, name: 'X' }) as unknown as Card

describe('soundFor', () => {
  it('gives each table event its sound', () => {
    expect(soundFor({ kind: 'cast', id: 'a', card: card(['Instant']), fromHand: true, by: null, ability: false, was: null }, true)).toBe('stack_cast')
    expect(soundFor({ kind: 'enter', id: 'a', card: card(['Creature']), playerId: 'p', from: 'stack', legendary: true, was: null }, true)).toBe('impact_epic')
    expect(soundFor({ kind: 'enter', id: 'a', card: card(['Land']), playerId: 'p', from: 'hand', legendary: false, was: null }, true)).toBe('play_card')
    expect(soundFor({ kind: 'leave', id: 'a', card: card(['Creature']), playerId: 'p', to: 'exile' }, true)).toBe('exile')
    expect(soundFor({ kind: 'life', playerId: 'p', delta: -3, life: 17 }, true)).toBe('life_loss')
  })

  it('leaves combat hits to the animation, which sounds them at each impact', () => {
    const strike = { kind: 'strike' as const, first: false, hits: [], cards: {} }
    expect(soundFor(strike, true)).toBeNull()
    expect(soundFor(strike, false)).toBe('combat_hit')
  })
})
