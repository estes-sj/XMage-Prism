import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferGeometry, CanvasTexture, Color, Float32BufferAttribute, LinearFilter, PerspectiveCamera, type PointLight, ShaderMaterial, Texture, TextureLoader } from 'three'
import { motionOn } from '../../../lib/fx/useFx'
import { arenaUrl } from '../../../lib/looks'
import { useSettings } from '../../../lib/useSettings'
import { runRoom, useLive } from '../arena/LiveArena'
import { stirNow } from '../arena/stir'
import type { Bounds } from './seats'
import { Sky } from './sky'
import { fitRoom, SolidRoom, standing, useSolid, type SolidData } from './solid'

/** the camera the rooms were rendered with, and the floor the seats get in them (design/arenas/kit.py) */
const CAM = { x: 0, y: 13.4, z: 13.2, look: [0, 0, -0.75] as const, lens: 31 }
const CLEAR = { w: 15.4, h: 11, back: -4.3 }
const [SIDE, BACK, FRONT, TALL] = [9.6, -6, 11, 8]

/** the color its fire, moon or water throws on the cards, from the middle of the back wall */
export const GLOW: Record<string, string> = { manor: '#ff8a3c', foundry: '#ff9a4a', grove: '#6dffae', icehall: '#7cc4ff', lavahall: '#ff5a1e', skytemple: '#ffb469', library: '#7f9dff', sunken: '#43e6d4', graveyard: '#5dffa8', desert: '#ff9440', blackspire: '#ff5a24', winterhold: '#ffa050', hoard: '#ffc04a', tavern: '#ff9a48', sanctum: '#b48cff', galleon: '#ffa24a', shrine: '#ff9a62', colosseum: '#ffb060', stardeck: '#4fe0d6', skyline: '#ff9a5c' }

/** what the seated camera shows of a room: some of its back wall too */
export const inRoom = (b: Bounds, n: number): Bounds => ({ ...b, minZ: b.minZ - (b.maxZ - b.minZ) * (n > 2 ? 0.12 : 0.36) })
/** degrees from straight down; two players sit so near that a flatter look is needed to see the heads at the back wall */
export const roomTilt = (n: number) => (n > 2 ? 54 : 58)

/** floor, back wall and side walls, in the room's own measure */
const quads = [
  [[-SIDE, 0, BACK], [SIDE, 0, BACK], [SIDE, 0, FRONT], [-SIDE, 0, FRONT]],
  [[-SIDE, TALL, BACK], [SIDE, TALL, BACK], [SIDE, 0, BACK], [-SIDE, 0, BACK]],
  [[-SIDE, TALL, FRONT], [-SIDE, TALL, BACK], [-SIDE, 0, BACK], [-SIDE, 0, FRONT]],
  [[SIDE, TALL, BACK], [SIDE, TALL, FRONT], [SIDE, 0, FRONT], [SIDE, 0, BACK]],
]

/**
 * The room itself instead of a table: its picture is thrown from the camera it was rendered with onto a real floor and
 * real walls, so it has depth when the camera turns, and the cards lie on its floor.
 */
export function Stage(p: { arena: string; bounds: Bounds }) {
  const solid = useSolid(p.arena)
  // undefined while it loads: the picture stands in until the room itself is there, or for good where there is none
  return solid ? <Solid room={solid} {...p} /> : <Painted {...p} />
}

function Painted({ arena, bounds }: { arena: string; bounds: Bounds }) {
  const invalidate = useThree((s) => s.invalidate)
  const live = useLive()
  const made = useMemo(() => {
    const c = new PerspectiveCamera((2 * Math.atan((18 * 9) / 16 / CAM.lens) * 180) / Math.PI, 16 / 9, 0.1, 100)
    c.position.set(CAM.x, CAM.y, CAM.z)
    c.lookAt(...CAM.look)
    c.updateMatrixWorld()
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(quads.flatMap(([a, b, d, e]) => [a, e, b, b, e, d].flat()), 3))
    const material = new ShaderMaterial({
      // seen from inside only: a wall between the camera and the table is not drawn
      uniforms: { map: { value: null }, from: { value: c.projectionMatrix.clone().multiply(c.matrixWorldInverse) }, k: { value: 1 } },
      vertexShader: 'uniform mat4 from; varying vec4 q; void main() { q = from * vec4(position, 1.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      // the picture is ready for the screen as it is; past its edges the room goes on in its mirror image, in shadow
      fragmentShader: 'uniform sampler2D map; uniform float k; varying vec4 q; void main() { vec2 u = q.xy / max(.001, q.w) * .5 + .5; vec2 e = max(-u, u - 1.); float a = 1. - max(.93 * smoothstep(-.08, .05, e.x), .8 * smoothstep(0., .5, e.y)); if (u.y > 1.) a *= smoothstep(1.35, 1., u.y); u = abs(mod(u + 1., 2.) - 1.); gl_FragColor = vec4(texture2D(map, clamp(u, .002, .998)).rgb * a * k, 1.); }',
    })
    return { geometry, material }
  }, [])
  useEffect(() => () => (made.geometry.dispose(), made.material.dispose()), [made])
  useEffect(() => {
    const show = (t: Texture, k: number) => {
      t.minFilter = LinearFilter
      t.generateMipmaps = false
      made.material.uniforms.map.value?.dispose()
      made.material.uniforms.map.value = t
      made.material.uniforms.k.value = k
      invalidate()
    }
    let gone = false
    new TextureLoader().load(arenaUrl(arena), (t) => (gone || made.material.uniforms.map.value instanceof CanvasTexture ? t.dispose() : show(t, 0.8)))
    let moving: CanvasTexture | null = null
    // twenty a second: each one draws the whole table again
    const stop = live ? runRoom(arena, 0.8, 48, (canvas, size) => (size(1600, 900), show((moving = new CanvasTexture(canvas)), 1)), () => {
      moving!.needsUpdate = true
      invalidate()
    }) : null
    return () => {
      gone = true
      stop?.()
      made.material.uniforms.map.value?.dispose()
      made.material.uniforms.map.value = null
    }
  }, [arena, live, made, invalidate])
  const k = Math.max((bounds.maxX - bounds.minX) / CLEAR.w, (bounds.maxZ - bounds.minZ) / CLEAR.h)
  const [cx, cz] = [(bounds.minX + bounds.maxX) / 2, (bounds.minZ + bounds.maxZ) / 2]
  return (
    <>
      <mesh name="stage" geometry={made.geometry} material={made.material} position={[cx, -0.02, bounds.minZ - CLEAR.back * k]} scale={k} raycast={() => null} />
      <mesh position={[cx, -0.01, cz]} rotation-x={-Math.PI / 2} receiveShadow raycast={() => null}>
        <planeGeometry args={[SIDE * 2 * k, 13 * k]} />
        <shadowMaterial opacity={0.5} depthWrite={false} />
      </mesh>
      <Hearth color={GLOW[arena] ?? '#ff8a3c'} at={[cx, 2.2 * k, bounds.minZ - 0.4 * k]} reach={(bounds.maxZ - bounds.minZ) * 1.25} />
      <group name="table:middle" position={[cx, 0, cz]} />
    </>
  )
}

/** A room with real walls and furniture (design/arenas/real.py), which holds from every side. */
function Solid({ room, arena, bounds }: { room: SolidData; arena: string; bounds: Bounds }) {
  const [wide, deep] = [bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ]
  // the room grows until no bench or barrel stands on a seat
  const spots = useMemo(() => standing(room.mesh.getAttribute('position').array, room.head), [room])
  const { k, back } = useMemo(() => fitRoom(spots, wide, deep, CLEAR), [spots, wide, deep])
  const [cx, cz] = [(bounds.minX + bounds.maxX) / 2, (bounds.minZ + bounds.maxZ) / 2]
  return (
    <>
      <Sky arena={arena} />
      {/* a rug and the metal let into the floor are a little higher than the floor: all of it lies below the cards */}
      <SolidRoom room={room} arena={arena} position={[cx, -0.02 - 0.075 * k, bounds.minZ - back * k]} scale={k} table={[wide / 2 / k, back, back + deep / k]} />
      <mesh position={[cx, -0.01, cz]} rotation-x={-Math.PI / 2} receiveShadow raycast={() => null}>
        <planeGeometry args={[CLEAR.w * k, 13 * k]} />
        <shadowMaterial opacity={0.5} depthWrite={false} />
      </mesh>
      <Hearth color={GLOW[arena] ?? '#ff8a3c'} at={[cx, 2.2 * k, bounds.minZ - 0.4 * k]} reach={(bounds.maxZ - bounds.minZ) * 1.25} />
      <group name="table:middle" position={[cx, 0, cz]} />
    </>
  )
}

/** The room's own light on the cards: it flickers with the fire, flares with it, and takes a commander's colors. */
function Hearth({ color, at, reach }: { color: string; at: [number, number, number]; reach: number }) {
  const ref = useRef<PointLight>(null)
  const tinted = useSettings((s) => s.ui.cardTint)
  useFrame(() => {
    const l = ref.current
    if (!l) return
    const t = performance.now() / 1000
    const { flare, wash } = stirNow()
    const w = Math.max(...wash)
    l.color.set(color)
    if (w > 0) l.color.lerp(tint.setRGB(...wash), w)
    l.intensity = reach * reach * ((tinted ? 0.2 + (motionOn() ? 0.05 * Math.sin(t * 7.3) + 0.035 * Math.sin(t * 17.1 + 2) : 0) + 0.45 * flare : 0) + 0.25 * w)
  })
  return <pointLight ref={ref} position={at} distance={reach * 1.6} decay={2} />
}
const tint = new Color()
