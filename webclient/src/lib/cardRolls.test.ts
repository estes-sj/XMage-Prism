import { describe, expect, it } from 'vitest'
import type { Player } from '../protocol/messages'
import { cardRollToys, isCardRoll, parseCardRoll } from './cardRolls'

// log lines as the engine writes them (PlayerImpl.rollDiceInner, flipCoin), player names in <font> tags; the plain d20
// and the coin lines are copied from a real game (webclient/e2e/cheat-dice.spec.ts)
const name = (n: string) => `<font color='#20b2aa'>${n}</font>`

describe('parseCardRoll', () => {
  it('reads one die', () => {
    expect(parseCardRoll(`[Roll a die] ${name('Alice')} rolled a d20, result: 2 (source: <font>Contact Other Plane [738]</font>)`)).toEqual({ player: 'Alice', sides: 20, values: [2] })
  })
  it('keeps only the result when a roll is ignored', () => {
    expect(parseCardRoll(`[Roll a die] ${name('Alice')} rolled 2d20, result: 17, ignoring 4`)).toEqual({ player: 'Alice', sides: 20, values: [17] })
  })
  it('reads several dice', () => {
    expect(parseCardRoll(`[Roll a die] ${name('Bob Smith')} rolled 2d6, results: [4, 6]`)).toEqual({ player: 'Bob Smith', sides: 6, values: [4, 6] })
  })
  it('reads a coin flip', () => {
    expect(parseCardRoll(`${name('Alice')} flipped Tails (source: <font>Fiery Gambit [4b8]</font>)`)).toEqual({ player: 'Alice', sides: 2, values: [2] })
    expect(parseCardRoll(`${name('Alice')} flipped Heads`)).toEqual({ player: 'Alice', sides: 2, values: [1] })
    expect(parseCardRoll(`${name('Alice')} flipped Tails`)).toEqual({ player: 'Alice', sides: 2, values: [2] })
  })
  it('leaves other lines alone', () => {
    for (const line of [
      `[Roll a planar die] ${name('Alice')} rolled CHAOS`,
      `${name('Alice')} chose Heads`,
      `${name('Alice')} lost the flip (source: <font>Fiery Gambit [4b8]</font>)`,
      `${name('Alice')} chose to keep Heads`,
      `${name('Alice')} casts Lightning Bolt`,
    ])
      expect(parseCardRoll(line)).toBeNull()
  })
})

describe('cardRollToys', () => {
  const players = [{ id: 'p1', name: 'Alice' }] as Player[]
  it('lays one toy per kept die at the player, ready to tumble', () => {
    const toys = cardRollToys({ player: 'Alice', sides: 6, values: [4, 6] }, players, 5)
    expect(toys.map((t) => [t.on, t.sides, t.value, t.rolls])).toEqual([['p1', 6, 4, 0], ['p1', 6, 6, 0]])
    expect(toys.every(isCardRoll)).toBe(true)
    expect(new Set(toys.map((t) => t.id)).size).toBe(2)
  })
  it('shows nothing for someone not at the table', () => {
    expect(cardRollToys({ player: 'Zed', sides: 20, values: [3] }, players, 5)).toEqual([])
  })
  it('a toy from the toy bar is not a card roll', () => {
    expect(isCardRoll({ id: '1795642845498-0' })).toBe(false)
  })
})
