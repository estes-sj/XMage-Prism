import { describe, expect, it } from 'vitest'
import type { Card, Game } from '../../protocol/messages'
import { canBlockAny } from './interaction'

const card = (id: string, name: string, rules: string[] = []) => ({ id, name, rules }) as unknown as Card
const game = (attacker: Card, blockers: Card[] = []) =>
  ({ players: [{ battlefield: [attacker] }, { battlefield: blockers }], combat: [{ attackers: [attacker.id], blockers: [] }] }) as unknown as Game

describe('canBlockAny', () => {
  const dragon = card('a', 'Dragon', ['Flying'])
  it('refuses a ground creature against only fliers', () => {
    expect(canBlockAny(card('b', 'Gisa', ['Sacrifice another creature: ...']), game(dragon))).toBe(false)
  })
  it('lets fliers and reach creatures block a flier', () => {
    expect(canBlockAny(card('b', 'Bird', ['Flying']), game(dragon))).toBe(true)
    expect(canBlockAny(card('c', 'Spider', ['<i>Reach</i>']), game(dragon))).toBe(true)
  })
  it('lets anything block a ground attacker', () => {
    expect(canBlockAny(card('b', 'Gisa'), game(card('a', 'Bear')))).toBe(true)
  })
  it('refuses a creature that cannot block, and an attacker that cannot be blocked', () => {
    expect(canBlockAny(card('b', 'Gravecrawler', ['Gravecrawler can\'t block.']), game(card('a', 'Bear')))).toBe(false)
    expect(canBlockAny(card('b', 'Gisa'), game(card('a', 'Ninja', ["Ninja can't be blocked."])))).toBe(true) // only the exact line counts
    expect(canBlockAny(card('b', 'Gisa'), game(card('a', 'Ghost', ["can't be blocked."])))).toBe(false)
  })
})
