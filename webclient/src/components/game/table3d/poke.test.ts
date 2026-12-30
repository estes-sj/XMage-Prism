import { Ray, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { flying } from './flyers'
import { canKnock, makePokes, thingOf, thingsOf, type Walls } from './poke'
import { POKES } from '../arena/looks'
import type { SolidMark } from './solid'

// in the file's axes, where z is up: a candle at x 2, and a pond around x -3
const candle = { kind: 'flame', at: [[2, 0, 1], [2, 0, 1.3]] } as unknown as SolidMark
const pond = { kind: 'water', at: [[-4, -1, 0], [-2, -1, 0], [-2, 1, 0], [-4, 1, 0]] } as unknown as SolidMark
type Box = Parameters<typeof canKnock>[0]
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
  expect(pokes.uniforms.poke.value.length).toBe(POKES)
  expect(pokes.last()).toBe('water')
})

test('a click on a pond adds to the last ones: their rings run on and the fish never jump back', () => {
  const pokes = makePokes([pond, candle])
  const { poke, felt, swim } = pokes.uniforms
  let far = 0
  for (let now = 1000; now < 4000; now += 16) {
    if ((now - 1000) % 800 === 0) pokes.touch(look(-3, 0), 0.5, now)
    pokes.tell(now)
    expect(swim.value).toBeGreaterThanOrEqual(far)
    expect(swim.value - far).toBeLessThan(0.05)
    far = swim.value
  }
  expect(far).toBeGreaterThan(1)
  expect(felt.value.filter((f) => f === 1)).toHaveLength(4)
  expect(poke.value[0].w).toBeLessThan(poke.value[1].w)
  // a candle still starts over
  pokes.touch(look(2, 1.1), 0.5, 4000)
  pokes.touch(look(2, 1.1), 0.5, 4100)
  pokes.tell(4200)
  expect(felt.value.filter((f) => f === 2)).toHaveLength(1)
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

test('only what stands free can be knocked: no wall, door, shelf, beam or paving', () => {
  const box = (wide: number, tall: number, deep: number, foot = 0): Box => [0, foot, 0, wide, foot + tall, deep]
  const table = box(1.6, 0.8, 1)
  const alone = (b: Box) => canKnock(b, [b])
  expect(alone(box(0.6, 0.9, 0.6))).toBe(true) // a barrel
  expect(alone(box(0.9, 2.1, 0.1))).toBe(false) // a door
  expect(alone(box(1.9, 0.07, 0.9, 1))).toBe(false) // a shelf
  expect(alone(box(0.3, 0.3, 2, 1))).toBe(false) // a beam
  expect(alone(box(0.8, 0.1, 0.8))).toBe(false) // a flagstone
  const cup = box(0.1, 0.15, 0.1, 0.8)
  expect(alone(cup)).toBe(false) // a hook on the wall
  expect(canKnock(cup, [table, cup])).toBe(true) // on the table it is a cup
  const [stone, next] = [box(0.8, 0.5, 0.6), box(0.8, 0.5, 0.6, 0.5)]
  expect(canKnock(stone, [stone, next])).toBe(false)
  expect(canKnock(stone, [stone, box(0.8, 0.05, 0.6, 0.5)])).toBe(true) // a lid
})

test('a barrel rocks with all its staves, a wall of planks stays', () => {
  const plank = (x: number, z = 0): Box => [x, 0, z, x + 0.1, 1, z + 0.02]
  const barrel = [plank(0), plank(0.1), plank(0.2), plank(0, 0.3), plank(0.2, 0.3), [0, 0.5, 0, 0.3, 0.55, 0.32] as Box]
  expect(thingOf(barrel[1], barrel)).toEqual([0, 0, 0, expect.closeTo(0.3), 1, 0.32])
  const wall = Array.from({ length: 40 }, (_, i) => plank(i * 0.1))
  expect(thingOf(wall[20], wall)).toBeNull()
  const door = wall.slice(0, 9)
  expect(thingOf(door[4], door)).toBeNull()
})

test('mist over the ground and light on a whole floor are no things', () => {
  const sheet = (kind: string, wide: number, deep: number) => ({ kind, at: [[0, 0, 0], [wide, 0, 0], [wide, deep, 0], [0, deep, 0]] }) as unknown as SolidMark
  expect(thingsOf([sheet('pulse', 6.4, 2), sheet('water', 18, 11), sheet('bloom', 3, 3)])).toEqual([])
  expect(thingsOf([sheet('pulse', 2, 2), sheet('water', 3, 7)]).map((t) => t.kind)).toEqual(['pulse', 'water'])
})

test('a bat that is clicked rolls over, and the whole flock hurries on without a jump', () => {
  const pokes = makePokes([{ kind: 'bats', at: [] } as unknown as SolidMark])
  const { fled } = pokes.uniforms
  const at = new Vector3(...flying('bats', 1)[3])
  const from = at.clone().add(new Vector3(0, 3, 5))
  expect(pokes.touch(new Ray(from, at.clone().sub(from).normalize()), 0.5, 1000)?.kind).toBe('bats')
  let far = 0
  for (let now = 1000; now < 8000; now += 16) {
    pokes.tell(now)
    expect(fled.value.x - far).toBeGreaterThanOrEqual(0)
    expect(fled.value.x - far).toBeLessThan(0.05)
    far = fled.value.x
  }
  expect(fled.value.z).toBe(3)
  expect(far).toBeGreaterThan(3)
  expect(fled.value.y).toBe(0)
})

test('what lies flat under the cards does not answer', () => {
  const pokes = makePokes([pond])
  expect(pokes.touch(look(-3, 0), 0.5, 0, [5, -3, 3])).toBeNull()
  expect(pokes.touch(look(-3, 0), 0.5, 0, [2, -3, 3])?.kind).toBe('water')
})
