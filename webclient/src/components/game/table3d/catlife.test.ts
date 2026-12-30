import { expect, test } from 'vitest'
import { bend, type Body, curled, jointNo, JOINTS, makeCat, PACE, sitting, walking, wayOf } from './catlife'

const calm = { yaw: 0, pitch: 0, twitch: 0 }
const haunt = { round: [[0, 0], [4, 0], [4, 2], [0, 2]] as [number, number][], stops: [{ at: [0, 0] as [number, number], does: [['sit', 3], ['wash', 3], ['lie', 2], ['sleep', 6]] as ['sit' | 'wash' | 'lie' | 'sleep', number][] }, { at: [4, 2] as [number, number], does: [['sit', 3]] as ['sit', number][] }] }

test('a foot that stands does not slide while the cat walks', () => {
  for (const paw of ['pawL', 'pawR', 'toeL', 'toeR'] as const) {
    let stood = 0
    for (let t = 0; t < 2; t += 0.01) {
      const at = (s: number) => walking(s, s / 0.92, 1, calm)[paw]
      const [a, b] = [at(t), at(t + 0.01)]
      if (Math.max(a[1], b[1]) > 0.0141) continue
      stood++
      expect(b[0] - a[0] + PACE * 0.01).toBeCloseTo(0, 4)
    }
    expect(stood).toBeGreaterThan(90)
  }
})

test('an elbow keeps both bones as long as they are', () => {
  const [a, b] = [[0, 0.2, 0], [0.03, 0.06, 0]] as [[number, number, number], [number, number, number]]
  const e = bend(a, b, 0.09, 0.09, -1)
  expect(Math.hypot(e[0] - a[0], e[1] - a[1])).toBeCloseTo(0.09)
  expect(Math.hypot(e[0] - b[0], e[1] - b[1])).toBeCloseTo(0.09)
})

test('nothing of the cat is under the floor, and asleep it is as small as a cushion', () => {
  const all = (b: Body) => Object.values(b)
  for (let t = 0; t < 8; t += 0.1) for (const b of [walking(t, t, 1, calm), sitting(t, calm, 1), curled(t, calm)]) for (const j of all(b)) expect(j[1]).toBeGreaterThan(0.005)
  for (const [x, y, z] of all(curled(1, calm))) expect(Math.hypot(x, z)).toBeLessThan(0.21), expect(y).toBeLessThan(0.15)
})

test('its way is closed and even', () => {
  const way = wayOf(haunt.round)
  const step = way.long / 200
  for (let i = 0; i < 200; i++) {
    const [a, b] = [way.at(i * step), way.at((i + 1) * step)]
    expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThan(step * 0.9)
    expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(step * 1.05)
  }
})

test('it goes from deed to deed without a jump, and comes round to where it began', () => {
  const cat = makeCat(haunt, 1.75, () => 0.5)
  const [now, was] = [new Float32Array(JOINTS * 3), new Float32Array(JOINTS * 3)]
  const seen = new Set<string>()
  const { foot } = cat.joints(was)
  let last = foot
  let [slept, again] = [0, 0]
  for (let i = 0; i < 60 * 90; i++) {
    cat.tell(1 / 60)
    const { foot: here } = cat.joints(now)
    seen.add(cat.doing())
    if (cat.doing() === 'sleep') slept = 1
    if (slept && cat.doing() === 'wash') again = 1
    for (let j = 0; j < JOINTS; j++) {
      const far = Math.hypot(...[0, 1, 2].map((k) => now[j * 3 + k] * 1.75 + here[k] - was[j * 3 + k] * 1.75 - last[k]))
      // four meters a second would be a jump; an ear or a paw may flick
      expect(far, `${cat.doing()} joint ${j} at ${i / 60}`).toBeLessThan(4 / 60)
    }
    was.set(now)
    last = here
  }
  expect([...seen].sort()).toEqual(['lie', 'sit', 'sleep', 'walk', 'wash'])
  expect(again).toBe(1)
})

test('a click wakes it a little, and it falls asleep again', () => {
  const cat = makeCat({ ...haunt, stops: [{ at: [0, 0], does: [['sleep', 60]] }] }, 1.75, () => 0.5)
  const out = new Float32Array(JOINTS * 3)
  const run = (s: number) => { for (let i = 0; i < s * 60; i++) cat.tell(1 / 60) }
  const head = () => (cat.joints(out), out[jointNo('head') * 3 + 1])
  run(4)
  expect(cat.eyes()).toBe(0)
  const low = head()
  cat.touch()
  run(1.2)
  expect(head()).toBeGreaterThan(low + 0.03)
  expect(cat.eyes()).toBeGreaterThan(0.4)
  run(5)
  expect(cat.eyes()).toBe(0)
  expect(cat.doing()).toBe('sleep')
})
