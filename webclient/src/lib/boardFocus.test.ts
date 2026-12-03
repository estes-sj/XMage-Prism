import { describe, expect, it } from 'vitest'
import board from '../fixtures/board.json'
import type { Game, Player } from '../protocol/messages'
import { focusedBoard, tableSeats } from './boardFocus'

const base = board.game as unknown as Game

function withOpponents(n: number): Game {
  const g = structuredClone(base)
  const me = g.players.find((p) => p.you)!
  const them = g.players.find((p) => !p.you)!
  const others: Player[] = Array.from({ length: n }, (_, i) => ({ ...structuredClone(them), id: `opp${i}`, name: `Opp ${i}`, battlefield: [] }))
  g.players = [me, ...others]
  g.activePlayerId = me.id
  g.combat = []
  return g
}

describe('focusedBoard', () => {
  it('follows the opponent whose turn it is', () => {
    const g = withOpponents(3)
    g.activePlayerId = 'opp2'
    expect(focusedBoard(g, null, true, 'opp0')).toBe('opp2')
  })

  it('on my turn shows the opponent I attack, else the board shown last', () => {
    const g = withOpponents(3)
    expect(focusedBoard(g, null, true, 'opp1')).toBe('opp1')
    g.combat = [{ defenderId: 'opp2', defenderName: 'Opp 2', blocked: false, attackers: ['x'], blockers: [] }] as Game['combat']
    expect(focusedBoard(g, null, true, 'opp1')).toBe('opp2')
  })

  it('keeps a pick for the rest of its turn only, and does not follow when told not to', () => {
    const g = withOpponents(3)
    g.activePlayerId = 'opp2'
    expect(focusedBoard(g, { id: 'opp0', turn: g.turn }, true, null)).toBe('opp0')
    expect(focusedBoard(g, { id: 'all', turn: g.turn }, true, null)).toBe('all')
    expect(focusedBoard(g, { id: 'opp0', turn: g.turn - 1 }, true, null)).toBe('opp2')
    expect(focusedBoard(g, null, false, 'opp1')).toBe('opp1')
    expect(focusedBoard(g, null, false, null)).toBe('opp0')
  })
})

describe('tableSeats', () => {
  it('sits one opponent across, two at the sides, more along the far edge', () => {
    expect(tableSeats(['a'])).toEqual({ west: null, north: ['a'], east: null })
    expect(tableSeats(['a', 'b'])).toEqual({ west: 'a', north: [], east: 'b' })
    expect(tableSeats(['a', 'b', 'c', 'd'])).toEqual({ west: 'a', north: ['b', 'c'], east: 'd' })
  })
})
