import { expect, test, vi } from 'vitest'
import { bend, type Body, jointNo, JOINTS, wayOf } from './bones'
import { curled, type Haunt, makeCat, sitting } from './catlife'
import { flight } from './gait'

// minutes of a cat's life each: seconds of work on a busy machine
vi.setConfig({ testTimeout: 30_000 })

const calm = { yaw: 0, pitch: 0, twitch: 0 }
const haunt = { round: [[0, 0], [4, 0], [4, 2], [0, 2]] as [number, number][], stops: [{ at: [0, 0] as [number, number], does: [['sit', 3], ['wash', 3], ['lie', 2], ['sleep', 6]] as ['sit' | 'wash' | 'lie' | 'sleep', number][] }, { at: [4, 2] as [number, number], does: [['sit', 3]] as ['sit', number][] }] }

/** a meter to a floor, a leap onto a box, a step on it, and down again */
const box: Haunt = { round: [[0, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [6, 2], [0, 2]], stops: [{ at: [0.2, 0], does: [['stand', 1]] }, { at: [4, 0], does: [['sit', 2]] }], leaps: [{ from: [2, 0], to: [3, 0], high: 0.8 }, { from: [4.6, 0], to: [5.8, 0], high: 0 }] }
const each = (cat: ReturnType<typeof makeCat>, seconds: number, see: (i: number) => void) => { for (let i = 0; i < seconds * 60; i++) cat.tell(1 / 60), see(i) }

test('a foot that carries does not move, and there is always one that does', () => {
  const cat = makeCat(haunt, 1.75, () => 0.5)
  let was = cat.feet().map((f) => ({ ...f, at: [...f.at] }))
  let carried = 0
  each(cat, 40, () => {
    const now = cat.feet().map((f) => ({ ...f, at: [...f.at] }))
    if (cat.doing() === 'walk') {
      expect(now.some((f) => f.carries)).toBe(true)
      now.forEach((f, i) => {
        if (!f.carries || !was[i].carries) return
        carried++
        expect(Math.hypot(...f.at.map((v, c) => v - was[i].at[c]))).toBeLessThan(1e-9)
      })
    }
    was = now
  })
  expect(carried).toBeGreaterThan(1500)
})

test('a leap ends where it should, as high as it should, and gravity is the same all the way', () => {
  for (const [a, b, far] of [[0, 0.45, 0.6], [0.45, 0.7, 0.6], [0.7, 0, 1]]) {
    const f = flight(a, b, far)
    expect(f.at(9)[0]).toBeCloseTo(far, 5)
    expect(f.at(9)[1]).toBeCloseTo(b, 3)
    const falls = (t: number) => (f.at(t + 0.02)[1] - 2 * f.at(t)[1] + f.at(t - 0.02)[1]) / 0.0004
    expect(falls(0.13 + f.time * 0.3)).toBeCloseTo(-9.8, 1)
    expect(falls(0.13 + f.time * 0.7)).toBeCloseTo(-9.8, 1)
    for (const t of [0.13, 0.13 + f.time]) expect(Math.abs(f.at(t + 1e-5)[1] - f.at(t - 1e-5)[1])).toBeLessThan(2e-3)
  }
})

test('it leaps onto a box and down again, and its paws are on whatever is under them', () => {
  const cat = makeCat(box, 1.75, () => 0.5)
  const out = new Float32Array(JOINTS * 3)
  let [top, sat] = [0, 0]
  each(cat, 60, () => {
    const { foot } = cat.joints(out)
    top = Math.max(top, foot[1])
    if (cat.doing() === 'sit') sat = foot[1]
    if (cat.doing() !== 'leap') for (const f of cat.feet()) if (f.carries) expect(f.at[1] * 1.75).toBeCloseTo(foot[1], 5)
    for (const v of out) expect(Number.isFinite(v)).toBe(true)
  })
  expect(sat).toBeCloseTo(0.8)
  expect(top).toBeGreaterThan(0.95)
})

test('an elbow keeps both bones as long as they are', () => {
  const [a, b] = [[0, 0.2, 0], [0.03, 0.06, 0]] as [[number, number, number], [number, number, number]]
  const e = bend(a, b, 0.09, 0.09, -1)
  expect(Math.hypot(e[0] - a[0], e[1] - a[1])).toBeCloseTo(0.09)
  expect(Math.hypot(e[0] - b[0], e[1] - b[1])).toBeCloseTo(0.09)
})

test('nothing of the cat is under the floor, and asleep it is as small as a cushion', () => {
  const all = (b: Body) => Object.values(b) as [number, number, number][]
  for (let t = 0; t < 8; t += 0.1) for (const b of [sitting(t, calm, 1), curled(t, calm)]) for (const j of all(b)) expect(j[1]).toBeGreaterThan(0.005)
  for (const [x, y, z] of all(curled(1, calm))) expect(Math.hypot(x, z)).toBeLessThan(0.21), expect(y).toBeLessThan(0.15)
})

test('its way is closed and even', () => {
  const way = wayOf(haunt.round)
  const step = way.long / 200
  for (let i = 0; i < 200; i++) {
    const [a, b] = [way.at(i * step), way.at((i + 1) * step)]
    expect(Math.hypot(a[0] - b[0], a[2] - b[2])).toBeGreaterThan(step * 0.9)
    expect(Math.hypot(a[0] - b[0], a[2] - b[2])).toBeLessThan(step * 1.05)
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
      // five meters a second would be a jump; an ear or a paw may flick
      expect(far, `${cat.doing()} joint ${j} at ${i / 60}`).toBeLessThan(5 / 60)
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
