import { describe, expect, it } from 'vitest'
import { plain } from '../../lib/richText'
import { conceded, lostGames, lostOrder, lostPattern, matchOver, outcome, outEarly } from './GameEndDialog'
import { endCast } from './intro/end'
import { seatOrder } from './intro/start'
import type { GameEnd } from '../../protocol/dto'

describe('lostPattern', () => {
  it('reads both ways the engine logs a loss, for that player only', () => {
    expect(lostPattern('alice').test('alice has lost the game')).toBe(true)
    expect(lostPattern('alice').test('alice lost the game due to having 0 or less life')).toBe(true)
    expect(lostPattern('alice').test('Bob has lost the game')).toBe(false)
    expect(lostPattern('a.b (x)').test('a.b (x) has lost the game')).toBe(true)
    expect(lostPattern('a.b').test('axb has lost the game')).toBe(false)
    // the engine colours the name
    expect(lostPattern('alice').test(plain("<font color='#20B2AA'>alice</font> has lost the game"))).toBe(true)
  })
})

describe('the ending', () => {
  const end = (won: boolean, gameInfo: string) => ({ won, gameInfo }) as GameEnd
  it('tells a win, a loss and a draw apart', () => {
    expect(outcome(end(true, 'You won the game'))).toBe('won')
    expect(outcome(end(false, 'You lost the game'))).toBe('lost')
    expect(outcome(end(false, 'The game is a draw'))).toBe('draw')
  })

  // the engine's own count of lost games is always 0
  const over = (wins: number[], o: Partial<GameEnd> = {}) => ({ won: false, gameInfo: 'You lost the game on turn 9.', additionalInfo: '', wins: wins[0], loses: 0, winsNeeded: 1, players: wins.map((w, i) => ({ you: i === 0, name: 'P' + i, left: i === 0, human: i === 0, wins: w })), ...o }) as GameEnd
  it('names no winner when the last person goes out while two computers are still in, though the engine gives one the win', () => {
    // as a real game logs it: no line about your loss, and all but the first computer beaten in the same moment
    expect(outEarly(over([0, 1, 0, 0]), ['P0 wants to concede', 'P2 has lost the game', 'P3 has lost the game', 'P1 has won the game'])).toBe(true)
    expect(outEarly(over([0, 1, 0, 0]), ['P3 has lost the game', 'P0 has lost the game', 'P2 has lost the game'])).toBe(true)
    // only one was left: that one has won
    expect(outEarly(over([0, 1, 0]), ['P2 has lost the game', 'P0 has lost the game'])).toBe(false)
    expect(outEarly(over([0, 1]), ['P0 has lost the game'])).toBe(false)
    // a card that wins the game beats the people last or first, a person who is still in goes on playing
    const people = over([0, 0, 1])
    people.players[2].human = true
    expect(outEarly(people, ['P0 has lost the game', 'P1 has lost the game'])).toBe(false)
  })

  it('knows giving up from being beaten', () => {
    expect(conceded(over([0, 1, 0]), ["<font color='#20B2AA'>P0</font> wants to concede"])).toBe(true)
    expect(conceded(over([0, 1, 0]), ['P1 wants to concede', 'P0 has lost the game'])).toBe(false)
  })

  it('counts the games you lost by the wins of the others, and knows a match that goes on', () => {
    expect(lostGames(over([0, 1]))).toBe(1)
    expect(matchOver(over([0, 1]), [])).toBe(true)
    expect(matchOver(over([0, 1], { winsNeeded: 2 }), [])).toBe(false)
    expect(matchOver(over([1, 2], { winsNeeded: 2 }), [])).toBe(true)
    expect(matchOver(over([0, 1], { winsNeeded: 2, additionalInfo: 'You have quit the match. ' }), [])).toBe(true)
    expect(matchOver(over([0, 0, 0], { winsNeeded: 2 }), ['P0 has lost the game'])).toBe(true)
  })

  it('reads who lost and in what order from the log', () => {
    expect(lostOrder(['Ann', 'Bob', 'Cy'], ['Bob has lost the game', 'Ann draws a card', 'Cy lost the game due to having 0 or less life'])).toEqual([1, 2])
    // a player logged twice counts where they were last
    expect(lostOrder(['Ann', 'Bob'], ['Bob has lost the game', 'Ann has lost the game', 'Bob has lost the game'])).toEqual([0, 1])
  })

  const seat = (you: boolean, left = false) => ({ you, left })
  it('strikes the last player to lose from the winner, and greys out the ones before', () => {
    expect(endCast('won', [seat(true), seat(false)], [])).toEqual({ heroes: [0], from: 0, to: 1, crumble: [1], out: [], winner: 0 })
    expect(endCast('won', [seat(false), seat(true), seat(false), seat(false)], [2, 0, 3])).toEqual({ heroes: [1], from: 1, to: 3, crumble: [3], out: [0, 2], winner: 1 })
    expect(endCast('lost', [seat(true), seat(false)], [0])).toEqual({ heroes: [0], from: 1, to: 0, crumble: [], out: [], winner: 1 })
    // you went out first, then the winner beat the last other player
    expect(endCast('lost', [seat(true), seat(false), seat(false)], [0, 2])).toEqual({ heroes: [0], from: 1, to: 2, crumble: [2], out: [], winner: 1 })
    expect(endCast('draw', [seat(true), seat(false), seat(false)], [1, 0, 2])).toEqual({ heroes: [0, 2], from: -1, to: -1, crumble: [], out: [1], winner: -1 })
  })
})

describe('seatOrder', () => {
  it('goes clockwise round the screen from the bottom, so each portrait heads for its own seat', () => {
    const at: Record<string, [number, number]> = { me: [50, 95], left: [5, 50], top: [50, 5], right: [95, 50] }
    expect(seatOrder(['top', 'right', 'me', 'left', 'gone'], (k) => at[k] ?? null, 50, 50)).toEqual(['me', 'left', 'top', 'right', 'gone'])
  })
})
