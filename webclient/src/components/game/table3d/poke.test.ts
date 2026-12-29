import { Ray, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { makePokes, thingsOf, type Walls } from './poke'
import type { SolidMark } from './solid'

// in the file's axes, where z is up: a candle at x 2, and a pond around x -3
const candle = { kind: 'flame', at: [[2, 0, 1], [2, 0, 1.3]] } as unknown as SolidMark
const pond = { kind: 'water', at: [[-4, -1, 0], [-2, -1, 0], [-2, 1, 0], [-4, 1, 0]] } as unknown as SolidMark
const seed = (i: number) => (i * 0.618) % 1
const look = (x: number, y: number) => new Ray(new Vector3(0, 4, 8), new Vector3(x, y, 0).sub(new Vector3(0, 4, 8)).normalize())

/** a box half a meter wide and one tall at x 0, z -2, as piecesOf hands it over */
const box: Walls = {
  lo: [-0.25, 0, -2.25],
  size: [0.5, 1, 0.5],
  place: [0, 1].flatMap((y) => [[0, 0], [1, 0], [1, 1], [0, 1]].flatMap(([x, z]) => [x * 65535, y * 65535, z * 65535])),
  index: [3, 2, 6, 3, 6, 7, 0, 1, 5, 0, 5, 4],
  piece: Array.from({ length: 8 }, () => [32768, 32768, 32768, 65535]).flat(),
  cut: 99,
}

test('a click finds the candle, the pond, or nothing', () => {
  const pokes = makePokes([candle, pond])
  expect(pokes.things.map((t) => t.kind)).toEqual(['flame', 'water'])
  expect(pokes.touch(look(2, 1.1))?.kind).toBe('flame')
  expect(pokes.touch(look(-3, 0))?.kind).toBe('water')
  expect(pokes.touch(look(6, 0))).toBeNull()
})

test('the shaders are told which mark was clicked and for how long already, until it is over', () => {
  const pokes = makePokes([pond, candle])
  const { poke, poked, felt } = pokes.uniforms
  pokes.tell(1000)
  expect(poke.value.every((p) => p.w === 99)).toBe(true)
  pokes.touch(look(2, 1.1), 0.5, 1000)
  pokes.tell(1500)
  expect(poke.value[0].w).toBeCloseTo(0.5)
  expect(poked.value[0].x).toBeCloseTo(seed(1))
  expect(felt.value[0]).toBe(2)
  pokes.tell(60000)
  expect(poke.value[0].w).toBe(99)
  expect(felt.value[0]).toBe(0)
})

test('only the last few clicks count', () => {
  const pokes = makePokes([candle, pond])
  for (let i = 0; i < 9; i++) pokes.touch(look(i % 2 ? 2 : -3, i % 2 ? 1.1 : 0), 0.5, i)
  pokes.tell(10)
  expect(pokes.uniforms.poke.value.length).toBe(4)
  expect(pokes.last()).toBe('water')
})

test('a loose thing rocks on its foot, and hides what stands behind it', () => {
  const pokes = makePokes([{ ...candle, at: [[0, 6, 0.2], [0, 6, 0.4]] } as SolidMark], box)
  const ray = new Ray(new Vector3(0, 0.5, 8), new Vector3(0, 0, -1))
  expect(pokes.touch(ray, 0.5, 0)).toEqual({ kind: 'thing', sound: 'knock' })
  pokes.tell(100)
  const at = pokes.uniforms.poke.value[0]
  expect([at.x, at.y, at.z].map((v) => +v.toFixed(3))).toEqual([0, 0, -2])
  expect(pokes.uniforms.felt.value[0]).toBe(4)
  // the great floor and walls are no things
  expect(makePokes([], { ...box, piece: Array(32).fill(0) }).touch(ray)).toBeNull()
})

test('a mark whose corners are missing is left out', () => {
  expect(thingsOf([{ ...pond, at: pond.at.slice(0, 2) }, { ...pond, at: [] }])).toEqual([])
})
