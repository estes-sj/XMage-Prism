import { expect, test } from 'vitest'
import { BufferAttribute, BufferGeometry } from 'three'
import { sow } from './rich'

test('grass grows on ground that looks up, and nowhere else', () => {
  // three squares of 4 by 4: ground at x 0-4, the same at x 4-8 but face down, and one at x 8-12 that is 3 high
  const [lo, size]: [number, number, number][] = [[0, 0, 0], [12, 3, 4]]
  const square = (x: number, y: number) => [[x, y, 0], [x + 4, y, 0], [x + 4, y, 4], [x, y, 4]]
  const points = [...square(0, 0), ...square(4, 0), ...square(8, 3)].flatMap((p) => p.map((v, k) => (v / size[k]) * 65535))
  const mesh = new BufferGeometry()
  mesh.setAttribute('position', new BufferAttribute(new Uint16Array(points), 3, true))
  mesh.setAttribute('uv', new BufferAttribute(new Uint16Array(24), 2, true))
  mesh.setIndex([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 8, 10, 9, 8, 11, 10])
  const spots = sow(mesh, lo, size, (x) => (x > 1 ? 1 : 0), 40)
  expect(spots.length).toBeGreaterThan(0)
  for (let i = 0; i < spots.length; i += 6) {
    expect(spots[i]).toBeGreaterThan(1)
    expect(spots[i]).toBeLessThanOrEqual(4)
    expect(spots[i + 1]).toBeCloseTo(0)
  }
})
