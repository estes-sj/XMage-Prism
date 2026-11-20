import { expect, it } from 'vitest'
import { viewAngle } from './camera'
import { seatPose } from './seats'

it("looks at an opponent from behind their seat, and from yours otherwise", () => {
  expect(viewAngle({ kind: 'seat' }, 4)).toBe(0)
  expect(viewAngle({ kind: 'board' }, 4)).toBe(0)
  expect(viewAngle({ kind: 'opponent', index: 0 }, 2)).toBeCloseTo(Math.PI)
  for (let i = 0; i < 3; i++) expect(viewAngle({ kind: 'opponent', index: i }, 4)).toBe(seatPose(i + 1, 4).angle)
  // the button cycles past the last opponent back to the first
  expect(viewAngle({ kind: 'opponent', index: 3 }, 4)).toBe(seatPose(1, 4).angle)
})
