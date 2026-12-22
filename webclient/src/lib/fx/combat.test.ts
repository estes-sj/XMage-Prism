import { describe, expect, it } from 'vitest'
import type { Card, Game } from '../../protocol/messages'
import { combatSummary, inDamage, incoming } from './combat'

const creature = (id: string, power: string, damage = 0, rules: string[] = []) => ({ id, name: id, power, rules, permanent: { damage } }) as unknown as Card
const game = (step: string, mine: Card[], theirs: Card[], life = 20) =>
  ({ step, players: [{ id: 'me', name: 'Me', life: 20, battlefield: mine }, { id: 'them', name: 'Them', life, battlefield: theirs }] }) as unknown as Game

describe('combatSummary', () => {
  const groups = [
    { defenderId: 'them', defenderName: '', blocked: false, attackers: ['bear'], blockers: [] },
    { defenderId: 'them', defenderName: '', blocked: true, attackers: ['angel'], blockers: ['wall'] },
  ]
  const before = game('DECLARE_BLOCKERS', [creature('bear', '2'), creature('angel', '5')], [creature('wall', '1')])
  it('lists each hit, marks the dead and totals the life', () => {
    const s = combatSummary(before, game('COMBAT_DAMAGE', [creature('bear', '2'), creature('angel', '5', 1)], [], 18), groups)
    expect(s.hits.map((h) => `${h.from}>${h.to} ${h.amount}${h.died ? ' dies' : ''}`)).toEqual(['bear>Them 2', 'angel>wall 5 dies', 'wall>angel 1'])
    expect(s.lives).toEqual([{ playerId: 'them', name: 'Them', delta: -2, before: 20, after: 18 }])
  })
  it('marks a creature still on the table with lethal damage as dead', () => {
    const hurt = { ...creature('wall', '1', 5), toughness: '4' }
    const s = combatSummary(before, game('COMBAT_DAMAGE', [creature('angel', '5')], [hurt]), [groups[1]])
    expect(s.hits[0].died).toBe(true)
  })
  it('only counts first strikers in the first strike step', () => {
    const s = combatSummary(before, game('FIRST_COMBAT_DAMAGE', [creature('bear', '2'), creature('angel', '5')], [creature('wall', '1')]), groups)
    expect(s.hits).toEqual([])
  })
})

describe('incoming', () => {
  const at = (step: string) => ({ ...game(step, [creature('bear', '3'), creature('twice', '2', 0, ['Double strike'])], []), combat: [{ defenderId: 'them', defenderName: '', blocked: false, attackers: ['bear', 'twice'], blockers: [] }, { defenderId: 'them', defenderName: '', blocked: true, attackers: ['bear'], blockers: ['x'] }] }) as unknown as Game
  it('adds up what nobody blocks, a double striker twice until its first hit', () => {
    expect(incoming(at('DECLARE_BLOCKERS'), 'them')).toBe(7)
    expect(incoming(at('FIRST_COMBAT_DAMAGE'), 'them')).toBe(5)
    expect(incoming(at('COMBAT_DAMAGE'), 'them')).toBe(0)
    expect(incoming(at('DECLARE_BLOCKERS'), 'me')).toBe(0)
  })
})

it('knows the damage steps, and a game that has no step yet', () => {
  expect(['COMBAT_DAMAGE', 'FIRST_COMBAT_DAMAGE', 'DECLARE_BLOCKERS', null, undefined].map(inDamage)).toEqual([true, true, false, false, false])
})
