import { expect, it } from 'vitest'
import { gouts } from './plumes'

it('each plume stands where its mark is, and has a place for every point', () => {
  const g = gouts([
    { kind: 'spout', at: [[6.8, 0.9, -0.2], [9.4, 0.9, -0.2], [9.4, 0.9, 3.9], [6.8, 0.9, 3.9]], speed: 1.15 },
    { kind: 'lava', at: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]] },
  ])
  const foot = g.getAttribute('foot')
  expect([foot.getX(0), foot.getY(0), foot.getZ(0)].map((v) => +v.toFixed(2))).toEqual([8.1, -0.2, -0.9])
  expect(foot.count).toBe(g.getAttribute('position').count)
  expect(g.getAttribute('who').getY(0)).toBeCloseTo(1.15)
  expect(gouts([]).getAttribute('position').count).toBe(0)
})
