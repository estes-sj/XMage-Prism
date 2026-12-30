import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CustomBlending, DoubleSide, GLSL3, type IUniform, type Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, RawShaderMaterial, Vector3 } from 'three'
import { AMBIENT, boltAt, type Creature, creaturesOf, lampsFor, middleOf } from './creature'
import type { Thing } from './poke'

interface Room { /** the room's own: its clock, how dim it is, how far the table is */ uniforms: Record<string, IUniform>; lamps: number[][]; /** what else answers a click */ pets: Thing[]; live: boolean }

/** What lives in a 3D room, see creature.ts. */
export function RoomPets({ arena, ...room }: Room & { arena: string }) {
  const all = useMemo(() => creaturesOf(arena), [arena])
  return all.map((one, i) => <Pet key={`${arena}${i}`} one={one} {...room} />)
}

function Pet({ one, uniforms, lamps, pets, live }: Room & { one: Creature }) {
  const { size, life } = one
  const made = useMemo(() => {
    const { at, of } = lampsFor(lamps)
    const own = {
      J: { value: new Float32Array(one.joints * 3) }, foot: { value: new Vector3() }, size: { value: size }, glow: { value: 0 }, open: { value: 1 }, t: uniforms.t, dim: uniforms.dim, ambient: { value: new Vector3(...AMBIENT) }, coat: { value: one.coat.map((c) => new Vector3(...c)) },
      lampAt: { value: new Float32Array(at) }, lampOf: { value: new Float32Array(of) },
    }
    const blend = { glslVersion: GLSL3, vertexShader: one.vertex, side: DoubleSide, transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor } as const
    const thing: Thing = { kind: one.kind, seed: -99, at: new Vector3(), ball: Math.max(0.3, 0.24 * size), sound: one.sound, touched: () => life.touch() }
    return { own, thing, sheet: new PlaneGeometry(1, 1), look: new RawShaderMaterial({ ...blend, fragmentShader: one.look, uniforms: { ...own, lies: { value: 0 } } }), shade: new RawShaderMaterial({ ...blend, fragmentShader: one.shade, depthWrite: false, uniforms: { ...own, lies: { value: 1 } } }) }
  }, [one, life, size, lamps, uniforms])
  useEffect(() => {
    pets.push(made.thing)
    if (import.meta.env.DEV || '__catTest' in window) Object.assign(window, { __cat: life, __pets: { ...(window as { __pets?: object }).__pets, [one.kind]: life } })
    return () => {
      pets.splice(pets.indexOf(made.thing), 1)
      made.sheet.dispose()
      made.look.dispose()
      made.shade.dispose()
    }
  }, [made, pets, life])
  const body = useRef<Mesh>(null)
  const shade = useRef<Mesh>(null)
  const lit = useRef(false)
  const spot = useMemo(() => new Vector3(), [])
  useFrame(({ camera }, delta) => {
    const { own, thing } = made
    thing.gone = life.away()
    if (one.starts) {
      const bright = boltAt(uniforms.t.value, uniforms.flare.value) > 0.5
      if (bright && !lit.current) life.touch()
      lit.current = bright
    }
    if (live) life.tell(delta)
    own.foot.value.set(...life.joints(own.J.value).foot)
    own.open.value = life.eyes()
    own.glow.value += ((life.flees() ? 1 : 0) - own.glow.value) * Math.min(1, delta * 3)
    thing.at.set(...middleOf(one, own.foot.value.toArray()))
    // like the furniture, it is not there when it would stand between you and the table
    const deep = body.current ? -spot.copy(thing.at).applyMatrix4(body.current.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z : 0
    for (const m of [body.current, shade.current]) if (m) m.visible = !life.away() && deep > uniforms.reach.value * 0.53
  })
  return (
    <>
      <mesh ref={shade} geometry={made.sheet} material={made.shade} frustumCulled={false} renderOrder={-2} raycast={() => null} />
      <mesh ref={body} geometry={made.sheet} material={made.look} frustumCulled={false} renderOrder={0} raycast={() => null} />
    </>
  )
}
