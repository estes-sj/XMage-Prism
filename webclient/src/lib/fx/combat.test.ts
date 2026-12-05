import { describe, expect, it } from 'vitest'
import type { Card, Game } from '../../protocol/messages'
import { combatSummary } from './combat'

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
