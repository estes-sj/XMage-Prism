import { describe, expect, it } from 'vitest'
import type { Card, Player } from '../../../protocol/messages'
import { STRIP_D, areaD, areaW, cardPose, centerRows, coveredCards, layoutSeat, seatOrder, seatPose, seatBounds, seatRadius, spreadPile, tableBounds, toSeatFrame, turnPiles } from './seats'

const player = (name: string, you = false) => ({ id: name, name, you }) as Player
const land = (id: string, tapped = false) =>
  ({ id, name: id, types: ['Land'], subtypes: [], supertypes: [], rules: [], counters: [], power: '', toughness: '', token: false, permanent: { tapped, attachments: [], attachedTo: '' } }) as unknown as Card

describe('centered rows', () => {
  it('puts every row in the middle and keeps the order and gaps of its cards', () => {
    const creature = (id: string) => ({ ...land(id), types: ['Creature'], power: '1', toughness: '1' }) as Card
    const cards = [creature('a'), creature('b'), land('l')]
    const before = layoutSeat(cards, false)
    const after = centerRows(before)
    const x = (l: typeof before, id: string) => l.placed.get(id)!.x
    expect(x(after, 'b') - x(after, 'a')).toBe(x(before, 'b') - x(before, 'a'))
    for (const row of [['a', 'b'], ['l']]) {
      const middle = (Math.min(...row.map((id) => x(after, id))) + Math.max(...row.map((id) => x(after, id))) + after.cardWidth) / 2
      expect(Math.abs(middle - 1100)).toBeLessThan(2)
    }
  })
})

describe('seats', () => {
  it('starts with you and keeps turn order around the table', () => {
    const order = seatOrder([player('a'), player('b'), player('me', true), player('d')])
    expect(order.map((p) => p.name)).toEqual(['me', 'd', 'a', 'b'])
  })

  it('starts a spectator at the first player', () => {
    expect(seatOrder([player('a'), player('b')]).map((p) => p.name)).toEqual(['a', 'b'])
  })

  it('seats four at a long table, two to a side, going clockwise from you', () => {
    const [me, next, across, last] = [0, 1, 2, 3].map((i) => seatPose(i, 4))
    // you at the bottom right, the next player to your left, then the far side from left to right
    expect(me.z).toBeGreaterThan(0)
    expect(me.x).toBeGreaterThan(0)
    expect(next.z).toBeCloseTo(me.z)
    expect(next.x).toBeLessThan(0)
    expect(across.z).toBeLessThan(0)
    expect(across.x).toBeLessThan(0)
    expect(last.z).toBeCloseTo(across.z)
    expect(last.x).toBeGreaterThan(0)
    expect(across.angle).toBeCloseTo(Math.PI)
  })

  it('seats three with you alone at the bottom and two across, and two face to face', () => {
    const three = [0, 1, 2].map((i) => seatPose(i, 3))
    expect(three[0]).toMatchObject({ x: 0, angle: 0 })
    expect(three[1].z).toBeLessThan(0)
    expect(three[1].x).toBeLessThan(0)
    expect(three[2].x).toBeGreaterThan(0)
    expect(seatPose(1, 2)).toMatchObject({ x: 0, angle: Math.PI })
  })

  it('never overlaps two seats', () => {
    for (const n of [2, 3, 4, 5, 6]) {
      const boxes = Array.from({ length: n }, (_, i) => seatBounds(i, n))
      for (let a = 0; a < n; a++)
        for (let b = a + 1; b < n; b++) {
          const A = boxes[a]
          const B = boxes[b]
          const overlap = Math.min(A.maxX, B.maxX) - Math.max(A.minX, B.minX) > 0.01 && Math.min(A.maxZ, B.maxZ) - Math.max(A.minZ, B.minZ) > 0.01
          // a circle of five or more is checked by the corner test below, their boxes are tilted
          if (n <= 4) expect(overlap, `seats ${a} and ${b} of ${n}`).toBe(false)
        }
    }
  })

  it('seats every number of players along two sides in high detail, no two in one place and in turn order', () => {
    for (let n = 3; n <= 10; n++) {
      const seats = Array.from({ length: n }, (_, i) => seatPose(i, n, true))
      expect(new Set(seats.map((s) => `${s.x},${s.z}`)).size).toBe(n)
      // clockwise from above: the turn goes left along your side and right along the other
      const turned = seats.slice(1).filter((s, i) => s.z === seats[i].z && (s.z > 0 ? s.x < seats[i].x : s.x > seats[i].x)).length
      expect(turned).toBeGreaterThanOrEqual(n - 3)
    }
    expect(seatPose(0, 6, true)).toMatchObject({ x: 0, angle: 0 })
    expect(seatPose(1, 6, true).x).toBeLessThan(0)
    expect(seatPose(5, 6, true).x).toBeGreaterThan(0)
  })

  it.each([false, true])('keeps neighbouring battlefields apart (high detail: %s)', (fine) => {
    for (const n of [2, 3, 4, 5, 6]) {
      const a = seatPose(0, n, fine)
      const b = seatPose(1, n, fine)
      // the near corners of two neighbouring battlefields must not cross
      const corner = (p: typeof a, side: number) => {
        const lx = (side * p.w) / 2
        const lz = -areaD / 2
        return { x: p.x + lx * Math.cos(p.angle) + lz * Math.sin(p.angle), z: p.z - lx * Math.sin(p.angle) + lz * Math.cos(p.angle) }
      }
      const ca = corner(a, -1)
      const cb = corner(b, 1)
      expect(Math.hypot(ca.x - cb.x, ca.z - cb.z)).toBeGreaterThan(0.1)
      expect(seatRadius(n, a.w)).toBeGreaterThan(areaD / 2)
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
  it.each([false, true])('turns a point back into the frame of the seat it lies on (high detail: %s)', (fine) => {
    for (const n of [2, 3, 4]) {
      for (let i = 0; i < n; i++) {
        const p = seatPose(i, n, fine)
        // a point 1 to the owner's right and 2 towards the owner, in that seat's frame
        const x = p.x + 1 * Math.cos(p.angle) + 2 * Math.sin(p.angle)
        const z = p.z - 1 * Math.sin(p.angle) + 2 * Math.cos(p.angle)
        const back = toSeatFrame(x, z, n, fine)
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

  it('leaves only the top card of a pile uncovered', () => {
    const layout = layoutSeat([...['a', 'b', 'c'].map((id) => ({ ...land(id), name: 'Plains' })), land('x')], true)
    const top = ['a', 'b', 'c'].sort((p, q) => layout.placed.get(q)!.z - layout.placed.get(p)!.z)[0]
    expect(coveredCards(layout)).toEqual(new Set(['a', 'b', 'c'].filter((id) => id !== top)))
  })

  it('has no pose for a card the layout left out', () => {
    expect(cardPose(layoutSeat([], true), land('x'))).toBeNull()
  })
})

describe('the piles of a seat across the table', () => {
  it('peek out at the other end, and stay where they were', () => {
    const cards = [...['a', 'b', 'c'].map((id) => ({ ...land(id), name: 'Forest' }) as Card), { ...land('host'), name: 'Mine' } as Card, { ...land('aura'), types: ['Enchantment'] } as Card]
    cards[3].permanent!.attachments = ['aura']
    cards[4].permanent!.attachedTo = 'host'
    const before = layoutSeat(cards, false)
    const after = turnPiles(before, cards)
    const y = (l: typeof before, id: string) => l.placed.get(id)!.y
    const pile = before.stacks.find((s) => s.ids.length === 3)!.ids
    expect(y(before, pile[2])).toBeGreaterThan(y(before, pile[0]))
    expect(y(after, pile[2])).toBe(y(before, pile[0]))
    expect(y(after, pile[0])).toBe(y(before, pile[2]))
    expect(Math.sign(y(after, 'aura') - y(after, 'host'))).toBe(-Math.sign(y(before, 'aura') - y(before, 'host')))
  })
})

describe('a spread pile', () => {
  it('shows every card beside the next, over its neighbors, within the width it may use', () => {
    const layout = centerRows(layoutSeat(['a', 'b', 'c', 'd'].map((id) => ({ ...land(id), name: 'Forest' }) as Card), false))
    const ids = layout.stacks.find((s) => s.ids.length === 4)!.ids
    const { layout: after, box } = spreadPile(layout, ids, 1660)!
    const xs = ids.map((id) => after.placed.get(id)!.x).sort((a, b) => a - b)
    xs.slice(1).forEach((x, i) => expect(x - xs[i]).toBeGreaterThan(layout.cardWidth * 0.5))
    expect(xs[0]).toBeGreaterThanOrEqual(270)
    expect(xs[3] + layout.cardWidth).toBeLessThanOrEqual(1930)
    // the top card stays under the pointer, and the box covers where the pile was
    expect(after.placed.get(ids[3])!.x).toBe(layout.placed.get(ids[3])!.x)
    for (const id of ids) {
      const at = cardPose(layout, land(id))!
      expect(at.x > box.minX && at.x < box.maxX && at.z > box.minZ && at.z < box.maxZ).toBe(true)
      expect(cardPose(after, land(id))!.y).toBeGreaterThan(at.y + 0.06)
    }
  })
})
