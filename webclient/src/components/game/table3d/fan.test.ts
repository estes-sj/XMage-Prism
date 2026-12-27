import { describe, expect, it } from 'vitest'
import type { Game } from '../../../protocol/messages'
import { fanSlot, fightSpots } from './fan'
import { seatPose } from './seats'

describe('the hand fan', () => {
  it('stays inside the view, and the middle of every card can be pointed at', () => {
    for (const [hw, hh] of [[1.5, 0.73], [0.5, 0.73]])
      for (const n of [1, 2, 7, 12, 25]) {
        const all = Array.from({ length: n }, (_, i) => fanSlot(i, n, hw, hh))
        for (const s of all) {
          expect(Math.abs(s.x) + s.w / 2).toBeLessThan(hw)
          expect(s.y).toBeGreaterThan(-hh)
        }
        for (let i = 1; i < n; i++) expect(all[i].x - all[i - 1].x).toBeGreaterThanOrEqual(all[i].w * 0.499)
      }
  })
  it('a large hand gets narrower to stay clear of the open log, a small one stays as it is', () => {
    const end = (n: number, free?: number) => { const s = fanSlot(n - 1, n, 1.5, 0.73, free); return s.x + s.w / 2 }
    expect(end(12)).toBeGreaterThan(0.9)
    expect(end(12, 0.9)).toBeLessThanOrEqual(0.9001)
    expect(fanSlot(2, 3, 1.5, 0.73, 0.9)).toEqual(fanSlot(2, 3, 1.5, 0.73))
  })
})

describe('a fight', () => {
  const pose = [seatPose(0, 2), seatPose(1, 2)]
  const world = (seat: number, s: { x: number; z: number }) => ({ x: pose[seat].x + s.x * Math.cos(pose[seat].angle) + s.z * Math.sin(pose[seat].angle), z: pose[seat].z - s.x * Math.sin(pose[seat].angle) + s.z * Math.cos(pose[seat].angle) })
  const combat = [{ defenderId: 'you', attackers: ['a'], blockers: ['x', 'y'] }, { defenderId: 'you', attackers: ['b'], blockers: [] }] as unknown as Game['combat']
  it('puts blockers across from their attacker, in lanes that do not touch', () => {
    const at = fightSpots(combat, (id) => pose['ab'.includes(id) ? 1 : 0])
    expect(at.size).toBe(4)
    const [a, b] = ['a', 'b'].map((id) => world(1, at.get(id)!))
    const [x, y] = ['x', 'y'].map((id) => world(0, at.get(id)!))
    expect(a.z).toBeLessThan(0)
    expect(x.z).toBeGreaterThan(0)
    expect((x.x + y.x) / 2).toBeCloseTo(a.x)
    const w = at.get('a')!.w
    expect(y.x - x.x).toBeGreaterThan(w * 1.4)
    expect(b.x - a.x).toBeGreaterThan(w * 1.4)
  })
  it('is held between the two seats that fight, also at a table for four', () => {
    const four = [0, 1, 2, 3].map((i) => seatPose(i, 4))
    // seat 0 attacks the seat beside it and the one across from it
    const seat: Record<string, number> = { a: 0, b: 0, x: 1, p1: 1, p3: 3 }
    const at = fightSpots([{ defenderId: 'p1', attackers: ['a'], blockers: ['x'] }, { defenderId: 'p3', attackers: ['b'], blockers: [] }] as unknown as Game['combat'], (id) => four[seat[id]] ?? null, 9)
    const w = (id: string) => ({ x: four[seat[id]].x + at.get(id)!.x, z: four[seat[id]].z + at.get(id)!.z })
    expect(w('a').x).toBeGreaterThan(0)
    expect(w('x').x).toBeLessThan(0)
    expect(w('a').z).toBeCloseTo(w('x').z)
    expect(w('a').z).toBeLessThan(four[0].z)
    expect(w('b').x).toBeCloseTo(four[0].x)
    expect(w('b').z).toBeGreaterThan(0)
  })
  it('stays clear of the portraits between two neighbors, however many attack', () => {
    const four = [0, 1, 2, 3].map((i) => seatPose(i, 4, true))
    for (const count of [1, 3, 6]) {
      const attackers = Array.from({ length: count }, (_, i) => `a${i}`)
      const at = fightSpots([{ defenderId: 'p1', attackers, blockers: [] }] as unknown as Game['combat'], (id) => four[id === 'p1' ? 1 : 0], 9)
      // a portrait stands at 0.4 in its seat and is about 1 deep
      for (const s of at.values()) expect(four[0].z + s.z + s.h / 2).toBeLessThan(four[0].z + 0.4 - 0.9)
    }
  })
})
