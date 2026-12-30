import { expect, test } from 'vitest'
import { BIRDS, birdLife, bones, type Perch } from './birds'

let seed = 1
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const perches: Perch[] = [[0, 1, 0, 0], [4, 0.5, -2, 1]]
const shape = BIRDS.raven.shape

test('a raven caws, flies to the next stone and lands on it without a jump', () => {
  const b = birdLife({ shape, size: 1.7, perches, way: 'leave' }, random)
  const out = new Float32Array(66)
  for (let i = 0; i < 60; i++) b.tell(1 / 60)
  b.touch()
  expect(b.doing()).toBe('answer')
  let was = b.joints(out).foot
  let high = 0
  let prior = Float32Array.from(out)
  for (let i = 0; i < 60 * 5; i++) {
    b.tell(1 / 60)
    const { foot } = b.joints(out)
    expect(Math.hypot(foot[0] - was[0], foot[1] - was[1], foot[2] - was[2])).toBeLessThan(0.2)
    // no part of the body flicks through the air: the tip of a wing is the fastest
    for (let k = 0; k < 66; k++) expect(Math.abs(out[k] - prior[k])).toBeLessThan(0.28)
    expect(out.every(Number.isFinite)).toBe(true)
    high = Math.max(high, foot[1])
    ;[was, prior] = [foot, Float32Array.from(out)]
  }
  expect(b.doing()).toBe('perch')
  expect(was).toEqual([4, 0.5, -2])
  expect(high).toBeGreaterThan(1.2)
})

test('one frightened pigeon takes the flock along, and they all come back', () => {
  const flock = { fright: 0 }
  const all = perches.map((p, no) => birdLife({ shape: BIRDS.pigeon.shape, size: 2, perches: [p], way: 'scatter', flock, no }, random))
  const pass = (s: number) => { for (let i = 0; i < s * 60; i++) all.forEach((b) => b.tell(1 / 60)) }
  pass(1)
  all[0].touch()
  pass(6)
  expect(all.every((b) => b.away())).toBe(true)
  pass(25)
  expect(all.map((b) => b.doing()).every((d) => d === 'perch' || d === 'preen')).toBe(true)
})

test('every bird stands on its feet, and its folded wings lie at its body', () => {
  for (const { shape: s } of Object.values(BIRDS)) {
    const b = bones(s, { pitch: 0, low: 0, open: 0, flap: 0, neck: 0.5, out: 0, yaw: 0, nod: 0, gape: 0, tuck: 0, fan: 0, lift: 0 })
    expect(b.footL[1]).toBeCloseTo(0.004)
    expect(Math.abs(b.wR[2])).toBeLessThan(s.thick * 1.3)
    expect(b.head[1]).toBeGreaterThan(b.breast[1])
  }
})
