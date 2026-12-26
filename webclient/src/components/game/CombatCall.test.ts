import { expect, it } from 'vitest'
import type { Game } from '../../protocol/dto'
import { combatBegins } from './CombatCall'

const at = (step: string, turn = 3, creature: object | null = { tapped: false, summoningSick: false }) =>
  ({ step, turn, activePlayerId: 'a', players: [{ id: 'a', you: true, name: 'Ann', battlefield: creature ? [{ types: ['Creature'], canAttack: false, permanent: creature }] : [] }] }) as unknown as Game

it('calls each combat once, and only when somebody could attack', () => {
  expect(combatBegins(at('PRECOMBAT_MAIN'), at('BEGIN_COMBAT'))).toEqual({ id: 'a', you: true, name: 'Ann' })
  expect(combatBegins(at('PRECOMBAT_MAIN'), at('DECLARE_ATTACKERS'))).not.toBeNull()
  expect(combatBegins(at('BEGIN_COMBAT'), at('DECLARE_ATTACKERS'))).toBeNull()
  // another combat in the same turn, and one right after the turn before ended in its own
  expect(combatBegins(at('END_COMBAT'), at('BEGIN_COMBAT'))).not.toBeNull()
  expect(combatBegins(at('COMBAT_DAMAGE', 2), at('BEGIN_COMBAT', 3))).not.toBeNull()
  expect(combatBegins(at('PRECOMBAT_MAIN'), at('BEGIN_COMBAT', 3, null))).toBeNull()
  expect(combatBegins(at('PRECOMBAT_MAIN'), at('BEGIN_COMBAT', 3, { tapped: false, summoningSick: true }))).toBeNull()
  expect(combatBegins(null, at('BEGIN_COMBAT'))).toBeNull()
})
