import { expect, it } from 'vitest'
import { flock, flying, wingAt } from './flyers'

it("a bat's wing is whole from the shoulder to the tip, and its back edge arches between the fingers", () => {
  for (let i = 0; i <= 40; i++) {
    const [front, back] = wingAt(i / 40)
    expect(back).toBeGreaterThanOrEqual(front)
  }
  expect(wingAt(0.43)[1]).toBeLessThan(wingAt(0.3)[1])
  expect(wingAt(0.43)[1]).toBeLessThan(wingAt(0.56)[1])
})

it('every flyer has a place for each point, without holes in the numbers', () => {
  for (const kind of ['bats', 'books'] as const) {
    const g = flock(kind)
    expect(g.getAttribute('part').count).toBe(g.getAttribute('position').count)
    expect(g.getAttribute('who').count).toBe(g.getAttribute('position').count)
    expect(Array.from(g.getAttribute('position').array).every(Number.isFinite)).toBe(true)
  }
})

it('the flyers never jump: a small step in time is a small step on their way', () => {
  for (const kind of ['bats', 'books'] as const)
    for (let t = 0; t < 40; t += 0.1) {
      const [a, b] = [flying(kind, t), flying(kind, t + 0.1)]
      a.forEach((p, n) => expect(Math.hypot(...p.map((v, i) => v - b[n][i]))).toBeLessThan(0.7))
    }
})
