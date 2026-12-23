import { describe, expect, it } from 'vitest'
import { news } from './news'

const g = (turn: number, active: string, mine: number, theirs: number) => ({ turn, activePlayerId: active, players: [{ id: 'me', name: 'Ann', you: true, life: mine }, { id: 'bob', name: 'Bob', you: false, life: theirs }] }) as Parameters<typeof news>[0]

describe('what a screen reader is told', () => {
  it('names the turn and the life totals that changed, and nothing else', () => {
    expect(news(g(3, 'me', 20, 20), g(4, 'bob', 20, 20))).toBe('Turn 4, Bob’s turn.')
    expect(news(g(4, 'bob', 20, 18), g(5, 'me', 17, 20))).toBe('Turn 5, your turn. You have 17 life, 3 less. Bob has 20 life, 2 more.')
    expect(news(g(4, 'bob', 20, 20), g(4, 'bob', 20, 20))).toBe('')
    expect(news(null, g(1, 'me', 20, 20))).toBe('')
  })
})
