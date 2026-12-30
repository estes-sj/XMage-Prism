import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, GLSL3, type Group, Line3, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, OneFactor, OneMinusSrcAlphaFactor, ZeroFactor, RawShaderMaterial, type Texture, TextureLoader, Vector2, Vector3 } from 'three'
import { useSettings } from '../../../lib/useSettings'
import { roofless } from './sky'
import { Plumes } from './plumes'
import { RoomPets } from './pet'
import { Flyers } from './flyers'
import { Crowd } from './crowd'
import { Ships } from './ships'
import { arenaUrl } from '../../../lib/looks'
import { useOpening, whenSmooth } from '../opening'
import { playingNow } from '../../../lib/sound/bard'
import { useStore } from '../../../state/store'
import { useLive } from '../arena/LiveArena'
import type { Mark } from '../arena/live'
import { KINDS, LIB, markShader, POKES, STAG_WAY } from '../arena/looks'
import { armNow, poseAt } from '../arena/smith'
import { stirNow } from '../arena/stir'
import { CUT, useRichRoom } from './rich'
import { makePokes } from './poke'
import { playRoom } from '../../../lib/sound/answers'
import { touch } from '../../../lib/sound/touch'
import { panAt } from '../../../lib/sounds'

type P3 = [number, number, number]
export type SolidMark = Omit<Mark, 'at'> & { at: P3[] }
type Head = { /** the wood or stone of the floor, laid over its baked light: how often it repeats in a meter, and how blurred the bake shows it (a mipmap level); its picture is <room>-3d.webp */ grain?: [number, number]; verts: number; tris: number; lo: P3; size: P3; /** where the room ends toward your seat */ front: number; marks: SolidMark[]; /** [x, y, z, r, g, b, whether it flickers], in Blender's axes; only with the surfaces of rich.tsx */ lamps?: number[][] }
export type SolidData = { head: Head; mesh: BufferGeometry; steady: Texture; moving: Texture }

/** Reads a room file: a line of JSON, then places, places on the picture and corners. Null when it is something else. */
export function readRoom(data: ArrayBuffer): { head: Head; place: Uint16Array; uv: Uint16Array; index: Uint32Array } | null {
  const bytes = new Uint8Array(data)
  const end = bytes.indexOf(10)
  if (bytes[0] !== 123 || end < 0) return null
  const head = JSON.parse(new TextDecoder().decode(bytes.subarray(0, end))) as Head
  let at = end + 1
  const place = new Uint16Array(data, at, head.verts * 3)
  at += Math.ceil(place.byteLength / 4) * 4
  const uv = new Uint16Array(data, at, head.verts * 2)
  return { head, place, uv, index: new Uint32Array(data, at + uv.byteLength, head.tris * 3) }
}

/** The spots of the floor, in fifths, where something stands: [how far from the middle line, how far to the front]. */
export function standing(place: ArrayLike<number>, { lo, size }: Pick<Head, 'lo' | 'size'>): [number, number][] {
  const spots = new Set<number>()
  for (let i = 0; i < place.length; i += 3) {
    const y = lo[1] + (place[i + 1] / 65535) * size[1]
    // lower than this is the floor and what lies on it, higher hangs from the ceiling
    if (y < 0.25 || y > 2.5) continue
    const x = Math.abs(lo[0] + (place[i] / 65535) * size[0])
    const z = lo[2] + (place[i + 2] / 65535) * size[2]
    if (x < 10 && Math.abs(z) < 8) spots.add(Math.floor(x * 5) * 100 + Math.floor((z + 8) * 5))
  }
  return [...spots].map((n) => [Math.floor(n / 100) / 5, (n % 100) / 5 - 8])
}

/**
 * For each point the middle of the thing it belongs to, and whether that thing goes as a whole when it stands between the
 * camera and the table: whatever hangs together, is more than a line in the floor and no larger than a tree.
 */
export function piecesOf(place: ArrayLike<number>, index: ArrayLike<number>, { lo, size }: Pick<Head, 'lo' | 'size'>): Uint16Array {
  const n = place.length / 3
  const root = joined(place, index)
  const box = new Map<number, number[]>()
  for (let i = 0; i < n; i++) {
    const r = root(i)
    const b = box.get(r) ?? [65535, 65535, 65535, 0, 0, 0]
    if (!box.has(r)) box.set(r, b)
    for (let k = 0; k < 3; k++) {
      b[k] = Math.min(b[k], place[i * 3 + k])
      b[k + 3] = Math.max(b[k + 3], place[i * 3 + k])
    }
  }
  const out = new Uint16Array(n * 4)
  for (let i = 0; i < n; i++) {
    const b = box.get(root(i))!
    const small = [0, 1, 2].every((k) => ((b[k + 3] - b[k]) / 65535) * size[k] < 8)
    const rises = lo[1] + (b[4] / 65535) * size[1] > 0.12
    out.set([(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2, small && rises ? 65535 : 0], i * 4)
  }
  return out
}

/**
 * How far each point goes along with an arm of the bard: up to 1 with the one that plucks, down to -1 with the one on the
 * neck. Whole things only, so that his lute stays as it is. Null in a room without him, or with one from before his elbows.
 */
export function limbsOf(marks: SolidMark[], place: ArrayLike<number>, index: ArrayLike<number>, { lo, size }: Pick<Head, 'lo' | 'size'>): Float32Array | null {
  const him = marks.find((m) => m.kind === 'bard')
  if (!him || him.at.length < 8) return null
  const [seat, head, pluck, fret, rose, before, ...elbows] = him.at.map(([x, y, z]) => new Vector3(x, z, -y))
  // his own measure: from the seat to the head it is 0.9
  const one = (head.y - seat.y) / 0.9
  const face = before.clone().sub(rose).normalize()
  const root = joined(place, index)
  const n = place.length / 3
  const out = new Float32Array(n)
  const p = new Vector3()
  const at = (i: number) => p.set(...([0, 1, 2].map((k) => lo[k] + (place[i * 3 + k] / 65535) * size[k]) as P3))
  const near = new Vector3()
  ;[pluck, fret].forEach((hand, j) => {
    const elbow = elbows[j]
    const shoulder = new Vector3(seat.x, seat.y + 0.555 * one, seat.z).lerp(elbow.clone().setY(seat.y + 0.555 * one), 0.52)
    const bones = [new Line3(shoulder, elbow), new Line3(elbow, hand)]
    // [nothing of it lies far from the arm, how far it comes before the strings, how far behind them, its farthest point from the hand]
    const things = new Map<number, [boolean, number, number, number]>()
    for (let i = 0; i < n; i++) {
      if (at(i).distanceTo(seat) > one * 1.2) continue
      const r = root(i)
      const t = things.get(r) ?? [true, -9, 9, 0]
      const f = near.copy(p).sub(rose).dot(face) / one
      things.set(r, [t[0] && bones.some((b) => b.closestPointToPoint(p, true, near).distanceTo(p) < 0.17 * one), Math.max(t[1], f), Math.min(t[2], f), Math.max(t[3], p.distanceTo(hand) / one)])
    }
    const way = hand.clone().sub(elbow)
    for (let i = 0; i < n; i++) {
      const t = things.get(root(i))
      // the frets, the rose and the bridge lie by his hands too, but flat on the lute
      if (!t?.[0] || (t[3] < 0.19 && t[1] < 0.012 && t[2] > -0.045)) continue
      const along = at(i).sub(elbow).dot(way) / way.lengthSq()
      out[i] = Math.max(0, Math.min(1, along * (j ? 1.3 : 2.5))) * (j ? -1 : 1)
    }
  })
  return out
}

/** What belongs to the smith: 1 for his right arm and the hammer, -1 for the rest of him and his tongs. Whole things only. Null in a room without him. */
export function smithOf(marks: SolidMark[], place: ArrayLike<number>, index: ArrayLike<number>, { lo, size }: Pick<Head, 'lo' | 'size'>): Float32Array | null {
  const him = marks.find((m) => m.kind === 'smith')
  if (!him?.rig) return null
  const [o, x, z] = him.at.map((p) => new Vector3(p[0], p[2], -p[1]))
  const one = x.distanceTo(o)
  const axes = [x.clone().sub(o), z.clone().sub(o).cross(x.clone().sub(o)).divideScalar(one), z.clone().sub(o)]
  const [sx, sy, sz, inward] = him.rig
  const root = joined(place, index)
  const things = new Map<number, [boolean, boolean]>()
  const n = place.length / 3
  const p = new Vector3()
  for (let i = 0; i < n; i++) {
    p.set(...([0, 1, 2].map((k) => lo[k] + (place[i * 3 + k] / 65535) * size[k]) as P3)).sub(o)
    const [a, b, c] = axes.map((v) => p.dot(v) / one ** 2)
    const ahead = (a - sx) * Math.sin(inward) - (b - sy) * Math.cos(inward)
    const out = -(a - sx) * Math.cos(inward) - (b - sy) * Math.sin(inward)
    const t = things.get(root(i)) ?? [true, true]
    things.set(root(i), [t[0] && out > -0.3 && out < 0.5 && ahead > -0.5 && ahead < 1.2 && c - sz > -0.5 && c - sz < 1.4, t[1] && Math.abs(a) < 1.35 && b > -1.75 && b < 0.62 && c > -0.05 && c < 3.2])
  }
  return Float32Array.from({ length: n }, (_, i) => {
    const [arm, body] = things.get(root(i))!
    return arm ? 1 : body ? -1 : 0
  })
}

/** finds one point for all that hang together */
function joined(place: ArrayLike<number>, index: ArrayLike<number>) {
  const n = place.length / 3
  const up = new Uint32Array(n)
  const root = (i: number) => {
    while (up[i] !== i) i = up[i] = up[up[i]]
    return i
  }
  // points at the same place are one point, whatever part of the picture they carry
  const seen = new Map<number, number>()
  for (let i = 0; i < n; i++) {
    const key = place[i * 3] + place[i * 3 + 1] * 65536 + place[i * 3 + 2] * 4294967296
    const first = seen.get(key)
    if (first === undefined) seen.set(key, i)
    up[i] = first ?? i
  }
  for (let i = 0; i < index.length; i += 3) {
    const a = root(index[i])
    up[root(index[i + 1])] = a
    up[root(index[i + 2])] = a
  }
  return root
}

/** The smallest room, and the line its back seats end at, in which nothing stands on a table of this size. */
export function fitRoom(spots: [number, number][], wide: number, deep: number, clear: { w: number; h: number; back: number }): { k: number; back: number } {
  const least = Math.max(wide / clear.w, deep / clear.h)
  for (let more = 1; more < 1.8; more += 0.04) {
    const k = least * more
    const [half, long] = [wide / 2 / k, deep / k]
    for (let back = clear.back; back <= clear.back + 2.4 && back + long <= clear.back + clear.h + 0.01; back += 0.2) {
      if (!spots.some(([x, z]) => x < half && z + 0.2 > back && z < back + long)) return { k, back }
    }
  }
  return { k: least, back: clear.back }
}

// the last room asked for: the loading screen asks before the table is there
let kept: { arena: string; room: Promise<SolidData | null>; here?: SolidData | null } | null = null

/** Loads the room of an arena, once; null where only its picture exists. */
export function loadRoom(arena: string): Promise<SolidData | null> {
  if (kept?.arena === arena) return kept.room
  const room = fetchRoom(arena).catch(() => {
    // asked again next time
    if (kept?.room === room) kept = null
    return null
  })
  const mine: typeof kept = { arena, room }
  kept = mine
  void room.then((r) => (mine.here = r))
  return room
}

async function fetchRoom(arena: string): Promise<SolidData | null> {
  const file = arenaUrl(arena).replace('.webp', '')
  const picture = async (f: string) => {
    const t = await new TextureLoader().loadAsync(f)
    t.colorSpace = NoColorSpace
    t.minFilter = LinearMipmapLinearFilter
    t.magFilter = LinearFilter
    t.anisotropy = 8
    return t
  }
  const pictures = Promise.all([picture(`${file}-3a.webp`), picture(`${file}-3b.webp`)])
  pictures.catch(() => {})
  const read = readRoom(await (await fetch(`${file}.room`)).arrayBuffer())
  if (!read) return null
  const [steady, moving] = await pictures
  const mesh = new BufferGeometry()
  mesh.setAttribute('position', new BufferAttribute(read.place, 3, true))
  mesh.setAttribute('uv', new BufferAttribute(read.uv, 2, true))
  mesh.setAttribute('piece', new BufferAttribute(piecesOf(read.place, read.index, read.head), 4, true))
  swayOf(read.head.marks, read.place, read.index, read.head.lo, read.head.size)?.forEach((a, i) => mesh.setAttribute(['swayA', 'swayB'][i], new BufferAttribute(a, 4)))
  turnsOf(read.head.marks, read.place, read.index, read.head)?.forEach((a, i) => mesh.setAttribute(['turnA', 'turnB'][i], new BufferAttribute(a, 4)))
  const limbs = limbsOf(read.head.marks, read.place, read.index, read.head) ?? smithOf(read.head.marks, read.place, read.index, read.head)
  if (limbs) mesh.setAttribute('limb', new BufferAttribute(limbs, 1))
  mesh.setIndex(new BufferAttribute(read.index, 1))
  return { head: read.head, mesh, steady, moving }
}

/** The room of an arena once it is loaded; null where only its picture exists. */
export function useSolid(arena: string): SolidData | null {
  const [got, setGot] = useState<{ arena: string; room: SolidData } | null>(() => (kept?.arena === arena && kept.here ? { arena, room: kept.here } : null))
  useEffect(() => {
    let gone = false
    let room: SolidData | null = null
    void loadRoom(arena).then((r) => {
      if (gone || !r) return
      room = r
      setGot((g) => (g?.room === r ? g : { arena, room: r }))
    })
    return () => {
      gone = true
      // off the graphics card; the room itself is kept, and goes there again when it is shown again
      room?.mesh.dispose()
      room?.steady.dispose()
      room?.moving.dispose()
    }
  }, [arena])
  return got?.arena === arena ? got.room : null
}

/** what stands up and turns to the camera; everything else lies or hangs where the room has it */
const STANDS = new Set<Mark['kind']>(['flame', 'fire', 'bubbles', 'jelly', 'ghost', 'arc', 'smoke', 'hand', 'steam', 'stag', 'rumble'])
/** from this height a flame burns in a bowl, not on a candle */
const BOWL = 0.5

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mid = (a: P3, b: P3): P3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
const len = (a: P3) => Math.hypot(...a)

/** How each point of a room sways, worked out once: which way and how far, its place in the wave and its pace. What hangs or stands moves more, the farther from where it is held. */
export function swayOf(marks: SolidMark[], place: ArrayLike<number>, index: ArrayLike<number>, lo: P3, size: P3): [Float32Array, Float32Array] | null {
  const all = marks.filter((m) => m.kind === 'sway').map((m) => {
    const [a, b, c, d] = m.at.map(([x, y, z]) => [x, z, -y] as P3)
    const foot = mid(a, b)
    const up = sub(mid(c, d), foot)
    const side = sub(b, a)
    const tall = len(up)
    const wide = len(side) / 2
    const [S, U] = [side.map((v) => v / wide / 2) as P3, up.map((v) => v / tall) as P3]
    const N: P3 = [S[1] * U[2] - S[2] * U[1], S[2] * U[0] - S[0] * U[2], S[0] * U[1] - S[1] * U[0]]
    // into the room, where a gust may lift it: behind it is a wall
    if (N[0] * foot[0] + N[2] * foot[2] > 0) N.forEach((v, k) => (N[k] = -v))
    return { foot, tall, wide, S, U, N, pace: m.speed ?? 1 }
  })
  // a tentacle: a slow wave runs along it, wider toward its tip
  const curls = marks.filter((m) => m.kind === 'curl').map((m) => {
    const at = m.at.map(([x, y, z]) => new Vector3(x, z, -y))
    return { bones: at.slice(1).map((p, i) => new Line3(at[i], p)), thick: m.thick ?? 0.5, pace: m.speed ?? 0.6 }
  })
  if (!all.length && !curls.length) return null
  const [here, near] = [new Vector3(), new Vector3()]
  const n = place.length / 3
  const [A, B] = [new Float32Array(n * 4), new Float32Array(n * 4)]
  const dot = (p: P3, q: P3) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2]
  const ease = (from: number, to: number, x: number) => ((u) => u * u * (3 - 2 * u))(Math.max(0, Math.min(1, (x - from) / (to - from))))
  const spot = (i: number) => [0, 1, 2].map((k) => lo[k] + (place[i * 3 + k] / 65535) * size[k]) as P3
  /** how far along a tentacle a point is, or -1 off it */
  const alongOf = ({ bones, thick }: (typeof curls)[number]) => {
    let [best, along] = [thick * 1.25, -1]
    bones.forEach((b, j) => {
      const f = b.closestPointToPointParameter(here, true)
      const d = b.at(f, near).distanceTo(here)
      if (d < best) [best, along] = [d, (j + f) / bones.length]
    })
    return along
  }
  // whole things only: a plank it lies on reaches farther than it, and stays where it is
  const hangs = all.some((s) => s.U[1] < -0.5)
  const root = curls.length || hangs ? joined(place, index) : null
  const stays = curls.map((c) => {
    const off = new Set<number>()
    for (let i = 0; root && i < n; i++) {
      here.set(...spot(i))
      if (alongOf(c) < 0) off.add(root(i))
    }
    return off
  })
  // the wall behind a hanging cloth reaches past it, a jar before it is thicker: both stay too
  const walls = all.map((s) => {
    const off = new Set<number>()
    const deep = new Map<number, [number, number]>()
    for (let i = 0; root && s.U[1] < -0.5 && i < n; i++) {
      const d = sub(spot(i), s.foot)
      const [out, r] = [dot(d, s.N), root(i)]
      const [from, to] = deep.get(r) ?? [out, out]
      deep.set(r, [Math.min(from, out), Math.max(to, out)])
      if (Math.max(Math.abs(dot(d, s.S)), Math.abs(out)) > s.wide + 0.9 || dot(d, s.U) > s.tall + 0.9) off.add(r)
    }
    for (const [r, [from, to]] of deep) if (to - from > 0.35) off.add(r)
    return off
  })
  for (let i = 0; i < n; i++) {
    const p = spot(i)
    here.set(...p)
    let taken = false
    for (const [k, c] of curls.entries()) {
      if (stays[k].has(root!(i))) continue
      const along = alongOf(c)
      const { pace } = c
      // where it comes over the rail it holds on; ship's parts near its root stay put with it
      const w = ease(0.22, 1, along)
      if (along < 0 || !w) continue
      A.set([0.34 * w, 0.05 * w, 0.2 * w, -along * 5], i * 4)
      B.set([-0.1 * w, 0.2 * w, 0.12 * w, pace], i * 4)
      taken = true
    }
    if (!taken) all.forEach((s, j) => {
      const d = sub(p, s.foot)
      const h = dot(d, s.U) / s.tall
      if (h < 0.02 || h > 1.25 || (walls[j].size && walls[j].has(root!(i)))) return
      const w = ease(1.15, 0.85, Math.abs(dot(d, s.S)) / s.wide) * ease(0.75, 0.5, Math.abs(dot(d, s.N)) / s.wide) * h * h * Math.min(s.wide, 1.3)
      if (!w || w <= Math.hypot(A[i * 4], A[i * 4 + 1], A[i * 4 + 2]) / 0.13) return
      A.set([...s.S.map((v) => v * w * 0.13), h * 2.2 + j * 1.9], i * 4)
      // what grows bends along its own plane: a rune on the stone behind it must not sink in
      B.set([...s.N.map((v) => v * w * (s.U[1] < -0.5 ? 0.09 : 0.02)), s.pace], i * 4)
    })
  }
  return [A, B]
}

/**
 * What turns in a room: for each point the middle and the speed, then the axis and how it goes (0: around and around, 1: a page
 * that is leafed over). Whole things only: a ring or a stone by how far out all of it lies, a page by its outer corner.
 */
export function turnsOf(marks: SolidMark[], place: ArrayLike<number>, index: ArrayLike<number>, { lo, size }: Pick<Head, 'lo' | 'size'>): [Float32Array, Float32Array] | null {
  const all = marks.filter((m) => m.kind === 'turn').map((m) => {
    const [mid, tip, a, b] = m.at.map(([x, y, z]) => new Vector3(x, z, -y))
    return { ...m, mid, axis: tip.sub(mid).normalize(), a, b }
  })
  if (!all.length) return null
  const root = joined(place, index)
  const n = place.length / 3
  const [A, B] = [new Float32Array(n * 4), new Float32Array(n * 4)]
  const p = new Vector3()
  const at = (i: number) => p.set(...([0, 1, 2].map((k) => lo[k] + (place[i * 3 + k] / 65535) * size[k]) as P3))
  const things = new Map<number, number[]>()
  for (let i = 0; i < n; i++) things.set(root(i), [...(things.get(root(i)) ?? []), i])
  for (const m of all) {
    const [from, to] = m.page || m.thing ? [0, m.a.distanceTo(m.b) * (m.page ? 1.35 : 1)] : [m.a.distanceTo(m.mid), m.b.distanceTo(m.mid)]
    const around = m.page || m.thing ? m.a : m.mid
    for (const points of things.values()) {
      if (!points.every((i) => ((d) => d >= from && d <= to)(at(i).distanceTo(around)))) continue
      // a page by its outer corner, which is up in the air: the writing, the covers and the other pages lie flat
      if (m.page && !points.some((i) => at(i).distanceTo(m.b) < 0.05)) continue
      for (const i of points) {
        A.set([m.mid.x, m.mid.y, m.mid.z, m.speed ?? 0.3], i * 4)
        B.set([m.axis.x, m.axis.y, m.axis.z, m.page ? 1 : 0], i * 4)
      }
    }
  }
  return [A, B]
}

/** One quad for each mark: its foot, how far each corner is from it, and what the shader draws there. */
export function markQuads(marks: SolidMark[], which: (kind: string) => boolean = () => true) {
  const base: number[] = []
  const off: number[] = []
  const w: number[] = []
  const s: number[] = []
  const col: number[] = []
  const middle: number[] = []
  const add = (m: SolidMark, i: number, kind: Mark['kind'], wide: number, corners: [P3, number, number][]) => {
    if (corners.every(([p]) => p[2] > CUT)) return
    const uv = [[0, 0], [1, 0], [1, 1], [0, 1]]
    const center = mid(corners[0][0], corners[2][0])
    for (const j of [0, 1, 2, 0, 2, 3]) {
      base.push(corners[j][0][0], corners[j][0][1], Math.min(CUT, corners[j][0][2]))
      off.push(corners[j][1], corners[j][2])
      middle.push(...center)
      w.push(uv[j][0], uv[j][1], 1)
      s.push(KINDS.indexOf(kind), (i * 0.618) % 1, wide, m.speed ?? 1)
      col.push(...(m.color ?? [1, 1, 1]))
    }
  }
  marks.forEach((m, i) => {
    if (m.kind === 'sway' || m.kind === 'crowd' || m.kind === 'bard' || m.kind === 'dragon' || m.kind === 'swing' || m.kind === 'smith' || m.kind === 'nap' || m.kind === 'turn' || m.kind === 'curl' || m.kind === 'bats' || m.kind === 'books' || m.kind === 'spout' || !m.at.length || !which(m.kind)) return
    // the room's own axes are Blender's: z is up there
    const at = m.at.map(([x, y, z]) => [x, z, -y] as P3)
    const [a, b, c, d] = at
    if (!STANDS.has(m.kind)) return add(m, i, m.kind, len(sub(b, a)) / Math.max(0.01, len(sub(d, a))), [[d, 0, 0], [c, 0, 0], [b, 0, 0], [a, 0, 0]])
    const stand = (foot: P3, width: number, below: number, above: number, kind = m.kind) =>
      add(m, i, kind, width / (above + below), [[foot, -width / 2, above], [foot, width / 2, above], [foot, width / 2, -below], [foot, -width / 2, -below]])
    if (m.kind === 'arc') return stand(mid(a, b), Math.max(0.5, len(sub(a, b))), len(sub(a, b)) * 0.4, len(sub(a, b)) * 0.4)
    const tall = b[1] - a[1]
    if (m.kind === 'flame' && tall < BOWL) return stand(a, tall * 2.6 * 1.3, tall * 0.7, tall * 1.9)
    const [foot, width, height] = m.kind === 'flame' ? [a, tall * 0.95, tall] : [mid(a, b), len(sub(b, a)), c[1] - a[1]]
    if (m.kind === 'flame' || m.kind === 'fire') return stand(foot, width * 1.5, height * 0.12, height * 1.33, 'fire')
    if (m.kind === 'stag') return stand(foot, height * 1.3, height * 0.65, height * 0.65)
    stand(foot, width, 0, height)
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(base), 3))
  g.setAttribute('middle', new BufferAttribute(new Float32Array(middle), 3))
  g.setAttribute('off', new BufferAttribute(new Float32Array(off), 2))
  g.setAttribute('q', new BufferAttribute(new Float32Array(w), 3))
  g.setAttribute('a', new BufferAttribute(new Float32Array(s), 4))
  g.setAttribute('c', new BufferAttribute(new Float32Array(col), 3))
  return g
}

// what is much nearer to the camera than the table would only hide it, so it is left out; its edge thins out over the samples of a pixel
// (the floor never does)
// a small thing goes as a whole, or a jar would stand there cut open; of a wall or a pillar only the near part goes
/** the last clicks on things of the room (poke.ts) */
const POKE = `uniform vec4 poke[${POKES}], poked[${POKES}]; uniform float felt[${POKES}];`
const CLEAR_VIEW = 'vec3 lie = cross(dFdx(at), dFdy(at)); float there = whole > -.5 || at.y > .6 || lie.y * lie.y < .1 * dot(lie, lie) ? clamp(((whole > -.5 ? whole : far) / max(reach, .001) - .5) / .05 + (fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.0671, .00584)))) - .5) * .25, 0., 1.) : 1.; if (there < .06) discard;'
export const ROOM_V = `precision highp float; uniform mat4 modelViewMatrix, projectionMatrix; uniform vec3 lo, size, song, bard[8], arm[3], omen; uniform float t, beast; ${POKE} uniform vec2 smith; uniform float held, tail, pose[6], rig[8]; uniform vec3 table; in vec4 piece, swayA, swayB, turnA, turnB; in float limb; in vec3 position; in vec2 uv; out vec2 u; out vec3 at, was; out float far; flat out float whole;
#ifdef RICH
uniform mat4 modelMatrix; uniform vec3 cameraPosition; out vec3 eye;
#endif
float h3(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns3(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h3(i), h3(i + vec2(1, 0)), f.x), mix(h3(i + vec2(0, 1)), h3(i + 1.), f.x), f.y); }
// the bard leans and nods to his tune: seat, head, the hand that plucks, the one on the neck, the rose, a point before it, both elbows
// an arm turns at its elbow and slides as one, only the fingers move by themselves; song.z may only be used in waves of two
// eighths, because a bar of four or eight makes it skip by two
void play() { vec3 d = at - bard[0]; float tall = bard[1].y - bard[0].y; if (song.x < .001 || length(d.xz) > tall * .78 || d.y < 0. || d.y > tall * 2.) return;
  vec3 neck = normalize(bard[3] - bard[2]), face = normalize(bard[5] - bard[4]), side = normalize(cross(vec3(0, 1, 0), face)), over = normalize(cross(neck, face)); float one = tall / .9, h = d.y / tall, b = song.y * 1.5708;
  if (limb > 0.) { vec3 q = at - bard[2]; float tip = smoothstep(-.02, .04, abs(dot(q, over)) / one) * step(.9, limb) * smoothstep(.13, .08, length(q) / one);
    at += cross(face, at - bard[6]) * .06 * cos(song.z * 3.14159) * limb * song.x; at += over * one * .009 * sin(song.z * 3.14159 + dot(q, neck) / one * 60.) * tip * song.x; }
  if (limb < 0.) { vec3 q = at - bard[3]; float bar = floor(song.z / 6.), way = smoothstep(0., .36, fract(song.z / 6.)), tip = smoothstep(.02, .05, dot(at - bard[4], face) / one) * smoothstep(-.8, -.95, limb);
    at -= neck * one * .034 * mix(sin(bar * 2.4 - 2.4), sin(bar * 2.4), way) * limb * song.x; at += face * one * .008 * max(0., sin(song.z * 3.14159 + dot(q, neck) / one * 50.)) * tip * song.x; }
  at += (side * sin(b) * .028 * h * h + face * .02 * (.5 - .5 * cos(b * 4.)) * smoothstep(.75, 1.05, h)) * song.x; }
// a sleeper's head rises and sinks with its breath, and comes up when it wakes: foot, top, cheek, both eyes, the edge of a lid
void sleep() { vec3 d = at - bard[0]; float tall = bard[1].y - bard[0].y, half_ = abs(bard[2].x - bard[0].x); float w = smoothstep(half_ * 1.5, half_ * .9, abs(d.x)) * smoothstep(-.25, .2, d.y / tall) * smoothstep(1.9, 1.2, length(d.yz) / tall);
  at.y += tall * w * (.02 * (.5 + .5 * sin(t * .9)) + .09 * omen.x); at.z += tall * .1 * omen.x * w; }
// an arm, held up in the model, turns around its shoulder: the shoulder, a step to the side, one up
void swing() { vec3 X = arm[1] - arm[0], Z = arm[2] - arm[0], d = at - arm[0]; float s = dot(X, X); if (s < 1e-6 || rig[0] != 0.) return; vec3 p = vec3(dot(d, X), dot(d, Z), dot(d, cross(X, Z)) / sqrt(s)) / s; float c = cos(held), n = sin(held), along = p.x * c + p.y * n, off = p.y * c - p.x * n;
  bool hand = along > 1.2; // slim at the shoulder, wide where it holds something
  if ((length(p) > .385 || abs(p.z) > .405) && (along < -tail || along > 2.9 || off > (hand ? .85 : .36) || -off > (hand ? .85 : along > .25 ? .54 : .36) || abs(p.z) > (hand ? .5 : .405))) return; c = cos(smith.x); n = sin(smith.x); at += X * (p.x * c - p.y * n - p.x) + Z * (p.x * n + p.y * c - p.y); }
// the smith (design/arenas/smith.py, bent): elbow, wrist and shoulder of his right arm, and all of him from the hips up
void rotate(inout vec2 p, float a, vec2 o) { float c = cos(a), n = sin(a); p -= o; p = o + vec2(p.x * c - p.y * n, p.x * n + p.y * c); }
void forge() { if (abs(limb) < .5 || rig[0] == 0.) return; bool armed = limb > 0.; vec3 X = arm[1] - arm[0], Z = arm[2] - arm[0], Y = cross(Z, X) / length(X), d = at - arm[0]; float s = dot(X, X); vec3 p = vec3(dot(d, X), dot(d, Y), dot(d, Z)) / s, was_ = p;
  if (armed) { vec3 S = vec3(rig[0], rig[1], rig[2]), F = vec3(sin(rig[3]), -cos(rig[3]), 0), N = vec3(-cos(rig[3]), -sin(rig[3]), 0); vec2 E = vec2(rig[4], rig[5]), W = vec2(rig[6], rig[7]), up = normalize(E), fore = normalize(W - E); d = p - S; vec2 q = vec2(dot(d, F), d.z); float n = dot(d, N);
    bool head = q.y > .3 && q.x < .45; float ws = head ? 1. : smoothstep(-.26, .14, q.x), we = head ? 1. : smoothstep(-.15, .15, dot(q - E, normalize(up + fore))), ww = head ? 1. : smoothstep(-.05, .05, dot(q - W, fore));
    rotate(q, pose[5] * ww, W); rotate(q, pose[4] * we, E); rotate(q, pose[3] * ws, vec2(0)); p = S + F * q.x + N * n + vec3(0, 0, q.y); }
  float z = was_.z, w = armed ? 1. : smoothstep(.95, 1.8, z) * (1. - .85 * smoothstep(.35, .65, -was_.y) * smoothstep(.1, .5, was_.x) * step(z, 1.7));
  if (!armed) { float h = smoothstep(2.2, 2.42, z) * smoothstep(.45, .3, abs(was_.x)); rotate(p.xy, -.8 * pose[1] * h, vec2(0, -.1)); rotate(p.yz, -.55 * pose[0] * h, vec2(-.1, 2.3)); }
  rotate(p.yz, pose[0] * w, vec2(.04, 1)); rotate(p.xy, pose[1] * w, vec2(0, .04)); p.z -= pose[2] * (armed ? 1. : smoothstep(.3, 1., z)); if (!armed) p.y -= pose[2] * 1.1 * smoothstep(.1, .55, z) * smoothstep(1., .6, z);
  at = arm[0] + X * p.x + Y * p.y * length(X) + Z * p.z; }
// a sleeper's flank swells as it breathes: foot, top, one end
void nap() { float sigh = 0.; for (int i = 0; i < ${POKES}; i++) if (distance(poke[i].xyz, bard[0]) < 1.5) sigh = max(sigh, pow(sin(min(poke[i].w, 6.) * 2.2), 2.) * exp(-poke[i].w * .5)); vec3 d = at - bard[0]; float tall = bard[1].y - bard[0].y, w = smoothstep(1.1, .5, length(d.xz) / distance(bard[2], bard[0])) * smoothstep(.1, .5, d.y / tall) * step(d.y, tall * 1.6) * (.5 + .5 * sin(t * .9) + 3.2 * max(omen.x, sigh * 1.6)); at.y += tall * .055 * w; at.xz += d.xz * .02 * w; } // deep when it wakes, and a few heavy breaths after a click
// rings around a crystal, which a click spins faster for whole rounds; a page rises from the right, falls to the left and begins again under the next one; without a turn the axis is nought
void turning() { if (dot(turnB.xyz, turnB.xyz) < .5) return; float a = t * turnA.w; for (int i = 0; i < ${POKES}; i++) if (distance(poke[i].xyz, turnA.xyz) < .05) a += 12.5664 * (1. - pow(1. - clamp(poke[i].w / 4., 0., 1.), 2.5)); if (turnB.w > .5) a = mix(-.8, 2.35, smoothstep(.45, .95, fract(a + turnA.x * .37)));
  vec3 d = at - turnA.xyz, n = turnB.xyz; at = turnA.xyz + d * cos(a) + cross(n, d) * sin(a) + n * dot(n, d) * (1. - cos(a)); }
void main() { at = was = lo + position * size; whole = piece.w > .5 ? -(modelViewMatrix * vec4(lo + piece.xyz * size, 1.)).z : -1.; turning();
  if (swayB.w > 0.) { float b = t * swayB.w + swayA.w; at += (swayA.xyz * sin(b) + swayB.xyz * sin(b * .73 + 1.)) * (1. + .9 * omen.x);
    for (int i = 0; i < ${POKES}; i++) { float P = poke[i].w; if (P < 6.) { vec3 out_ = swayB.xyz * 1.6, along = swayA.xyz * poked[i].z; float wave = sin(P * 5.); at += (out_ * wave * wave + along * wave * .6) * clamp(.4 / max(length(out_ + along), 1e-4), 3., 14.) * exp(-P * .8) * smoothstep(poked[i].y * 1.6, poked[i].y * .5, distance(was, poke[i].xyz)) * step(1., poked[i].y) * step(felt[i], 3.); } } }
  // a loose thing that was knocked rocks on its foot, and what stands on it goes along
  for (int i = 0; i < ${POKES}; i++) { float P = poke[i].w; if (felt[i] != 4. || P > 3. || piece.w < .5) continue; vec3 m = lo + piece.xyz * size - poke[i].xyz; if (max(abs(m.x), abs(m.z)) > poked[i].x * 1.02 || m.y < -.03 || m.y > poked[i].y + .3) continue;
    float a = .24 / (.6 + poked[i].y) * exp(-P * 2.2) * sin(P * 11.), c = cos(a), n = sin(a); vec3 d = at - poke[i].xyz; d.xy = vec2(d.x * c + d.y * n * poked[i].z, d.y * c - d.x * n * poked[i].z); d.yz = vec2(d.y - d.z * n * .6, d.z - d.y * n * .6); d.y += abs(n) * poked[i].x * .9; at = poke[i].xyz + d; }
  // above: cloth, weeds, what comes over a rail
  if (beast > 1.5) nap(); else if (beast > .5) sleep(); else play(); swing(); forge();
  // a kerb, a rug or a wave in the ground under the seats is pressed flat, or it would cover the cards: half the table's width and its back;
  // and so is the ground from there to where the mirror image begins, over which a low camera looks
  if (was.y > .07 && was.y < (was.z > table.z ? 1.3 : .6) && was.z > table.y) at.y = mix(.07, was.y, smoothstep(table.x, table.x + 1.5, abs(was.x)));
#ifdef RICH
  eye = (cameraPosition - modelMatrix[3].xyz) / vec3(modelMatrix[0][0], modelMatrix[1][1], modelMatrix[2][2]); // a room is never turned
#endif
  u = uv; vec4 v = modelViewMatrix * vec4(at, 1.); far = -v.z; gl_Position = projectionMatrix * v; }`
/** `more`, `light` and `end` are what a richer room adds (rich.tsx) */
export const roomF = (more = '', light = '', end = 'o = vec4(tone(c) * dim, there);') => `${LIB.replace('#version 300 es', '')} in vec2 u; in vec3 at, was; in float far; flat in float whole; out vec4 o; ${POKE} uniform float arcs, reach, beast, dusk; uniform vec3 bard[8];
${more}
void main() { if (was.z > ${CUT}) discard; ${CLEAR_VIEW}
  vec2 p = at.xz * .05; float k = arcs > .5 ? .7 + .5 * flare + .5 * zap : (.8 + .28 * ns(p * 3.5 + vec2(t * 1.9, 3.)) + .16 * ns(p * 5. + vec2(9., t * 5.3))) * (1. + 1.1 * flare) * low;
  for (int i = 0; i < ${POKES}; i++) { vec3 d = at - poke[i].xyz; k *= 1. + poked[i].w * exp(-dot(d, d) / (poked[i].y * poked[i].y * 2. + .01)); }
  vec3 a = lin(texture(A, u).rgb), b = lin(texture(B, u).rgb) * max(.2, k);
  if (beast > .5 && beast < 1.5) { vec3 e = was - (was.x < bard[0].x ? bard[3] : bard[4]); float R = bard[5].y - bard[3].y; if (length(e) < R * 1.3) b = mix(b * (1. + 1.2 * omen.x), vec3(.1, .011, .008), ss(-.12, .12, e.y / R - 2. * lids() + 1.) * ss(.12, .4, b.r - 1.6 * b.b)); }
  vec3 c = a + b;
${light}
  c *= 1. - dusk * ss(4.4, 7.3, at.y); // walls without a sky above them end in the dark, not at an edge
  float w = max(wash.r, max(wash.g, wash.b)); c = mix(c, dot(c, vec3(.3, .5, .2)) * wash * 2.4, .72 * w);
${end}
}`
const MARK_V = `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition; uniform float unit, reach, t;
in vec3 position, middle; in vec2 off; in vec3 q; in vec4 a; in vec3 c; out vec3 w, spot, eye; flat out vec4 s; flat out vec3 col; flat out vec2 since; flat out vec3 tap; ${POKE}
${STAG_WAY}
void main() { w = q; s = a; col = c; vec4 p = modelMatrix * vec4(position, 1.); spot = position; eye = vec3(0); since = vec2(99., 1.); tap = vec3(0);
  // clicked itself, or a flame beside one that was: the gust reaches it a little later
  bool burns = s.x == ${KINDS.indexOf('fire')}. || s.x == ${KINDS.indexOf('flame')}., pool = s.x == ${KINDS.indexOf('water')}. || s.x == ${KINDS.indexOf('koi')}. || s.x == ${KINDS.indexOf('lava')}.;
  for (int i = 0; i < ${POKES}; i++) { float d = distance(middle, poke[i].xyz), age = poke[i].w - (burns ? .3 * d : 0.); bool mine = (felt[i] != 4. && abs(poked[i].x - s.y) < 1e-4) || (burns && felt[i] == 2. && d < poked[i].y) || (pool && felt[i] == 1.);
    if (mine && age > 0. && age < since.x) { since = vec2(age, poked[i].z); tap = poke[i].xyz; } }
  // no flame without its candle, see CLEAR_VIEW; by its middle, or a sheet with one corner near would be drawn askew
  if (-(viewMatrix * modelMatrix * vec4(middle, 1.)).z < reach * .53) { gl_Position = vec4(2., 2., 2., 1.); return; }
  // the stag is a body: its sheet goes with it and faces the camera, and the picture on it is worked out along the line of sight
  if (s.x == ${KINDS.indexOf('stag')}.) { vec4 g = stagWay(t, s.y, s.w); vec3 foot = position + vec3(g.y * 2. - 1., 0, 0) * g.z * WALK * TALL; p = modelMatrix * vec4(foot + vec3(0, .62 * TALL, 0), 1.);
    vec3 to = normalize(cameraPosition - p.xyz), side = normalize(cross(vec3(0, 1, 0), to + vec3(0, 0, 1e-4))); p.xyz += (side * off.x + cross(to, side) * off.y) * unit;
    mat4 back = inverse(modelMatrix); spot = (back * p).xyz - foot; eye = (back * vec4(cameraPosition, 1.)).xyz - foot; gl_Position = projectionMatrix * viewMatrix * p; return; }
  // upright from the side, and leaning back a little toward a camera above it
  float tall = s.x == ${KINDS.indexOf('fire')}. || s.x == ${KINDS.indexOf('flame')}. ? 1. - .3 * smoothstep(.5, .95, normalize(cameraPosition - p.xyz).y) : 1.; // from above a fire is low and round
  vec3 to = normalize(cameraPosition - p.xyz), side = normalize(cross(vec3(0, 1, 0), to + vec3(0, 0, 1e-4))), up = normalize(mix(vec3(0, 1, 0), cross(to, side), .55)) * sign(modelMatrix[1][1]); // upside down in a mirror
  float grown = burns ? 1. + (s.x == ${KINDS.indexOf('fire')}. ? .32 : .25) * smoothstep(.2, .6, since.x) * smoothstep(2.3, .8, since.x) : 1.; // it flares up
  p.xyz += grown * (side * off.x + up * off.y * tall + to * (1. - tall) * 2.4) * unit; // and it stands clear of its bowl's edge
  gl_Position = projectionMatrix * viewMatrix * p; if (s.x != ${KINDS.indexOf('under')}.) gl_Position.z -= .0006 * gl_Position.w; }`

const target = new Vector3()
/** Edges that thin out: drawn on some samples of a pixel only. The canvas behind them stays opaque. */
export const THIN = { alphaToCoverage: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor } as const

export function SolidRoom({ room, arena, position, scale, table }: { room: SolidData; arena: string; position: P3; scale: number; table: P3 }) {
  const invalidate = useThree((s) => s.invalidate)
  const live = useLive()
  const life = useSettings((s) => s.ui.roomLife)
  const { head, mesh, steady, moving } = room
  const made = useMemo(() => {
    const pokes = makePokes(head.marks, { place: mesh.getAttribute('position').array, index: mesh.index!.array, piece: mesh.getAttribute('piece').array, lo: head.lo, size: head.size, cut: CUT }, arena)
    const bard = head.marks.find((m) => m.kind === 'bard' || m.kind === 'dragon' || m.kind === 'nap')
    const arm = head.marks.find((m) => m.kind === 'swing' || m.kind === 'smith')
    const points = (m: typeof bard, n: number) => Array.from({ length: n }, (_, i) => new Vector3(...(m?.at[i] ?? [0, 0, 0]))).map((v) => new Vector3(v.x, v.z, -v.y))
    const uniforms = {
      A: { value: steady }, B: { value: moving }, t: { value: 3 }, dim: { value: 0.86 }, dusk: { value: roofless(arena) ? 0 : 0.96 }, flare: { value: 0 }, zap: { value: 0 }, low: { value: 1 }, wash: { value: new Vector3() }, ...pokes.uniforms, song: { value: new Vector3() }, omen: { value: new Vector3(0, 99, 0) }, spell: { value: [0, 0, 0, 0, 0] }, beast: { value: bard?.kind === 'dragon' ? 1 : bard?.kind === 'nap' ? 2 : 0 }, smith: { value: new Vector2() }, held: { value: arm?.raised ?? 0 }, pose: { value: arm?.poses?.[0] ?? [0, 0, 0, 0, 0, 0] }, rig: { value: arm?.rig ?? [0, 0, 0, 0, 0, 0, 0, 0] }, tail: { value: arm?.speed === 3 ? 0.8 : 0 }, arm: { value: points(arm, 3) }, bard: { value: points(bard, 8) },
      lo: { value: new Vector3(...head.lo) }, size: { value: new Vector3(...head.size) }, arcs: { value: head.marks.some((m) => m.kind === 'arc') ? 1 : 0 }, reach: { value: 0 }, unit: { value: 1 }, table: { value: new Vector3() },
    }
    const walls = new RawShaderMaterial({ glslVersion: GLSL3, uniforms, vertexShader: ROOM_V, fragmentShader: roomF(), ...THIN })
    const marks = new RawShaderMaterial({
      glslVersion: GLSL3, uniforms, vertexShader: MARK_V, fragmentShader: markShader(head.marks, true).replace('#version 300 es', ''), side: DoubleSide, transparent: true, depthWrite: false,
      blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    })
    return { uniforms, walls, marks, arm, pokes, quads: markQuads(head.marks) }
  }, [head, mesh, arena, steady, moving])
  useEffect(() => () => (made.walls.dispose(), made.marks.dispose(), made.quads.dispose()), [made])
  useEffect(() => {
    invalidate()
    if (!live) return
    // thirty a second is enough for a fire, but not for the blow of a hammer
    const beat = setInterval(() => document.hidden || useOpening.getState().circle || invalidate(), made.arm?.poses ? 16 : 33)
    return () => clearInterval(beat)
  }, [live, invalidate, made])
  useFrame(({ camera }, delta) => {
    const u = made.uniforms
    const { flare, zap, wash, omen, spell } = stirNow()
    if (live) u.t.value = performance.now() / 1000
    u.song.value.fromArray(live && !u.beast.value && u.bard.value[1].y > 0 ? playingNow() : [0, 0, 0])
    const [hard, since] = made.pokes.strum()
    if (hard > 0 && u.song.value.x < 0.1) u.song.value.set(hard, Math.sin(since * 5) * 0.8, since * 6)
    u.omen.value.fromArray(omen)
    u.spell.value = spell
    if (live) u.smith.value.fromArray(armNow(made.arm?.speed, performance.now() / 1000, omen[0]))
    if (live && made.arm?.poses) u.pose.value = poseAt(made.arm.times!, made.arm.poses, u.smith.value.x)
    u.smith.value.y = Math.max(u.smith.value.y, made.pokes.blow(performance.now()))
    made.pokes.tell()
    u.flare.value = flare
    u.zap.value = zap
    u.wash.value.set(wash[0], wash[1], wash[2])
    const players = useStore.getState().game?.state?.players ?? []
    const goal = Math.max(0.45, 1 - 0.55 * (players.filter((p) => p.left).length / Math.max(1, players.length - 1)))
    u.low.value += (goal - u.low.value) * Math.min(1, delta / 1.5)
    u.unit.value = scale
    u.table.value.fromArray(table)
    // how far it is to the middle of the table
    u.reach.value = target.set(position[0], 0, position[2]).sub(camera.position).length()
  })
  const rich = useRichRoom(room, arena, made.uniforms, made.marks, position, scale)
  // its finer pictures come a moment later, or never where they are off
  useEffect(() => whenSmooth(arena, rich ? 0 : 700), [arena, !rich])
  const here = useRef<Group>(null)
  const get = useThree((s) => s.get)
  /** A click that meant no card, player or button: the thing in the room under it answers. */
  const poke = (e: MouseEvent) => {
    if (e.type !== 'click' || !here.current) return
    const { raycaster, pointer, camera } = get()
    raycaster.setFromCamera(pointer, camera)
    const hit = made.pokes.touch(raycaster.ray.clone().applyMatrix4(here.current.matrixWorld.clone().invert()), (made.uniforms.reach.value * 0.55) / scale, performance.now(), table)
    if (hit?.sound) playRoom(hit.sound, (rate) => touch(hit.sound!, rate), panAt(e.clientX))
    if (hit) invalidate()
  }
  // the half behind your seat is the same room again in a mirror
  return (
    <group name="stage" position={position} scale={scale}>
      <group ref={here} name="room:things" userData={{ pokes: made.pokes }} onPointerMissed={live ? poke : undefined} />
      {[1, -1].map((z) => (
        <group key={z} position-z={z < 0 ? 2 * CUT : 0} scale-z={z}>
          <mesh geometry={mesh} material={rich?.walls ?? made.walls} frustumCulled={false} renderOrder={-3} raycast={() => null} />
          {rich?.on.plants && <mesh geometry={rich.tufts} material={rich.grass} frustumCulled={false} renderOrder={-3} raycast={() => null} />}
          <mesh geometry={made.quads} material={made.marks} frustumCulled={false} renderOrder={1} raycast={() => null} />
        </group>
      ))}
      {(['bats', 'books'] as const).map((kind) => head.marks.some((m) => m.kind === kind) && <Flyers key={kind} kind={kind} uniforms={made.uniforms} />)}
      {life && head.lamps && <RoomPets arena={arena} uniforms={made.uniforms} lamps={head.lamps} pets={made.pokes.pets} live={live} />}
      {head.marks.some((m) => m.kind === 'spout') && <Plumes marks={head.marks} uniforms={made.uniforms} />}
      {head.marks.some((m) => m.kind === 'crowd') && [1, -1].map((z) => <group key={z} position-z={z < 0 ? 2 * CUT : 0} scale-z={z}><Crowd uniforms={made.uniforms} clear={CLEAR_VIEW} /></group>)}
      {arena === 'stardeck' && <Ships uniforms={made.uniforms} live={live} />}
      {rich && (rich.on.bloom || rich.on.shafts) && <mesh geometry={rich.sheet} material={rich.over} frustumCulled={false} renderOrder={-1} raycast={() => null} />}
    </group>
  )
}
