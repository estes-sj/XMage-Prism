import { describe, expect, it } from 'vitest'
import type { Game, Prompt } from '../../protocol/messages'
import { isDefenderPrompt } from './declare'

const game = { step: 'DECLARE_ATTACKERS', activePlayerId: 'me', myPlayerId: 'me', players: [{ id: 'me', battlefield: [] }, { id: 'them', battlefield: [{ id: 'walker', types: ['Planeswalker'] }, { id: 'bear', types: ['Creature'] }] }] } as unknown as Game
const ask = (...targets: string[]) => ({ type: 'GAME_TARGET', event: { targets } }) as unknown as Prompt

describe('isDefenderPrompt', () => {
  it('knows the question whom to attack', () => {
    expect(isDefenderPrompt(game, ask('them', 'walker'))).toBe(true)
    expect(isDefenderPrompt(game, ask('bear'))).toBe(false)
    expect(isDefenderPrompt({ ...game, step: 'PRECOMBAT_MAIN' }, ask('them'))).toBe(false)
  })
})
