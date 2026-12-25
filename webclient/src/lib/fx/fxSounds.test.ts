import { describe, expect, it } from 'vitest'
import type { Card } from '../../protocol/messages'
import { castVoices, laterSoundsFor, soundFor } from './fxSounds'

const card = (types: string[]) => ({ types, name: 'X', subtypes: [], rules: [], colors: [] }) as unknown as Card

describe('soundFor', () => {
  it('gives each table event its sound', () => {
    expect(soundFor({ kind: 'cast', id: 'a', card: card(['Instant']), fromHand: true, by: null, ability: false, was: null, turn: 1 }, true)).toBe('stack_cast')
    expect(soundFor({ kind: 'enter', id: 'a', card: card(['Creature']), playerId: 'p', from: 'stack', legendary: true, was: null }, true)).toBe('impact_epic')
    expect(soundFor({ kind: 'enter', id: 'a', card: card(['Land']), playerId: 'p', from: 'hand', legendary: false, was: null }, true)).toBe('play_card')
    expect(soundFor({ kind: 'leave', id: 'a', card: card(['Creature']), playerId: 'p', to: 'exile' }, true)).toBe('exile')
    expect(soundFor({ kind: 'life', playerId: 'p', delta: -3, life: 17, you: false, combat: true }, true)).toBe('life_loss')
  })

  it('makes a big life loss heavier, lands a hit outside combat, and races your heart at 5 life', () => {
    const life = (delta: number, life: number, you = false, combat = false) => ({ kind: 'life' as const, playerId: 'p', delta, life, you, combat })
    expect(soundFor(life(-5, 15), true)).toBe('impact_heavy')
    expect(soundFor(life(-4, 16), true)).toBe('life_loss')
    expect(laterSoundsFor(life(-3, 17))).toEqual([['projectile_impact', 120]])
    expect(laterSoundsFor(life(-3, 17, false, true))).toEqual([])
    expect(laterSoundsFor(life(-3, 5, true, true))).toEqual([['heartbeat', 350]])
    // already at 5 or less, or not your life: no heartbeat
    expect(laterSoundsFor(life(-1, 4, true, true))).toEqual([])
    expect(laterSoundsFor(life(-3, 5, false, true))).toEqual([])
    expect(laterSoundsFor(life(3, 8, true))).toEqual([])
    // the red glow brings its own
    expect(laterSoundsFor(life(-3, 5, true, true), true)).toEqual([])
  })

  it('leaves combat hits to the animation, which sounds them at each impact', () => {
    const strike = { kind: 'strike' as const, first: false, hits: [], cards: {} }
    expect(soundFor(strike, true)).toBeNull()
    expect(soundFor(strike, false)).toBe('combat_hit')
  })

  it('gives lands the voice of their type, else of the first colour they make, and events their own sounds', () => {
    const land = (over: object) => soundFor({ kind: 'enter', id: 'a', card: { ...card(['Land']), ...over }, playerId: 'p', from: 'hand', legendary: false, was: null }, true)
    expect(land({ subtypes: ['Island'] })).toBe('island')
    expect(land({ rules: ['{T}: Add {R} or {G}.'] })).toBe('mountain')
    expect(land({ rules: ['{T}: Add {C}.'] })).toBe('play_card')
    expect(soundFor({ kind: 'counter', target: 'a', name: '+1/+1', delta: 1, count: 1 }, true)).toBe('counter')
    expect(soundFor({ kind: 'leave', id: 'a', card: card(['Creature']), playerId: 'p', to: 'hand' }, true)).toBe('bounce')
    expect(soundFor({ kind: 'daynight', to: 'night' }, true)).toBe('night')
  })
})

describe('castVoices', () => {
  it('gives each colour its voice, two at most, and none without a colour', () => {
    const of = (...colors: string[]) => castVoices({ colors } as unknown as Card)
    expect(of()).toEqual([])
    expect(of('R')).toEqual(['cast_r'])
    expect(of('G', 'W')).toEqual(['cast_w', 'cast_g'])
    expect(of('W', 'U', 'B', 'R', 'G')).toEqual(['cast_w', 'cast_u'])
  })
})
