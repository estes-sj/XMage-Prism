import { BoxGeometry, CylinderGeometry, Float32BufferAttribute, IcosahedronGeometry, Quaternion, Vector3, type BufferGeometry } from 'three'

/** One face of a die: the number it shows, which way it points, and which way its number reads upright. */
export interface Face {
  value: number
  normal: Vector3
  up: Vector3
}

/** A die's body. `rest` is how far its top face is from its centre when it lies still, `reach` its farthest corner. */
export interface Shape {
  geometry: BufferGeometry
  faces: Face[]
  rest: number
  reach: number
}

const Y = new Vector3(0, 1, 0)
const v = (x: number, y: number, z: number) => new Vector3(x, y, z)

/** The d20's number texture is a grid of cells, one triangle per face. */
export const D20_COLS = 5
export const D20_ROWS = 4

const SIX = 0.44
/** A d6 in BoxGeometry's face order (+x, -x, +y, -y, +z, -z); opposite faces add up to 7. */
function d6(): Shape {
  const values = [3, 4, 1, 6, 2, 5]
  const normals = [v(1, 0, 0), v(-1, 0, 0), v(0, 1, 0), v(0, -1, 0), v(0, 0, 1), v(0, 0, -1)]
  const ups = [v(0, 1, 0), v(0, 1, 0), v(0, 0, -1), v(0, 0, 1), v(0, 1, 0), v(0, 1, 0)]
  return { geometry: new BoxGeometry(SIX, SIX, SIX), faces: values.map((value, i) => ({ value, normal: normals[i], up: ups[i] })), rest: SIX / 2, reach: (SIX / 2) * Math.sqrt(3) }
}

/**
 * A d20 whose UVs put each triangle in its own cell of the number texture, the cell's top corner on the triangle's first
 * corner, so the number reads upright towards that corner. Opposite faces add up to 21, as on a real die.
 */
function d20(): Shape {
  const radius = 0.34
  const geometry = new IcosahedronGeometry(radius, 0)
  const pos = geometry.getAttribute('position')
  const uv: number[] = []
  const faces: Face[] = []
  for (let i = 0; i < pos.count / 3; i++) {
    const [a, b, c] = [0, 1, 2].map((k) => v(pos.getX(i * 3 + k), pos.getY(i * 3 + k), pos.getZ(i * 3 + k)))
    const centre = a.clone().add(b).add(c).divideScalar(3)
    faces.push({ value: 0, normal: centre.clone().normalize(), up: a.clone().sub(centre).normalize() })
    const u0 = (i % D20_COLS) / D20_COLS
    const top = 1 - Math.floor(i / D20_COLS) / D20_ROWS
    const bottom = top - 1 / D20_ROWS
    uv.push(u0 + 0.5 / D20_COLS, top, u0, bottom, u0 + 1 / D20_COLS, bottom)
  }
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  let next = 1
  for (const face of faces) {
    if (face.value) continue
    face.value = next
    faces.find((f) => f.normal.dot(face.normal) < -0.99)!.value = 21 - next++
  }
  return { geometry, faces, rest: radius * 0.7558, reach: radius } // 0.7558: an icosahedron's inradius over its circumradius
}

/** A coin in CylinderGeometry's groups (side, top, bottom): heads on top. Its cap UVs read upright along +x on top. */
function coin(): Shape {
  const r = 0.26
  const h = 0.06
  return { geometry: new CylinderGeometry(r, r, h, 40), faces: [{ value: 1, normal: v(0, 1, 0), up: v(1, 0, 0) }, { value: 2, normal: v(0, -1, 0), up: v(-1, 0, 0) }], rest: h / 2, reach: r }
}

const shapes = new Map<number, Shape>()
/** The shared body of a d6, a d20 or a coin; null for the dice the table draws as plain labels. */
export function shapeOf(sides: number): Shape | null {
  const make = sides === 6 ? d6 : sides === 20 ? d20 : sides === 2 ? coin : null
  if (!make) return null
  if (!shapes.has(sides)) shapes.set(sides, make())
  return shapes.get(sides)!
}

/** How the die lies when `face` is on top and its number reads upright along `read` (a direction on the table). */
export function landing(face: Face, read: Vector3): Quaternion {
  const q = new Quaternion().setFromUnitVectors(face.normal, Y)
  const up = face.up.clone().applyQuaternion(q)
  const yaw = Math.atan2(read.x, read.z) - Math.atan2(up.x, up.z)
  return new Quaternion().setFromAxisAngle(Y, yaw).multiply(q)
}
