import { describe, expect, it } from 'vitest'
import type { Player } from '../protocol/messages'
import { heldSince, seatColors } from './seats'
import { SEAT_COLORS } from './looks'

const p = (id: string, you = false) => ({ id, you }) as Player

describe('seats', () => {
  it('colours seats in turn order, you first', () => {
    const c = seatColors([p('a'), p('b', true), p('c')], true)
    expect([c.b, c.c, c.a]).toEqual(SEAT_COLORS.slice(0, 3))
    expect(seatColors([p('a')], false).a).toBe('var(--acc-hi)')
  })
  it('keeps the start of one holding of priority', () => {
    expect(heldSince('x', 10)).toBe(10)
    expect(heldSince('x', 50)).toBe(10)
    expect(heldSince('y', 60)).toBe(60)
  })
})
