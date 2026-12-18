import { describe, expect, it } from 'vitest'
import type { Player } from '../protocol/messages'
import { heldSince, seatAvatars, seatColors } from './seats'
import { avatarFor, SEAT_COLORS } from './looks'

const p = (id: string, you = false) => ({ id, you }) as Player

describe('seats', () => {
  it('colours seats in turn order, you first', () => {
    const c = seatColors([p('a'), p('b', true), p('c')], true)
    expect([c.b, c.c, c.a]).toEqual(SEAT_COLORS.slice(0, 3))
    expect(seatColors([p('a')], false).a).toBe('var(--acc-hi)')
  })
  it('never gives an opponent the avatar you chose, nor two opponents the same one', () => {
    const named = (id: string, name: string, you = false) => ({ id, name, you }) as Player
    const theirs = avatarFor('Rardman', null)
    const a = seatAvatars([named('r', 'Rardman'), named('t', 'tunk', true), named('r2', 'Rardman')], theirs)
    expect(a.t).toBe(theirs)
    expect(new Set(Object.values(a)).size).toBe(3)
  })
  it('keeps the start of one holding of priority', () => {
    expect(heldSince('x', 10)).toBe(10)
    expect(heldSince('x', 50)).toBe(10)
    expect(heldSince('y', 60)).toBe(60)
  })
})
