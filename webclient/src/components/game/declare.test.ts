import { describe, expect, it } from 'vitest'
import type { Game, Prompt } from '../../protocol/messages'
import { isDefenderPrompt, stepAttackQueue } from './declare'

const game = { step: 'DECLARE_ATTACKERS', activePlayerId: 'me', myPlayerId: 'me', players: [{ id: 'me', battlefield: [] }, { id: 'them', battlefield: [{ id: 'walker', types: ['Planeswalker'] }, { id: 'bear', types: ['Creature'] }] }] } as unknown as Game
const ask = (...targets: string[]) => ({ type: 'GAME_TARGET', event: { targets } }) as unknown as Prompt

describe('isDefenderPrompt', () => {
  it('knows the question whom to attack', () => {
    expect(isDefenderPrompt(game, ask('them', 'walker'))).toBe(true)
    expect(isDefenderPrompt(game, ask('bear'))).toBe(false)
    expect(isDefenderPrompt({ ...game, step: 'PRECOMBAT_MAIN' }, ask('them'))).toBe(false)
  })
})

describe('a shift-clicked pile', () => {
  const id = (n: number) => `${String(n).repeat(8)}-1111-1111-1111-111111111111`
  const [t1, t2, t3, tapped] = [1, 2, 3, 4].map(id)
  const declaring = (attacking: string[]) => ({ ...game, combat: attacking.length ? [{ attackers: attacking, blockers: [] }] : [] }) as unknown as Game
  const select = (open: string[]) => ({ type: 'GAME_SELECT', event: { options: { possibleAttackers: `[${open.join(', ')}]` } } }) as unknown as Prompt

  it('declares the rest one per prompt, skipping one that cannot attack', () => {
    const first = stepAttackQueue({ ids: [t2, tapped, t3], defender: null }, declaring([t1]), select([t1, t2, t3]))
    expect(first).toEqual({ answer: t2, queue: { ids: [t3], defender: null } })
    expect(stepAttackQueue(first.queue!, declaring([t1, t2]), select([t1, t2, t3]))).toEqual({ answer: t3, queue: null })
  })
  it('answers whom to attack with the pick made for the first, and waits when none was made', () => {
    expect(stepAttackQueue({ ids: [t3], defender: 'walker' }, declaring([t1]), ask('them', 'walker')).answer).toBe('walker')
    expect(stepAttackQueue({ ids: [t3], defender: null }, declaring([t1]), ask('them', 'walker'))).toEqual({ answer: null, queue: { ids: [t3], defender: null } })
  })
  it('stops at any other prompt', () => {
    expect(stepAttackQueue({ ids: [t3], defender: null }, declaring([]), { type: 'GAME_ASK', event: {} } as unknown as Prompt).queue).toBeNull()
  })
})
