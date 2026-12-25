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
})

describe('a fight', () => {
  const pose = [seatPose(0, 2), seatPose(1, 2)]
  const world = (seat: number, s: { x: number; z: number }) => ({ x: pose[seat].x + s.x * Math.cos(pose[seat].angle) + s.z * Math.sin(pose[seat].angle), z: pose[seat].z - s.x * Math.sin(pose[seat].angle) + s.z * Math.cos(pose[seat].angle) })
  const combat = [{ defenderId: 'you', attackers: ['a'], blockers: ['x', 'y'] }, { defenderId: 'you', attackers: ['b'], blockers: [] }] as unknown as Game['combat']
  it('puts blockers across from their attacker, in lanes that do not touch', () => {
    const at = fightSpots(combat, (id) => pose['ab'.includes(id) ? 1 : 0])
    const [a, b] = ['a', 'b'].map((id) => world(1, at.get(id)!))
    const [x, y] = ['x', 'y'].map((id) => world(0, at.get(id)!))
    expect(a.z).toBeLessThan(0)
    expect(x.z).toBeGreaterThan(0)
    expect((x.x + y.x) / 2).toBeCloseTo(a.x)
    const w = at.get('a')!.w
    expect(y.x - x.x).toBeGreaterThan(w * 1.4)
    expect(b.x - a.x).toBeGreaterThan(w * 1.4)
  })
})
