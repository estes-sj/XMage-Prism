import { type Ray, Vector3, Vector4 } from 'three'
import type { Mark } from '../arena/live'
import { stirred } from '../arena/stir'
import type { Touch } from '../../../lib/sound/touch'
import type { SolidMark } from './solid'

/*
 * What a room does when somebody clicks a thing in it: a fire is blown aside and flares up, a candle nearly goes out, a pond
 * makes rings. A click finds the mark it hit; the shaders of the room read the last few from the uniforms `poke` and `poked`.
 */
type Reach = { /** how far around the place it is felt, in meters */ span: number; sound?: Touch; /** how the light around it changes, by the seconds since */ glow?: (age: number) => number; /** the whole room answers, as to a great hit: its creature wakes, its crowd cheers, lightning strikes */ wakes?: true }
const ease = (a: number, b: number, x: number) => ((u) => u * u * (3 - 2 * u))(Math.max(0, Math.min(1, (x - a) / (b - a))))
const blown = (dip: number, flare: number, back: number) => (t: number) => flare * ease(back, back + 0.35, t) * ease(back + 1.9, back + 0.5, t) - dip * ease(0, 0.12, t) * ease(back + 0.2, back - 0.1, t)

const REACH: Partial<Record<Mark['kind'], Reach>> = {
  fire: { span: 2.6, sound: 'whoosh', glow: blown(0.35, 1.1, 0.25) },
  flame: { span: 0.7, sound: 'puff', glow: blown(0.75, 0.35, 0.75) },
  water: { span: 3, sound: 'plop' },
  koi: { span: 3, sound: 'plop' },
  lava: { span: 2.4, sound: 'blub', glow: blown(0, 0.8, 0.1) },
  spout: { span: 2.4, sound: 'blub', glow: blown(0, 0.8, 0.4) },
  sway: { span: 1, sound: 'cloth' },
  curl: { span: 2.5, sound: 'creak' },
  turn: { span: 0.1, sound: 'hum' },
  crystal: { span: 0.1, sound: 'chime' },
  pulse: { span: 0.1, sound: 'chime' },
  gate: { span: 0.1, sound: 'hum' },
  arc: { span: 0.1, sound: 'zap' },
  steam: { span: 0.1, sound: 'hiss' },
  fan: { span: 0.1, sound: 'hum' },
  bubbles: { span: 0.1, sound: 'bubble' },
  jelly: { span: 0.1, sound: 'bubble' },
  bloom: { span: 0.1, sound: 'chime' },
  ghost: { span: 0.1, sound: 'moan' },
  rumble: { span: 0.1, sound: 'dig' },
  hand: { span: 0.1, sound: 'dig' },
  window: { span: 0.1, sound: 'tick' },
  snow: { span: 0.1, sound: 'tick' },
  storm: { span: 0.1, wakes: true },
  dragon: { span: 0.1, wakes: true },
  crowd: { span: 0.1, wakes: true },
  nap: { span: 0.1, sound: 'growl', wakes: true },
  smith: { span: 0.1, sound: 'clang' },
  swing: { span: 0.1, sound: 'clang', wakes: true },
  blow: { span: 0.1, sound: 'clang' },
  bard: { span: 0.1, sound: 'strum' },
}

/** what a loose thing sounds like when it is knocked: wood, unless the room is of something else */
const KNOCK: Record<string, Touch> = { foundry: 'clank', stardeck: 'clank', skyline: 'clank', hoard: 'coins', colosseum: 'clank' }

type P3 = [number, number, number]
export interface Thing {
  kind: Mark['kind'] | 'thing'
  /** the number its quad has in the shader */
  seed: number
  /** where it is, in the room's own axes */
  at: Vector3
  /** a ball to hit, or the corners of a sheet */
  ball?: number
  sheet?: Vector3[]
  /** what it turns around */
  around?: Vector3
}

const at3 = ([x, y, z]: P3) => new Vector3(x, z, -y)
const between = (a: Vector3, b: Vector3, k = 0.5) => a.clone().lerp(b, k)

/** The things of a room that answer. */
export function thingsOf(marks: SolidMark[]): Thing[] {
  // the sparks of the smith's blow fly off the metal, whichever of the two is clicked
  const metal = marks.findIndex((m) => m.kind === 'blow')
  return marks.flatMap((m, i): Thing[] => {
    if (!REACH[m.kind] || !m.at.length) return []
    const seed = ((m.kind === 'smith' && metal >= 0 ? metal : i) * 0.618) % 1
    const p = m.at.map(at3)
    const thing = (at: Vector3, more: Partial<Thing>): Thing => ({ kind: m.kind, seed, at, ...more })
    switch (m.kind) {
      case 'fire':
      case 'flame': {
        const tall = Math.abs(p[1].y - p[0].y) || Math.abs(p[2].y - p[0].y)
        const top = m.kind === 'fire' ? p[2] : p[1]
        return [thing(m.kind === 'fire' ? between(p[0], p[1]) : p[0], { ball: Math.max(0.2, (top.y - p[0].y || tall) * 0.6) })]
      }
      case 'curl':
        return p.slice(1).map((q) => thing(q, { ball: (m.thick ?? 0.5) * 1.3 }))
      case 'turn':
        // the great rings lie under the cards and carry other things: they keep their pace
        return m.thing ? [thing(p[2], { ball: Math.max(0.35, p[2].distanceTo(p[3])), around: p[0] })] : []
      case 'dragon':
        return [thing(between(p[0], p[1]), { ball: p[0].distanceTo(p[1]) * 0.6 })]
      case 'nap':
        return [thing(between(p[0], p[1]), { ball: p[0].distanceTo(p[2]) * 0.8 })]
      case 'smith':
        return [thing(p[0].clone().setY(p[0].y + 1.3), { ball: 1.1 })]
      case 'bard':
        return [thing(between(p[0], p[1], 0.3), { ball: p[0].distanceTo(p[1]) * 0.75 })]
      case 'swing':
        return [thing(p[0], { ball: 0.9 })]
      case 'arc':
        return [thing(between(p[0], p[1]), { ball: p[0].distanceTo(p[1]) * 0.4 })]
      case 'steam':
      case 'spout':
        return [thing(between(p[0], p[1]), { ball: 0.6 })]
      case 'ghost':
      case 'rumble':
      case 'hand':
      case 'jelly':
      case 'bubbles':
      case 'crystal': {
        const middle = between(p[0], p[2], m.kind === 'hand' || m.kind === 'rumble' ? 0.25 : 0.45)
        const small = Math.min(p[0].distanceTo(p[1]), p[1].distanceTo(p[2]))
        return [thing(middle, { ball: Math.max(0.3, Math.min(1, small * 0.5)) })]
      }
      default:
        return p.length < 4 ? [] : [thing(between(p[0], p[2]), { sheet: p.slice(0, 4) })]
    }
  })
}

/** A loose thing of the room: where it stands, half its width, and how tall it is. */
export interface Loose {
  far: number
  foot: Vector3
  half: number
  tall: number
}
export interface Walls {
  /** three numbers for each point, from `lo` over `size` */
  place: ArrayLike<number>
  index: ArrayLike<number>
  /** four for each point: the middle of its thing, and whether it is one (solid.tsx, piecesOf) */
  piece: ArrayLike<number>
  lo: P3
  size: P3
  /** the room ends here toward your seat, and goes on as its mirror image */
  cut: number
}

/** What the line of sight meets first of the room itself, and the thing it belongs to if that can be knocked: smaller than a wardrobe. */
export function wallAt(ray: Ray, { place, index, piece, lo, size, cut }: Walls, from = 0.5): { far: number; loose: Loose | null } | null {
  // the ray on the room's own grid, so that no point needs to be worked out
  const k = size.map((v) => v / 65535)
  const [ox, oy, oz] = [0, 1, 2].map((i) => (ray.origin.getComponent(i) - lo[i]) / k[i])
  const [dx, dy, dz] = [0, 1, 2].map((i) => ray.direction.getComponent(i) / k[i])
  let near = Infinity
  let corner = -1
  // a quarter of a million triangles in the largest room: plain numbers, as small arrays here cost a visible hitch
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 3
    const b = index[i + 1] * 3
    const c = index[i + 2] * 3
    const ax = place[a], ay = place[a + 1], az = place[a + 2]
    const ux = place[b] - ax, uy = place[b + 1] - ay, uz = place[b + 2] - az
    const vx = place[c] - ax, vy = place[c + 1] - ay, vz = place[c + 2] - az
    const px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx
    const det = ux * px + uy * py + uz * pz
    if (!det) continue
    const sx = ox - ax, sy = oy - ay, sz = oz - az
    const u = (sx * px + sy * py + sz * pz) / det
    if (u < 0 || u > 1) continue
    const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux
    const v = (dx * qx + dy * qy + dz * qz) / det
    if (v < 0 || u + v > 1) continue
    const t = (vx * qx + vy * qy + vz * qz) / det
    if (t > from && t < near && ray.origin.z + ray.direction.z * t < cut) {
      near = t
      corner = index[i]
    }
  }
  if (corner < 0) return null
  const at = corner * 4
  if (!piece[at + 3]) return { far: near, loose: null }
  const [min, max] = [[65535, 65535, 65535], [0, 0, 0]]
  for (let i = 0; i < piece.length / 4; i++) {
    if (piece[i * 4] !== piece[at] || piece[i * 4 + 1] !== piece[at + 1] || piece[i * 4 + 2] !== piece[at + 2]) continue
    for (let j = 0; j < 3; j++) {
      min[j] = Math.min(min[j], place[i * 3 + j])
      max[j] = Math.max(max[j], place[i * 3 + j])
    }
  }
  const [wide, tall, deep] = [0, 1, 2].map((j) => (max[j] - min[j]) * k[j])
  const half = Math.max(wide, deep) / 2
  const foot = new Vector3(lo[0] + ((min[0] + max[0]) / 2) * k[0], lo[1] + min[1] * k[1], lo[2] + ((min[2] + max[2]) / 2) * k[2])
  return { far: near, loose: half > 1.3 || tall > 2.2 || Math.max(half, tall) < 0.03 ? null : { far: near, foot, half, tall } }
}

const [spot, best] = [new Vector3(), new Vector3()]
/** What a line of sight, in the room's axes, meets first, and where. */
export function hitBy(ray: Ray, things: Thing[]): { thing: Thing; at: Vector3 } | null {
  let near = Infinity
  let found: Thing | null = null
  for (const t of things) {
    let hit: Vector3 | null = null
    if (t.sheet) {
      const [a, b, c, d] = t.sheet
      hit = ray.intersectTriangle(a, b, c, false, spot) ?? ray.intersectTriangle(a, c, d, false, spot)
    } else {
      ray.closestPointToPoint(t.at, spot)
      if (spot.distanceTo(t.at) <= t.ball! && spot.distanceTo(ray.origin) > 0.5) hit = spot
    }
    // a candle before a window is meant, not the window
    const far = hit ? hit.distanceTo(ray.origin) - (t.sheet ? 0 : 0.5) : Infinity
    if (!hit || far >= near) continue
    near = far
    found = t
    best.copy(hit)
  }
  return found && { thing: found, at: best.clone() }
}

/** how many go on at once */
export const POKES = 4
/** seconds after which a thing is at rest again */
const OVER = 8
/** kinds whose rings run from where it was clicked, not from their middle */
const FLAT = new Set<Mark['kind']>(['water', 'koi', 'lava', 'sway'])

interface Poke {
  thing: Thing
  at: Vector3
  from: number
  way: number
  loose?: Loose
}

/** The clicks of one room, and what its shaders need to know of them. */
export function makePokes(marks: SolidMark[], walls?: Walls, arena = '') {
  const things = thingsOf(marks)
  const going: Poke[] = []
  // people sit all around, behind everything else: whoever looks up at them means them
  const crowd: Thing | null = marks.some((m) => m.kind === 'crowd') ? { kind: 'crowd', seed: -1, at: new Vector3() } : null
  const stands = (ray: Ray) => (crowd && ray.at(14, new Vector3()).y > 1 ? { thing: crowd, at: crowd.at } : null)
  const uniforms = {
    /** where, and how many seconds ago */
    poke: { value: Array.from({ length: POKES }, () => new Vector4(0, -99, 0, 99)) },
    /** the thing's number, how far it is felt, which way it is blown, and how much brighter its light is */
    poked: { value: Array.from({ length: POKES }, () => new Vector4(-1, 0, 1, 0)) },
    /** 1: water around it feels it too, 2: flames do, 4: a loose thing rocks (its foot, half its width, its height, which way) */
    felt: { value: new Array<number>(POKES).fill(0) },
  }
  /** how hard metal was just struck, 0 to 1 */
  const blow = (now: number) => going.reduce((k, p) => (p.thing.kind === 'smith' || p.thing.kind === 'blow' ? Math.max(k, Math.exp((p.from - now) / 350)) : k), 0)
  return {
    things,
    blow,
    /** how hard the bard strums, 0 to 1, and for how long already */
    strum: (now = performance.now()): [number, number] => {
      const p = going.find((g) => g.thing.kind === 'bard')
      const age = p ? (now - p.from) / 1000 : 99
      return [ease(0, 0.15, age) * ease(2.4, 1.6, age), age]
    },
    last: () => going[0]?.thing.kind ?? null,
    uniforms,
    /** Something in the room is clicked; says what, for its sound. */
    touch(ray: Ray, from = 0.5, now = performance.now()): { kind: Thing['kind']; sound?: Touch } | null {
      const wall = walls && wallAt(ray, walls, from)
      const met = hitBy(ray, things)
      const way = ray.direction.x < 0 ? -1 : 1
      const hit = met && met.at.distanceTo(ray.origin) < (wall?.far ?? Infinity) + 1.2 ? met : wall?.loose ? null : stands(ray)
      if (!hit) {
        if (!wall?.loose) return null
        const { loose } = wall
        going.unshift({ thing: { kind: 'thing', seed: -1, at: loose.foot }, at: loose.foot, from: now, way, loose })
        going.length = Math.min(going.length, POKES)
        return { kind: 'thing', sound: KNOCK[arena] ?? 'knock' }
      }
      const { thing } = hit
      const reach = REACH[thing.kind as Mark['kind']]!
      let at = FLAT.has(thing.kind as Mark['kind']) ? hit.at : (thing.around ?? thing.at)
      // a pool sends up the plume that stands nearest
      if (thing.kind === 'lava') at = [...things.filter((t) => t.kind === 'spout')].sort((a, b) => a.at.distanceTo(hit.at) - b.at.distanceTo(hit.at)).find((t) => t.at.distanceTo(hit.at) < 2.4)?.at ?? at
      const again = going.findIndex((p) => p.thing === thing)
      if (again >= 0) going.splice(again, 1)
      going.unshift({ thing, at, from: now, way })
      going.length = Math.min(going.length, POKES)
      if (reach.wakes) stirred('slam', now)
      return { kind: thing.kind, sound: reach.sound }
    },
    /** Before each picture. */
    tell(now = performance.now()) {
      for (let i = 0; i < POKES; i++) {
        const p = going[i]
        const age = p ? (now - p.from) / 1000 : 99
        const { value: where } = uniforms.poke
        if (!p || age > OVER) {
          where[i].w = 99
          uniforms.poked.value[i].set(-1, 0, 1, 0)
          uniforms.felt.value[i] = 0
          continue
        }
        where[i].set(p.at.x, p.at.y, p.at.z, age)
        if (p.loose) {
          uniforms.poked.value[i].set(p.loose.half, p.loose.tall, p.way, 0)
          uniforms.felt.value[i] = 4
          continue
        }
        const { span, glow } = REACH[p.thing.kind as Mark['kind']]!
        uniforms.poked.value[i].set(p.thing.seed, span, p.way, glow?.(age) ?? 0)
        uniforms.felt.value[i] = /water|koi/.test(p.thing.kind) ? 1 : /flame|fire/.test(p.thing.kind) ? 2 : 0
      }
    },
  }
}
export type Pokes = ReturnType<typeof makePokes>
