import { describe, expect, it } from 'vitest'
import type { Player } from '../protocol/messages'
import { applyToy, rollText, toysOf } from './toys'

describe('table toys (demo stand-in)', () => {
  it('adds a die already rolled, rolls it again, and removes it', () => {
    let toys = applyToy([], 'toyAdd', { kind: 'die', sides: 20, on: 'p1', x: 1, z: 2 }, 'me', () => 0.5)
    expect(toys).toHaveLength(1)
    expect(toys[0]).toMatchObject({ kind: 'die', sides: 20, value: 11, on: 'p1', owner: 'me' })
    toys = applyToy(toys, 'diceRoll', { id: toys[0].id }, 'me', () => 0.999)
    expect(toys[0].value).toBe(20)
    expect(applyToy(toys, 'toyRemove', { id: toys[0].id }, 'me')).toEqual([])
  })

  it('changes a counter, and never a die except by rolling', () => {
    let toys = applyToy([], 'toyAdd', { kind: 'counter', value: 3, text: 'poison', on: 'p1' }, 'me')
    toys = applyToy(toys, 'toyUpdate', { id: toys[0].id, value: 4 }, 'me')
    expect(toys[0]).toMatchObject({ value: 4, text: 'poison' })
    const dice = applyToy([], 'toyAdd', { kind: 'die', sides: 6 }, 'me', () => 0)
    expect(applyToy(dice, 'toyUpdate', { id: dice[0].id, value: 6 }, 'me')[0].value).toBe(1)
  })

  it('moves a toy to another seat', () => {
    const toys = applyToy([], 'toyAdd', { kind: 'note', text: 'hi', on: 'p1' }, 'me')
    expect(applyToy(toys, 'toyMove', { id: toys[0].id, on: 'p2', x: 3, z: -1 }, 'me')[0]).toMatchObject({ on: 'p2', x: 3, z: -1, text: 'hi' })
  })

  it('reads a coin as heads or tails', () => {
    expect(rollText({ sides: 2, value: 1 })).toBe('Heads')
    expect(rollText({ sides: 2, value: 2 })).toBe('Tails')
    expect(rollText({ sides: 20, value: 7 })).toBe('7')
  })
})

describe('toysOf', () => {
  const player = (id: string, cards: string[]) => ({ id, name: id, battlefield: cards.map((c) => ({ id: c })) }) as unknown as Player
  const a = player('a', ['a1'])
  const b = player('b', ['b1'])
  const toy = (on: string, owner = 'a') => applyToy([], 'toyAdd', { kind: 'counter', on }, owner)[0]

  it('shows a toy with the player it sits on, or whose permanent it sits on', () => {
    const toys = [toy('a'), toy('b1'), toy('a1', 'b')]
    expect(toysOf(toys, a, [a, b]).map((t) => t.on)).toEqual(['a', 'a1'])
    expect(toysOf(toys, b, [a, b]).map((t) => t.on)).toEqual(['b1'])
  })

  it('gives a toy whose card left the battlefield back to the player who put it there', () => {
    const toys = [toy('gone', 'b')]
    expect(toysOf(toys, a, [a, b])).toEqual([])
    expect(toysOf(toys, b, [a, b])).toHaveLength(1)
  })
})
