import { beforeEach, describe, expect, it } from 'vitest'
import type { Card, Game, Prompt } from '../protocol/messages'
import { isLoopQuestion, noteTarget, repeatable, triggerKey } from './chain'
import { useUi } from './useUi'

const QUEEN = 'aaaaaaaa-0000-0000-0000-000000000001'
const trigger = { id: 't1', name: 'Ability', rules: ['Whenever you gain life, put a +1/+1 counter on target creature or enchantment you control.'], source: { id: 's', name: 'Heliod, Sun-Crowned' } } as unknown as Card
const spell = { id: 'b1', name: 'Lightning Bolt', rules: [], source: null } as unknown as Card
const game = (stack: Card[]) => ({ stack, players: [{ id: 'p', name: 'Alice', battlefield: [{ id: QUEEN, name: 'Hornet Queen' }] }] }) as unknown as Game
const target = (extra: Record<string, unknown> = {}) =>
  ({ type: 'GAME_TARGET', event: { message: 'Select target creature or enchantment you control', targets: [QUEEN], cards: [], options: {}, ...extra } }) as unknown as Prompt

describe('trigger chains', () => {
  beforeEach(() => useUi.setState({ repeatCount: 1, repeatTarget: null, repeatStopped: null }))

  it('offers a repeat only for an ability on top of the stack, picked on the board, nothing picked yet', () => {
    expect(repeatable(target(), [trigger])).toBe(true)
    expect(repeatable(target(), [spell])).toBe(false)
    expect(repeatable(target({ cards: [spell] }), [trigger])).toBe(false)
    expect(repeatable(target({ options: { chosenTargets: `[${QUEEN}]` } }), [trigger])).toBe(false)
  })

  it('keeps the target for the next N - 1 answers, and keeps nothing at 1', () => {
    noteTarget(game([trigger]), target(), QUEEN)
    expect(useUi.getState().repeatTarget).toBeNull()
    useUi.setState({ repeatCount: 10 })
    noteTarget(game([trigger]), target(), QUEEN)
    expect(useUi.getState().repeatTarget).toMatchObject({ id: QUEEN, name: 'Hornet Queen', left: 9 })
    useUi.setState({ repeatCount: 'all', repeatTarget: null })
    noteTarget(game([trigger]), target(), QUEEN)
    expect(useUi.getState().repeatTarget?.left).toBe('all')
  })

  it('leaves a running repeat alone when it answers for itself', () => {
    useUi.setState({ repeatCount: 10, repeatTarget: { message: target().event.message!, trigger: triggerKey([trigger]), id: QUEEN, name: 'Hornet Queen', left: 3 } })
    noteTarget(game([trigger]), target(), QUEEN)
    expect(useUi.getState().repeatTarget?.left).toBe(3)
  })

  it('knows the loop question', () => {
    expect(isLoopQuestion({ type: 'GAME_ASK', event: { message: 'Draw game because of infinite looping?' } } as unknown as Prompt)).toBe(true)
    expect(isLoopQuestion({ type: 'GAME_ASK', event: { message: 'Mulligan?' } } as unknown as Prompt)).toBe(false)
  })
})
