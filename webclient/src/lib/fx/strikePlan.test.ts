import { describe, expect, it } from 'vitest'
import { planStrikes, STRIKE_BUDGET } from './strikePlan'

const hits = (n: number, targets = ['p1']) => Array.from({ length: n }, (_, i) => ({ attacker: `a${i}`, target: targets[i % targets.length] }))

describe('planStrikes', () => {
  it('keeps one sound per hit on the original 240 ms spacing, scaled by speed', () => {
    const plan = planStrikes(hits(20), 1)
    expect(plan.audio).toHaveLength(20)
    expect(plan.audio[0]).toBeCloseTo(189)
    expect(plan.audio[19]).toBeCloseTo(19 * 240 + 189)
    expect(planStrikes(hits(20), 0.5).audio[19]).toBeCloseTo((19 * 240 + 189) / 2)
  })
  it('draws a single hit exactly as before', () => {
    const plan = planStrikes(hits(1), 1)
    expect(plan.visual).toEqual([{ index: 0, delay: 0, impact: 189 }])
    expect(plan.end).toBe(420)
  })
  it.each([2, 3, 20])('draws at most three hits of %i, over inside 600 ms at 1x', (n) => {
    const plan = planStrikes(hits(n), 1)
    expect(plan.visual.length).toBe(Math.min(3, n))
    expect(plan.end).toBeLessThanOrEqual(STRIKE_BUDGET)
    expect(plan.length).toBeLessThanOrEqual(plan.end)
  })
  it('shows each defender first, and settles every defender, even past three', () => {
    const plan = planStrikes(hits(12, ['p1', 'p2', 'c3', 'p4']), 1)
    expect(new Set(plan.visual.map((v) => `p${v.index % 4}`)).size).toBe(3)
    expect(Object.keys(plan.settle).sort()).toEqual(['c3', 'p1', 'p2', 'p4'])
    for (const t of Object.values(plan.settle)) expect(t).toBeLessThanOrEqual(STRIKE_BUDGET)
  })
})
