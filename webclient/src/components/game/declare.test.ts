import { describe, expect, it, vi } from 'vitest'
import type { Game, Prompt } from '../../protocol/messages'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { dragged, isDefenderPrompt, pressAhead, pressCard, sendAttackers, stepAttackQueue } from './declare'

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

describe('a click or a drop while attackers are declared', () => {
  const key = (k: Partial<{ ctrlKey: boolean; shiftKey: boolean }> = {}) => ({ ctrlKey: false, metaKey: false, shiftKey: false, ...k })
  const answerUuid = vi.fn(async () => undefined)
  useStore.setState({ answerUuid } as never)

  it('groups with Ctrl and sends the group to whoever it is dropped on', () => {
    for (const id of ['a', 'b']) pressCard(id, { declares: true }, key({ ctrlKey: true }))
    expect(answerUuid).not.toHaveBeenCalled()
    expect(dragged('b')).toEqual(['b', 'a'])
    expect(dragged('c')).toEqual(['c'])
    sendAttackers(dragged('b'), 'them')
    expect(answerUuid).toHaveBeenLastCalledWith('b')
    expect(useUi.getState()).toMatchObject({ attackPick: { attacker: 'b', defender: 'them' }, attackQueue: { ids: ['a'], defender: 'them' }, attackGroup: [] })
  })
  it('queues the rest of a pile with Shift, only while declaring', () => {
    pressCard('a', { declares: true, pile: ['a', 'b', 'c'] }, key({ shiftKey: true }))
    expect(useUi.getState().attackQueue).toEqual({ ids: ['b', 'c'], defender: null })
    pressCard('a', { pile: ['a', 'b'] }, key({ shiftKey: true }))
    expect(useUi.getState().attackQueue).toBeNull()
  })
  it('queues creatures clicked before the server answered the last one, but not after Done', () => {
    const [a, b, c, other] = [1, 2, 3, 4].map((n) => `${String(n).repeat(8)}-1111-1111-1111-111111111111`)
    const answered = { type: 'GAME_SELECT', event: { options: { possibleAttackers: `[${a}, ${b}, ${c}]` } } } as unknown as Prompt
    useStore.setState({ game: { state: { ...game, combat: [] }, prompt: null, answered } } as never)
    pressCard(a, { declares: true }, key())
    for (const id of [a, b, c, other]) pressAhead(id)
    expect(useUi.getState().attackQueue).toEqual({ ids: [b, c], defender: null })
    pressAhead(b)
    expect(useUi.getState().attackQueue).toEqual({ ids: [c], defender: null })
    useUi.setState({ attackPick: null, attackQueue: null })
    pressAhead(b)
    expect(useUi.getState().attackQueue).toBeNull()
  })
})
