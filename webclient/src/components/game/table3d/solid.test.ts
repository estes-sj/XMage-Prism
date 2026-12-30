import { expect, test } from 'vitest'
import { playingNow, SONGS } from '../../../lib/sound/bard'
import { fitRoom, limbsOf, markQuads, piecesOf, readRoom, ROOM_V, standing, swayOf, turnsOf } from './solid'

test('a room file gives back its places and corners, and a page in its place is no room', () => {
  const head = { verts: 3, tris: 1, lo: [0, 0, 0], size: [1, 1, 1], front: 7.4, marks: [] }
  let line = JSON.stringify(head)
  line += ' '.repeat((4 - ((line.length + 1) % 4)) % 4) + '\n'
  // nine places take 18 bytes, and two more to reach a full word
  const data = new Uint8Array(line.length + 20 + 12 + 12)
  data.set(new TextEncoder().encode(line))
  new Uint16Array(data.buffer, line.length, 9).set([0, 0, 0, 65535, 0, 0, 0, 65535, 0])
  new Uint16Array(data.buffer, line.length + 20, 6).set([1, 2, 3, 4, 5, 6])
  new Uint32Array(data.buffer, line.length + 32, 3).set([0, 1, 2])
  const room = readRoom(data.buffer)!
  expect([...room.place]).toEqual([0, 0, 0, 65535, 0, 0, 0, 65535, 0])
  expect([...room.uv]).toEqual([1, 2, 3, 4, 5, 6])
  expect([...room.index]).toEqual([0, 1, 2])
  expect(readRoom(new TextEncoder().encode('<!doctype html>\n').buffer as ArrayBuffer)).toBeNull()
})

test('a flame stands on its foot, and a swaying cloth needs no picture of its own', () => {
  const g = markQuads([{ kind: 'flame', at: [[1, 2, 3], [1, 2, 3.2]] }, { kind: 'sway', at: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] }])
  expect(g.getAttribute('position').count).toBe(6)
  // Blender's z is up here
  expect([...g.getAttribute('position').array.slice(0, 3)]).toEqual([1, 3, -2])
})

test('all corners of a flat light share one middle, so near the camera it goes whole and is never drawn askew', () => {
  const m = markQuads([{ kind: 'pulse', at: [[0, 2, 0], [4, 2, 0], [4, 2, 2], [0, 2, 2]] }]).getAttribute('middle').array
  expect(Array.from({ length: 6 }, (_, i) => [...m.slice(i * 3, i * 3 + 3)])).toEqual(Array(6).fill([2, 1, -2]))
})

test('a room grows until its bench stands beside the seats, and a rug or a lamp is not in the way', () => {
  const room = { lo: [-10, 0, -8] as [number, number, number], size: [20, 5, 16] as [number, number, number] }
  const at = (x: number, y: number, z: number) => [(x + 10) / 20, y / 5, (z + 8) / 16].map((v) => Math.round(v * 65535))
  const clear = { w: 15.4, h: 11, back: -4.3 }
  expect(standing([...at(0, 0.1, 0), ...at(0, 4, 0)], room)).toEqual([])
  expect(fitRoom([], 30.8, 11, clear).k).toBeCloseTo(2)
  const { k } = fitRoom(standing(at(6.5, 0.5, 0), room), 30.8, 11, clear)
  expect(15.4 / k).toBeLessThan(6.5)
  expect(15.4 / k).toBeGreaterThan(6)
})

test('a sleeper is part of the room, not a picture before it', () => {
  expect(markQuads([{ kind: 'nap', at: [[0, 0, 0], [0, 0, 1], [1, 0, 0]] }]).getAttribute('position')?.count ?? 0).toBe(0)
})

test('a banner moves at its lower edge, not where it hangs, and the wall beside it stays', () => {
  // it hangs from a line 4 up, 2 wide and 2 down; places are hung edge, lower edge, and three to the side
  const [way] = swayOf([{ kind: 'sway', at: [[-1, 0, 4], [1, 0, 4], [1, 0, 2], [-1, 0, 2]] }], [0, 65535, 0, 0, 0, 0, 65535, 0, 0], [], [0, 2, 0], [3, 2, 1])!
  const far = (i: number) => Math.hypot(...way.slice(i * 4, i * 4 + 3))
  expect([far(0), far(2)]).toEqual([0, 0])
  expect(far(1)).toBeCloseTo(0.13)
  expect(swayOf([], [0, 0, 0], [], [0, 0, 0], [1, 1, 1])).toBeNull()
})

test('a gust lifts a hanging cloth into the room, and leaves the wall behind it and the jar before it alone', () => {
  // a cloth one meter wide, the wall behind it, and a jar half a meter deep
  const at = (x: number, y: number, z: number) => [x, y, z].map((v) => Math.round(v * 6553.5))
  const cloth = [at(4, 3, 1), at(5, 3, 1), at(4.5, 1, 1)]
  const wall = [at(0, 0, 0.95), at(10, 0, 0.95), at(4.5, 1.2, 0.95)]
  const jar = [at(4.4, 1.1, 1), at(4.6, 1.1, 1.5), at(4.5, 1.5, 1.2)]
  const index = Array.from({ length: 9 }, (_, i) => i)
  const [, out] = swayOf([{ kind: 'sway', at: [[-1, 4, 3], [0, 4, 3], [0, 4, 1], [-1, 4, 1]] }], [...cloth, ...wall, ...jar].flat(), index, [-5, 0, -5], [10, 10, 10])!
  const moves = Array.from({ length: 9 }, (_, i) => Math.hypot(...out.slice(i * 4, i * 4 + 3)) > 0)
  expect(moves).toEqual([false, false, true, false, false, false, false, false, false])
  expect(out[2 * 4 + 2]).toBeGreaterThan(0)
})

test('no comment in the shader of a room swallows what plays the bard, wakes the dragon and swings the hammer', () => {
  const main = ROOM_V.replace(/\/\/.*/g, '').split('void main()')[1]
  for (const f of ['turning()', 'nap()', 'sleep()', 'play()', 'swing()']) expect(main).toContain(f)
})

test('a jar before the camera goes as a whole, a wall and a rug do not', () => {
  const [lo, size] = [[0, 0, 0], [65.535, 65.535, 65.535]] as [[number, number, number], [number, number, number]]
  // a thousand to one: a jar in two parts that share an edge under different numbers, a wall 20 long, a rug on the floor
  const jar = [0, 0, 0, 1000, 0, 0, 0, 1000, 0, 1000, 0, 0, 0, 1000, 0, 1000, 1000, 0]
  const wall = [5000, 0, 0, 25000, 0, 0, 5000, 3000, 0]
  const rug = [0, 100, 9000, 1000, 100, 9000, 0, 100, 10000]
  const out = piecesOf([...jar, ...wall, ...rug], Array.from({ length: 12 }, (_, i) => i), { lo, size })
  expect([...out.slice(0, 4)]).toEqual([500, 500, 0, 65535])
  expect([...out.slice(20, 24)]).toEqual([500, 500, 0, 65535])
  expect([out[27], out[39]]).toEqual([0, 0])
})

test('the hand of the bard goes along with his arm as one, and the lute under it stays', () => {
  // his seat, head, plucking hand, the one on the neck, the rose, a point before it, both elbows; Blender's z is up
  const marks = [{ kind: 'bard' as const, at: [[0, 0, 0], [0, 0, 0.9], [-0.1, -0.3, 0.4], [0.3, -0.25, 0.4], [0, -0.25, 0.4], [0, -1, 0.4], [-0.4, 0, 0.3], [0.4, 0, 0.3]] as [number, number, number][] }]
  const [lo, size] = [[-1, -1, -1], [2, 2, 2]] as [[number, number, number], [number, number, number]]
  const at = (x: number, y: number, z: number) => [x, z, -y].map((v) => Math.round(((v + 1) / 2) * 65535))
  const finger = [...at(-0.1, -0.29, 0.4), ...at(-0.06, -0.3, 0.4), ...at(-0.06, -0.29, 0.42)]
  const rose = [...at(-0.03, -0.25, 0.4), ...at(0.01, -0.25, 0.4), ...at(0, -0.25, 0.43)]
  const belly = [...at(-0.2, -0.24, 0.4), ...at(0.2, -0.24, 0.2), ...at(0, -0.1, 0.2)]
  const out = limbsOf(marks, [...finger, ...rose, ...belly], [0, 1, 2, 3, 4, 5, 6, 7, 8], { lo, size })!
  expect([...out]).toEqual([1, 1, 1, 0, 0, 0, 0, 0, 0])
  expect(limbsOf([{ kind: 'bard', at: marks[0].at.slice(0, 6) }], finger, [0, 1, 2], { lo, size })).toBeNull()
})

test('the bard never jumps: his hands follow waves that go on over every bar of every song', () => {
  // the only pace of song.z that is smooth where a bar ends
  const paces = [...ROOM_V.replace(/\/\/.*/g, '').matchAll(/song\.z \* ([\d.]+)/g)].map((m) => m[1])
  expect(paces.length).toBeGreaterThan(2)
  expect(new Set(paces)).toEqual(new Set(['3.14159']))
  const step = 1 / 120
  const quick = Math.min(...SONGS.tavern.map((t) => t.eighth))
  let last: number | null = null
  let worst = 0
  // all songs of an evening, bar by bar
  for (let t = 0; t < 1200; t += step) {
    const [soft, , z] = playingNow(t, 1)
    const now = soft * Math.cos(z * Math.PI)
    if (last !== null) worst = Math.max(worst, Math.abs(now - last))
    last = now
  }
  expect(worst).toBeLessThan((Math.PI * step) / quick + 0.02)
})

test('a ring turns around its crystal and the crystal does not', () => {
  // two triangles: one all at 1 from the middle, one close to it
  const place = [65535, 0, 32768, 0, 0, 32768, 32768, 0, 65535, 32768, 0, 32768, 36000, 0, 32768, 32768, 0, 36000]
  const [mid, axis] = turnsOf([{ kind: 'turn', at: [[0, 0, 0], [0, 0, 1], [0.9, 0, 0], [1.1, 0, 0]], speed: 0.5 }], place, [0, 1, 2, 3, 4, 5], { lo: [-1, 0, -1], size: [2, 1, 2] })!
  expect([...axis.slice(0, 4)]).toEqual([0, 1, 0, 0].map((v) => expect.closeTo(v)))
  expect(mid[3]).toBeCloseTo(0.5)
  expect([...axis.slice(12)]).toEqual(Array(12).fill(0))
  expect(turnsOf([], place, [], { lo: [0, 0, 0], size: [1, 1, 1] })).toBeNull()
})

test('a tentacle holds on at its root and moves most at its tip', () => {
  const [way] = swayOf([{ kind: 'curl', at: [[0, 0, 0], [0, 0, 1], [0, 0, 2]], thick: 0.5 }], [0, 0, 0, 0, 32768, 0, 0, 65535, 0, 65535, 65535, 0], [], [0, 0, 0], [3, 2, 1])!
  const far = [0, 1, 2, 3].map((i) => Math.hypot(...way.slice(i * 4, i * 4 + 3)))
  expect(far[0]).toBe(0)
  expect(far[2]).toBeGreaterThan(far[1])
  expect(far[3]).toBe(0)
  // a plank under its tip is near it with one end only
  const [plank] = swayOf([{ kind: 'curl', at: [[0, 0, 0], [0, 0, 1], [0, 0, 2]], thick: 0.5 }], [0, 65535, 0, 65535, 65535, 0, 65535, 65535, 65535], [0, 1, 2], [0, 0, 0], [3, 2, 1])!
  expect([...plank].every((v) => v === 0)).toBe(true)
})

test('who and what moves by itself is not drawn as a mark too', () => {
  const at = [[0, 0, 0], [1, 0, 0], [0, 0, 1]]
  for (const kind of ['smith', 'swing', 'turn', 'crowd', 'bard'] as const) expect(markQuads([{ kind, at }] as never).getAttribute('position')?.count ?? 0).toBe(0)
})
