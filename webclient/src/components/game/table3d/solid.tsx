import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useState } from 'react'
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, GLSL3, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, type Texture, TextureLoader, Vector3 } from 'three'
import { arenaUrl } from '../../../lib/looks'
import { playingNow } from '../../../lib/sound/bard'
import { useStore } from '../../../state/store'
import { useLive } from '../arena/LiveArena'
import { KINDS, LIB, MARK_F, type Mark } from '../arena/live'
import { stirNow } from '../arena/stir'

type P3 = [number, number, number]
type SolidMark = Omit<Mark, 'at'> & { at: P3[] }
type Head = { verts: number; tris: number; lo: P3; size: P3; /** where the room ends toward your seat */ front: number; marks: SolidMark[] }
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

/** The room of an arena once it is loaded; null where only its picture exists. */
export function useSolid(arena: string): SolidData | null {
  const [got, setGot] = useState<{ arena: string; room: SolidData } | null>(null)
  useEffect(() => {
    let gone = false
    let room: SolidData | null = null
    const file = arenaUrl(arena).replace('.webp', '')
    const picture = async (f: string) => {
      const t = await new TextureLoader().loadAsync(f)
      t.colorSpace = NoColorSpace
      t.minFilter = LinearMipmapLinearFilter
      t.magFilter = LinearFilter
      t.anisotropy = 8
      return t
    }
    const load = async () => {
      const read = readRoom(await (await fetch(`${file}.room`)).arrayBuffer())
      if (!read || gone) return
      const [steady, moving] = await Promise.all([picture(`${file}-3a.webp`), picture(`${file}-3b.webp`)])
      const mesh = new BufferGeometry()
      mesh.setAttribute('position', new BufferAttribute(read.place, 3, true))
      mesh.setAttribute('uv', new BufferAttribute(read.uv, 2, true))
      mesh.setIndex(new BufferAttribute(read.index, 1))
      room = { head: read.head, mesh, steady, moving }
      if (gone) free()
      else setGot({ arena, room })
    }
    const free = () => (room?.mesh.dispose(), room?.steady.dispose(), room?.moving.dispose())
    void load().catch(() => {})
    return () => {
      gone = true
      free()
    }
  }, [arena])
  return got?.arena === arena ? got.room : null
}

/** what stands up and turns to the camera; everything else lies or hangs where the room has it */
const STANDS = new Set<Mark['kind']>(['flame', 'fire', 'spout', 'bubbles', 'jelly', 'ghost', 'arc'])
/** from this height a flame burns in a bowl, not on a candle */
const BOWL = 0.5

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mid = (a: P3, b: P3): P3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
const len = (a: P3) => Math.hypot(...a)

/** One quad for each mark: its foot, how far each corner is from it, and what the shader draws there. */
export function markQuads(marks: SolidMark[]) {
  const base: number[] = []
  const off: number[] = []
  const w: number[] = []
  const s: number[] = []
  const col: number[] = []
  const add = (m: SolidMark, i: number, kind: Mark['kind'], wide: number, corners: [P3, number, number][]) => {
    const uv = [[0, 0], [1, 0], [1, 1], [0, 1]]
    for (const j of [0, 1, 2, 0, 2, 3]) {
      base.push(...corners[j][0])
      off.push(corners[j][1], corners[j][2])
      w.push(uv[j][0], uv[j][1], 1)
      s.push(KINDS.indexOf(kind), (i * 0.618) % 1, wide, m.speed ?? 1)
      col.push(...(m.color ?? [1, 1, 1]))
    }
  }
  marks.forEach((m, i) => {
    if (m.kind === 'sway' || m.kind === 'bard' || !m.at.length) return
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
    stand(foot, width, 0, height)
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(base), 3))
  g.setAttribute('off', new BufferAttribute(new Float32Array(off), 2))
  g.setAttribute('q', new BufferAttribute(new Float32Array(w), 3))
  g.setAttribute('a', new BufferAttribute(new Float32Array(s), 4))
  g.setAttribute('c', new BufferAttribute(new Float32Array(col), 3))
  return g
}

// what is much nearer to the camera than the table would only hide it, so it is left out, with a grainy edge
// (the floor never does)
const CLEAR_VIEW = 'if (at.y > .15 && far < reach * (.5 + .06 * h1(floor(gl_FragCoord.xy)))) discard;'
const ROOM_V = `precision highp float; uniform mat4 modelViewMatrix, projectionMatrix; uniform vec3 lo, size, song, bard[6]; in vec3 position; in vec2 uv; out vec2 u; out vec3 at; out float far;
// the bard leans and nods to his tune, one hand on the strings and one along the neck: seat, head, both hands, the rose, and a point before it
void play() { vec3 d = at - bard[0]; float tall = bard[1].y - bard[0].y; if (song.x < .001 || length(d.xz) > tall || d.y < 0. || d.y > tall * 2.) return;
  vec3 neck = normalize(bard[3] - bard[2]), face = normalize(bard[5] - bard[4]), side = normalize(cross(vec3(0, 1, 0), face)); float h = d.y / tall, b = song.y * 3.14159;
  float before = smoothstep(.03, .055, dot(at - bard[4], face)); at += normalize(cross(neck, face)) * cos(song.z * 3.14159) * .05 * song.x * before * smoothstep(.42, .1, distance(at, bard[2]));
  at += neck * .035 * sin(floor(song.z / 6.) * 2.4) * song.x * smoothstep(.2, .1, distance(at, bard[3]));
  at += (side * sin(b) * .05 * h * h - vec3(0, abs(sin(b)) * .02 * h, 0) + side * sin(b * .5) * .05 * smoothstep(.75, 1.05, h) + face * .035 * abs(sin(b)) * smoothstep(.8, 1.1, h)) * song.x; }
void main() { at = lo + position * size; play(); u = uv; vec4 v = modelViewMatrix * vec4(at, 1.); far = -v.z; gl_Position = projectionMatrix * v; }`
const ROOM_F = `${LIB.replace('#version 300 es', '')} in vec2 u; in vec3 at; in float far; out vec4 o; uniform float arcs, reach;
void main() { ${CLEAR_VIEW}
  vec2 p = at.xz * .05; float k = arcs > .5 ? .7 + .5 * flare + .5 * zap : (.8 + .28 * ns(p * 3.5 + vec2(t * 1.9, 3.)) + .16 * ns(p * 5. + vec2(9., t * 5.3))) * (1. + 1.1 * flare) * low;
  vec3 a = lin(texture(A, u).rgb), b = lin(texture(B, u).rgb) * max(.2, k), c = a + b; float w = max(wash.r, max(wash.g, wash.b)); c = mix(c, dot(c, vec3(.3, .5, .2)) * wash * 2.4, .72 * w);
  o = vec4(tone(c) * dim, 1.); }`
const MARK_V = `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition; uniform float unit, reach;
in vec3 position; in vec2 off; in vec3 q; in vec4 a; in vec3 c; out vec3 w; flat out vec4 s; flat out vec3 col;
void main() { w = q; s = a; col = c; vec4 p = modelMatrix * vec4(position, 1.);
  // no flame without its candle, see CLEAR_VIEW
  if (-(viewMatrix * p).z < reach * .53) { gl_Position = vec4(2., 2., 2., 1.); return; }
  // upright from the side, and leaning back a little toward a camera above it
  vec3 to = normalize(cameraPosition - p.xyz), side = normalize(cross(vec3(0, 1, 0), to + vec3(0, 0, 1e-4))), up = normalize(mix(vec3(0, 1, 0), cross(to, side), .55));
  p.xyz += (side * off.x + up * off.y) * unit; gl_Position = projectionMatrix * viewMatrix * p; gl_Position.z -= .0006 * gl_Position.w; }`

const target = new Vector3()

export function SolidRoom({ room, position, scale }: { room: SolidData; position: P3; scale: number }) {
  const invalidate = useThree((s) => s.invalidate)
  const live = useLive()
  const { head, mesh, steady, moving } = room
  const made = useMemo(() => {
    const bard = head.marks.find((m) => m.kind === 'bard')
    const uniforms = {
      A: { value: steady }, B: { value: moving }, t: { value: 3 }, dim: { value: 0.86 }, flare: { value: 0 }, zap: { value: 0 }, low: { value: 1 }, wash: { value: new Vector3() }, song: { value: new Vector3() }, bard: { value: Array.from({ length: 6 }, (_, i) => new Vector3(...(bard?.at[i] ?? [0, 0, 0]))).map((v) => new Vector3(v.x, v.z, -v.y)) },
      lo: { value: new Vector3(...head.lo) }, size: { value: new Vector3(...head.size) }, arcs: { value: head.marks.some((m) => m.kind === 'arc') ? 1 : 0 }, reach: { value: 0 }, unit: { value: 1 },
    }
    const walls = new RawShaderMaterial({ glslVersion: GLSL3, uniforms, vertexShader: ROOM_V, fragmentShader: ROOM_F })
    const marks = new RawShaderMaterial({
      glslVersion: GLSL3, uniforms, vertexShader: MARK_V, fragmentShader: MARK_F.replace('#version 300 es', ''), side: DoubleSide, transparent: true, depthWrite: false,
      blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    })
    return { uniforms, walls, marks, quads: markQuads(head.marks) }
  }, [head, steady, moving])
  useEffect(() => () => (made.walls.dispose(), made.marks.dispose(), made.quads.dispose()), [made])
  useEffect(() => {
    invalidate()
    if (!live) return
    // thirty a second is enough for a fire
    const beat = setInterval(() => document.hidden || invalidate(), 33)
    return () => clearInterval(beat)
  }, [live, invalidate, made])
  useFrame(({ camera }, delta) => {
    const u = made.uniforms
    const { flare, zap, wash } = stirNow()
    if (live) u.t.value = performance.now() / 1000
    u.song.value.fromArray(live && u.bard.value[1].y > 0 ? playingNow() : [0, 0, 0])
    u.flare.value = flare
    u.zap.value = zap
    u.wash.value.set(wash[0], wash[1], wash[2])
    const players = useStore.getState().game?.state?.players ?? []
    const goal = Math.max(0.45, 1 - 0.55 * (players.filter((p) => p.left).length / Math.max(1, players.length - 1)))
    u.low.value += (goal - u.low.value) * Math.min(1, delta / 1.5)
    u.unit.value = scale
    // how far it is to the middle of the table
    u.reach.value = target.set(position[0], 0, position[2]).sub(camera.position).length()
  })
  // the half behind your seat is the same room again in a mirror
  return (
    <group name="stage" position={position} scale={scale}>
      {[1, -1].map((z) => (
        <group key={z} position-z={z < 0 ? 2 * head.front : 0} scale-z={z}>
          <mesh geometry={mesh} material={made.walls} frustumCulled={false} raycast={() => null} />
          <mesh geometry={made.quads} material={made.marks} frustumCulled={false} renderOrder={1} raycast={() => null} />
        </group>
      ))}
    </group>
  )
}
