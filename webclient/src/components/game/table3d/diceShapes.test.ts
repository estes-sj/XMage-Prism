import { Vector3 } from 'three'
import { expect, it } from 'vitest'
import { landing, shapeOf } from './diceShapes'

it('lands every face of a d6, a d20 and a coin on top, its number reading the asked way', () => {
  const read = new Vector3(-Math.sin(1), 0, -Math.cos(1))
  for (const [sides, rest] of [[6, 0.22], [20, 0.257], [2, 0.03]]) {
    const shape = shapeOf(sides)!
    expect(shape.faces.map((f) => f.value).sort((a, b) => a - b)).toEqual(Array.from({ length: sides }, (_, i) => i + 1))
    expect(shape.rest).toBeCloseTo(rest, 2)
    for (const face of shape.faces) {
      const q = landing(face, read)
      expect(face.normal.clone().applyQuaternion(q).y).toBeCloseTo(1, 5)
      const up = face.up.clone().applyQuaternion(q)
      expect(up.x).toBeCloseTo(read.x, 5)
      expect(up.z).toBeCloseTo(read.z, 5)
    }
  }
})

it('puts opposite numbers of a d20 on opposite faces, adding up to 21', () => {
  const faces = shapeOf(20)!.faces
  for (const f of faces) expect(faces.find((g) => g.normal.dot(f.normal) < -0.99)!.value + f.value).toBe(21)
})
