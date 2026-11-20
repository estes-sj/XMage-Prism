import { describe, expect, it } from 'vitest'
import type { Card, Player } from '../../../protocol/messages'
import { STRIP_D, areaD, areaW, cardPose, layoutSeat, seatOrder, seatPose, seatRadius, tableBounds, toSeatFrame } from './seats'

const player = (name: string, you = false) => ({ id: name, name, you }) as Player
const land = (id: string, tapped = false) =>
  ({ id, name: id, types: ['Land'], subtypes: [], supertypes: [], rules: [], counters: [], power: '', toughness: '', token: false, permanent: { tapped, attachments: [], attachedTo: '' } }) as unknown as Card

describe('seats', () => {
  it('starts with you and keeps turn order around the table', () => {
    const order = seatOrder([player('a'), player('b'), player('me', true), player('d')])
    expect(order.map((p) => p.name)).toEqual(['me', 'd', 'a', 'b'])
  })

  it('starts a spectator at the first player', () => {
    expect(seatOrder([player('a'), player('b')]).map((p) => p.name)).toEqual(['a', 'b'])
  })

  it('puts seat 0 at the bottom and the next player to its left', () => {
    const me = seatPose(0, 4)
    expect(me.x).toBeCloseTo(0)
    expect(me.z).toBeGreaterThan(0)
    const next = seatPose(1, 4)
    expect(next.x).toBeLessThan(0)
    expect(next.z).toBeCloseTo(0)
    const across = seatPose(2, 4)
    expect(across.z).toBeLessThan(0)
  })

  it('keeps neighbouring battlefields apart', () => {
    for (const n of [2, 3, 4, 5, 6]) {
      const a = seatPose(0, n)
      const b = seatPose(1, n)
      // the near corners of two neighbouring battlefields must not cross
      const corner = (p: typeof a, side: number) => {
        const lx = (side * areaW) / 2
        const lz = -areaD / 2
        return { x: p.x + lx * Math.cos(p.angle) + lz * Math.sin(p.angle), z: p.z - lx * Math.sin(p.angle) + lz * Math.cos(p.angle) }
      }
      const ca = corner(a, -1)
      const cb = corner(b, 1)
      expect(Math.hypot(ca.x - cb.x, ca.z - cb.z)).toBeGreaterThan(0.1)
      expect(seatRadius(n)).toBeGreaterThan(areaD / 2)
    }
  })
})

describe('tableBounds', () => {
  it('holds both seats of a duel, strips included', () => {
    const b = tableBounds(2)
    expect(b.maxX).toBeCloseTo(areaW / 2)
    expect(b.maxZ).toBeCloseTo(seatPose(0, 2).z + areaD / 2 + STRIP_D)
    expect(b.minZ).toBeCloseTo(-b.maxZ)
  })
})

describe('toSeatFrame', () => {
  it('turns a point back into the frame of the seat it lies on', () => {
    for (const n of [2, 3, 4]) {
      for (let i = 0; i < n; i++) {
        const p = seatPose(i, n)
        // a point 1 to the owner's right and 2 towards the owner, in that seat's frame
        const x = p.x + 1 * Math.cos(p.angle) + 2 * Math.sin(p.angle)
        const z = p.z - 1 * Math.sin(p.angle) + 2 * Math.cos(p.angle)
        const back = toSeatFrame(x, z, n)
        expect(back.seat).toBe(i)
        expect(back.x).toBeCloseTo(1)
        expect(back.z).toBeCloseTo(2)
      }
    }
  })
})

describe('cardPose', () => {
  it('keeps every card inside the battlefield and turns tapped cards', () => {
    const cards = [land('a'), land('b', true), land('c')]
    const layout = layoutSeat(cards, true)
    for (const c of cards) {
      const p = cardPose(layout, c)!
      expect(Math.abs(p.x)).toBeLessThanOrEqual(areaW / 2)
      expect(Math.abs(p.z)).toBeLessThanOrEqual(areaD / 2)
      expect(p.tapped).toBe(c.permanent.tapped)
    }
  })

  it('has no pose for a card the layout left out', () => {
    expect(cardPose(layoutSeat([], true), land('x'))).toBeNull()
  })
})
