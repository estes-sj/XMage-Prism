import { expect, it } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import { fitBox, viewAngle } from './camera'
import { seatPose } from './seats'

it("looks at an opponent from behind their seat, and from yours otherwise", () => {
  expect(viewAngle({ kind: 'seat' }, 4)).toBe(0)
  expect(viewAngle({ kind: 'board' }, 4)).toBe(0)
  expect(viewAngle({ kind: 'opponent', index: 0 }, 2)).toBeCloseTo(Math.PI)
  for (let i = 0; i < 3; i++) expect(viewAngle({ kind: 'opponent', index: i }, 4)).toBe(seatPose(i + 1, 4).angle)
  // the button cycles past the last opponent back to the first
  expect(viewAngle({ kind: 'opponent', index: 3 }, 4)).toBe(seatPose(1, 4).angle)
})

it('follows the attacked seat first, then whose turn it is, and comes home when you are attacked', async () => {
  const { followSeat } = await import('./camera')
  const p = (id: string, you = false) => ({ id, you, battlefield: [{ id: `${id}-bear` }] }) as never
  const players = [p('a'), p('me', true), p('b'), p('c')]
  // seat order starts from you: me 0, b 1, c 2, a 3
  expect(followSeat({ players, combat: [], activePlayerId: 'c' })).toBe(2)
  expect(followSeat({ players, combat: [], activePlayerId: 'me' })).toBe(0)
  expect(followSeat({ players, combat: [{ defenderId: 'b-bear' } as never], activePlayerId: 'me' })).toBe(1)
  expect(followSeat({ players, combat: [{ defenderId: 'me' } as never], activePlayerId: 'a' })).toBe(0)
})

it('keeps the whole table above the hand, and inside the picture', () => {
  for (const aspect of [1.4, 1.78, 2.3]) {
    const camera = new PerspectiveCamera(40, aspect, 1, 800)
    const box = { minX: -14, maxX: 14, minZ: -9, maxZ: 9 }
    const { position, target } = fitBox(camera, box, 8, 0, true, -0.4)
    camera.position.copy(position)
    camera.lookAt(target)
    camera.updateMatrixWorld()
    for (const x of [box.minX, box.maxX])
      for (const z of [box.minZ, box.maxZ]) {
        const at = new Vector3(x, 0, z).project(camera)
        expect(at.y).toBeGreaterThan(-0.43)
        expect(at.y).toBeLessThan(1)
        expect(Math.abs(at.x)).toBeLessThan(1)
      }
  }
})
