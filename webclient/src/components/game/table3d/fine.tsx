/**
 * The high-detail 3D table (setting High detail): a lit felt table in a room, cards with an edge, badges that face the
 * viewer, players and the stack at the table. Everything here is drawn on demand like the rest of the table.
 */
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AdditiveBlending, CanvasTexture, Color, DoubleSide, ExtrudeGeometry, Object3D, Path, Quaternion, RepeatWrapping, ShapeGeometry, Shape, SRGBColorSpace, TextureLoader, Vector3, type BufferGeometry, type DirectionalLight, type Group, type HemisphereLight, type Mesh, type MeshBasicMaterial, type MeshStandardMaterial, type PerspectiveCamera, type PointLight, type Texture, type WebGLProgramParametersWithUniforms } from 'three'
import type { Card, Game, Player } from '../../../protocol/messages'
import { useHover } from '../../../lib/hover'
import { motionOn } from '../../../lib/fx/useFx'
import { frameUrl } from '../../../lib/frames'
import { useSeatLook } from '../../../lib/seatLook'
import { useSeatAvatar } from '../../../lib/seats'
import { momentNow, momentOf, startMoment, swell } from './moment'
import { running } from '../fx/runner'
import { useFine } from './useFine'
import { useTablesReady } from '../../CardImage'
import { DRAGGED, FLAT, useCursor, useLabel } from './parts'
import type { Bounds } from './seats'
import { acquireCardTexture, canvasTexture, cardTextureKey, releaseCardTexture } from './textures'

export { useFine }

/** how thick a card is, in table units */
export const THICK = 0.03
/** how long a dying card burns, in ms */
export const BURN_MS = 1500

/** The texture for a card, shared with every other card that has the same picture. */
export function useCardTexture(card: Card, sleeve = ''): Texture | null {
  const ready = useTablesReady()
  const invalidate = useThree((s) => s.invalidate)
  const most = useThree((s) => s.gl.capabilities.getMaxAnisotropy())
  const fine = useFine()
  const key = cardTextureKey(card, ready, sleeve)
  const [texture, setTexture] = useState<Texture | null>(null)
  useEffect(() => {
    // the card only seeds the text face of a new key, so it is not a dependency
    const entry = acquireCardTexture(key, card)
    // text on a card that lies at an angle stays sharp
    if (fine && entry.texture.anisotropy !== most) {
      entry.texture.anisotropy = most
      entry.texture.needsUpdate = true
    }
    setTexture(entry.texture)
    entry.listeners.add(invalidate)
    invalidate()
    return () => {
      entry.listeners.delete(invalidate)
      releaseCardTexture(key)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, invalidate, fine, most])
  return texture
}

// ---- shapes ----

function outline<T extends Path>(s: T, w: number, h: number, r: number): T {
  s.moveTo(-w + r, -h)
  s.lineTo(w - r, -h)
  s.absarc(w - r, -h + r, r, -Math.PI / 2, 0, false)
  s.lineTo(w, h - r)
  s.absarc(w - r, h - r, r, 0, Math.PI / 2, false)
  s.lineTo(-w + r, h)
  s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(-w, -h + r)
  s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

/** gives a flat shape texture coordinates over a box of this size */
function spread(g: BufferGeometry, w: number, h: number, middle: boolean) {
  const { position: p, uv } = g.attributes
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + (middle ? 0.5 : 0), p.getY(i) / h + (middle ? 0.5 : 0))
  return g
}

// every card of one size shares its shapes; a table has only a few sizes at a time
const shapes = new Map<string, { outline: Shape; face: BufferGeometry; body: BufferGeometry }>()
export function cardShape(w: number, h: number) {
  const key = `${w.toFixed(3)}|${h.toFixed(3)}`
  let made = shapes.get(key)
  if (!made) {
    const s = outline(new Shape(), w / 2, h / 2, w * 0.05)
    made = { outline: s, face: spread(new ShapeGeometry(s, 5), w, h, true), body: new ExtrudeGeometry(s, { depth: THICK, bevelEnabled: false, curveSegments: 5 }) }
    shapes.set(key, made)
  }
  return made
}

/** The card's edge, under its face. */
/** marks the face of a card, whose corners say where it is on screen (full/layer.tsx) */
export const FACE = { face: true }
export function CardBody({ w, h }: { w: number; h: number }) {
  return (
    <mesh geometry={cardShape(w, h).body} position-z={-THICK - 0.002} castShadow receiveShadow raycast={() => null}>
      <meshStandardMaterial color="#cfc8b8" roughness={0.8} />
    </mesh>
  )
}

// ---- the table and the room ----

type Style = { felt: string; wood: [string, string]; lamp: string; sky: string; room: string }
const TAVERN: Style = { felt: '#1f4a38', wood: ['#5b351b', '#1f0f05'], lamp: '#ffe2ba', sky: '#fff0d8', room: 'coffee' }
const ARCANE: Style = { felt: '#2b2350', wood: ['#2c2340', '#0b0716'], lamp: '#f0e8ff', sky: '#e6e0ff', room: 'nebula' }
const KEEP: Style = { felt: '#3f444c', wood: ['#3a3632', '#12100e'], lamp: '#fff0d8', sky: '#e2ebf5', room: 'island' }
/** each room has a table that belongs in it */
const TABLES: Record<string, Style> = {
  manor: { felt: '#4a1a20', wood: ['#4a2614', '#160904'], lamp: '#ffd2a0', sky: '#ffe2c4', room: 'manor' },
  foundry: { felt: '#2c3540', wood: ['#7a3d1e', '#2a1208'], lamp: '#ffe0c0', sky: '#cfe0ff', room: 'foundry' },
  grove: { felt: '#2c4430', wood: ['#4d3a22', '#1a1208'], lamp: '#e2ffd8', sky: '#d2f0dc', room: 'grove' },
  icehall: { felt: '#29435c', wood: ['#5a6c80', '#1c2836'], lamp: '#dceeff', sky: '#c4dfff', room: 'icehall' },
  lavahall: { felt: '#3a2622', wood: ['#33241e', '#100805'], lamp: '#ffc89a', sky: '#ffd0b4', room: 'lavahall' },
  skytemple: { felt: '#4a3d5e', wood: ['#b9a48c', '#6d5a48'], lamp: '#ffdcb4', sky: '#e8d8ff', room: 'skytemple' },
  library: { felt: '#17383c', wood: ['#4a2f1c', '#150b05'], lamp: '#ffd8a6', sky: '#dfe4ff', room: 'library' },
  sunken: { felt: '#1b4a4c', wood: ['#3c5c58', '#0e1f1f'], lamp: '#d2fff6', sky: '#a8f0ea', room: 'sunken' },
  graveyard: { felt: '#2c3236', wood: ['#3a3d40', '#111315'], lamp: '#dfe8ff', sky: '#c8d8f4', room: 'graveyard' },
  desert: { felt: '#6a4a2e', wood: ['#94683e', '#38220f'], lamp: '#ffcf96', sky: '#ffe0c4', room: 'desert' },
  blackspire: { felt: '#33211f', wood: ['#2c2422', '#0c0706'], lamp: '#ffc4a0', sky: '#ffc8b0', room: 'blackspire' },
  winterhold: { felt: '#2c3a4a', wood: ['#54402c', '#1a120b'], lamp: '#ffe0bc', sky: '#cfe0f6', room: 'winterhold' },
  hoard: { felt: '#4a3418', wood: ['#6a4a22', '#1f1206'], lamp: '#ffdf9c', sky: '#ffe6bc', room: 'hoard' },
  tavern: { felt: '#3a4a2c', wood: ['#6a4222', '#221208'], lamp: '#ffd8a4', sky: '#ffe4c4', room: 'tavern' },
  sanctum: { felt: '#2e2650', wood: ['#4a3a5c', '#140e1f'], lamp: '#f0e4ff', sky: '#dcd0ff', room: 'sanctum' },
  colosseum: { felt: '#5a3a22', wood: ['#8a6844', '#2c1a0c'], lamp: '#ffe0b0', sky: '#e8d4c8', room: 'colosseum' },
  stardeck: { felt: '#1c2a33', wood: ['#5b6670', '#141a20'], lamp: '#d8f2ff', sky: '#bfe6ff', room: 'stardeck' },
  skyline: { felt: '#26283a', wood: ['#5a5566', '#17161f'], lamp: '#ffe0bc', sky: '#c8c4ff', room: 'skyline' },
  shrine: { felt: '#2a1a22', wood: ['#5a2018', '#160807'], lamp: '#ffd9bc', sky: '#c2ccf4', room: 'shrine' },
  galleon: { felt: '#1d3444', wood: ['#5e3c22', '#1c0f07'], lamp: '#ffd6a0', sky: '#c6d8f4', room: 'galleon' },
}
/** The table follows the background chosen for the board; plain felt stands in a tavern. */
export function tableStyle(arena: string): Style {
  if (TABLES[arena]) return TABLES[arena]
  const style = ['nebula', 'galaxy', 'abstract'].includes(arena) ? ARCANE : ['felt', 'coffee', ''].includes(arena) ? TAVERN : KEEP
  return arena && arena !== 'felt' ? { ...style, room: arena } : style
}

function speckle(g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`
    g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5)
  }
}

export function Room({ bounds, style }: { bounds: Bounds; style: Style }) {
  const cx = (bounds.minX + bounds.maxX) / 2
  const cz = (bounds.minZ + bounds.maxZ) / 2
  const w = (bounds.maxX - bounds.minX) / 2 + 1.6
  const h = (bounds.maxZ - bounds.minZ) / 2 + 1.2
  const made = useMemo(() => {
    const felt = canvasTexture((g, cw, ch) => {
      g.fillStyle = style.felt
      g.fillRect(0, 0, cw, ch)
      speckle(g, cw, ch, 60000, 0.07)
    }, 1024, 1024)
    const wood = canvasTexture((g, cw, ch) => {
      g.fillStyle = style.wood[0]
      g.fillRect(0, 0, cw, ch)
      g.strokeStyle = style.wood[1]
      for (let i = 0; i < 240; i++) {
        const y = Math.random() * ch
        const s = Math.random() * 9
        g.globalAlpha = 0.05 + Math.random() * 0.2
        g.lineWidth = 0.5 + Math.random() * 2
        g.beginPath()
        for (let x = 0; x <= cw; x += 32) g.lineTo(x, y + Math.sin(x / 130 + s) * 5)
        g.stroke()
      }
    }, 1024, 256)
    // the lamp's pool of light: the felt darkens towards the rim
    const pool = canvasTexture((g, cw, ch) => {
      const q = g.createRadialGradient(cw / 2, ch / 2, cw * 0.2, cw / 2, ch / 2, cw * 0.72)
      q.addColorStop(0, '#0000')
      q.addColorStop(1, '#000b')
      g.fillStyle = q
      g.fillRect(0, 0, cw, ch)
    }, 256, 256)
    for (const t of [felt, wood]) t.wrapS = t.wrapT = RepeatWrapping
    const top = spread(new ShapeGeometry(outline(new Shape(), w, h, 1.6), 10), 7, 7, false)
    const shade = spread(new ShapeGeometry(outline(new Shape(), w, h, 1.6), 10), w * 2, h * 2, true)
    const ring = outline(new Shape(), w + 0.95, h + 0.95, 2.3)
    ring.holes.push(outline(new Path(), w, h, 1.6))
    const rim = spread(new ExtrudeGeometry(ring, { depth: 0.4, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 4, curveSegments: 12 }), 6, 3, false)
    return { felt, wood, pool, top, shade, rim }
  }, [style, w, h])
  useEffect(() => () => Object.values(made).forEach((x) => x.dispose()), [made])
  return (
    <>
      <group position={[cx, 0, cz]} rotation-x={FLAT}>
        <mesh geometry={made.top} position-z={-0.012} receiveShadow>
          <meshStandardMaterial map={made.felt} roughness={0.95} />
        </mesh>
        <mesh geometry={made.shade} position-z={-0.006} raycast={() => null}>
          <meshBasicMaterial map={made.pool} transparent depthWrite={false} />
        </mesh>
        <mesh geometry={made.rim} position-z={-0.25} castShadow receiveShadow raycast={() => null}>
          <meshStandardMaterial map={made.wood} roughness={0.42} metalness={0.05} />
        </mesh>
      </group>
      <group name="table:middle" position={[cx, 0, cz]} />
    </>
  )
}

/** where a card burns now, for the one light all of them share (another light would build every material again) */
const fire = { at: new Vector3(), until: 0 }

/** The lamp over the table, which dims while creatures fight so that they stand out. */
export function Lamp({ bounds, style, fight }: { bounds: Bounds; style: Style; fight: boolean }) {
  const key = useRef<DirectionalLight>(null)
  const sky = useRef<HemisphereLight>(null)
  const glow = useRef<PointLight>(null)
  const invalidate = useThree((s) => s.invalidate)
  const cx = (bounds.minX + bounds.maxX) / 2
  const cz = (bounds.minZ + bounds.maxZ) / 2
  const reach = Math.hypot(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ) / 2 + 2
  const aim = useMemo(() => new Object3D(), [])
  useEffect(() => {
    aim.position.set(cx, 0, cz)
    aim.updateMatrixWorld()
    key.current?.shadow.camera.updateProjectionMatrix()
    invalidate()
  }, [aim, cx, cz, reach, fight, invalidate])
  useFrame((_, delta) => {
    if (!key.current || !sky.current || !glow.current) return
    const t = motionOn() ? 1 - Math.exp(-Math.min(delta, 0.05) * 5) : 1
    const big = momentNow()
    const dark = big && big.u > 0 && big.u < 0.7 ? 0.4 : 1
    const toKey = (fight ? 1.0 : 2.1) * dark
    const toSky = (fight ? 0.6 : 1.25) * dark
    key.current.intensity += (toKey - key.current.intensity) * t
    sky.current.intensity += (toSky - sky.current.intensity) * t
    if (Math.abs(toKey - key.current.intensity) > 0.01) invalidate()
    const now = performance.now()
    const burns = now < fire.until
    glow.current.position.copy(fire.at)
    glow.current.intensity = burns ? 26 + Math.sin(now / 47) * 6 + Math.sin(now / 131) * 7 : 0
  })
  return (
    <>
      <hemisphereLight ref={sky} args={[style.sky, '#1a2430', 1.25]} />
      <directionalLight ref={key} color={style.lamp} intensity={2.1} position={[cx - reach * 0.35, reach * 1.3, cz + reach * 0.3]} target={aim} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.02} shadow-radius={4}>
        <orthographicCamera attach="shadow-camera" args={[-reach, reach, reach, -reach, 1, reach * 3.2]} />
      </directionalLight>
      <pointLight ref={glow} color="#ff7a2a" intensity={0} distance={8} decay={1.5} />
    </>
  )
}

/** A big effect lights the table in its color and sends a ring over the felt (moment.ts). */
export function BigMoment({ bounds }: { bounds: Bounds }) {
  const light = useRef<PointLight>(null)
  const ring = useRef<Mesh>(null)
  const invalidate = useThree((s) => s.invalidate)
  const cx = (bounds.minX + bounds.maxX) / 2
  const cz = (bounds.minZ + bounds.maxZ) / 2
  const reach = Math.hypot(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ) / 2
  useEffect(() => {
    running.table = (beat, start, k) => {
      const moment = momentOf(beat)
      if (!moment || !motionOn()) return
      startMoment(moment, start, k)
      invalidate()
    }
    return () => void (running.table = null)
  }, [invalidate])
  useFrame(() => {
    const at = momentNow()
    const l = light.current
    const r = ring.current
    if (!l || !r) return
    const s = at ? swell(at.u) : 0
    l.intensity = s * 85
    r.visible = !!at && at.u > 0
    if (!at) return
    l.color.set(at.moment.color)
    const m = r.material as MeshBasicMaterial
    m.color.set(at.moment.color)
    m.opacity = s * 0.5
    r.scale.setScalar(0.5 + reach * (1 - (1 - at.u) ** 2.2))
    invalidate()
  })
  return (
    <>
      {/* always there, dark: a light that comes and goes would build every material again */}
      <pointLight ref={light} position={[cx, 4.5, cz]} intensity={0} distance={reach * 2.2} decay={1.4} />
      <mesh ref={ring} rotation-x={FLAT} position={[cx, 0.016, cz]} visible={false} raycast={() => null}>
        <ringGeometry args={[0.965, 1, 96]} />
        <meshBasicMaterial transparent opacity={0} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  )
}

// ---- things that face the viewer ----

const parentTurn = new Quaternion()
/** turns a group to the camera, whatever it rides on */
export function useFacing() {
  const ref = useRef<Group>(null)
  useFrame(({ camera }) => {
    const g = ref.current
    if (g?.parent) g.quaternion.copy(g.parent.getWorldQuaternion(parentTurn).invert()).multiply(camera.quaternion)
  })
  return ref
}

const spot = new Vector3()
/** A small badge that always faces the viewer and never gets smaller on screen than can be read. */
export function Chip({ text, x, z, h, border = '#e9c566', fg = '#fff' }: { text: string; x: number; z: number; h: number; border?: string; fg?: string }) {
  const w = h * Math.max(1.15, 0.62 * text.length + 0.35)
  const texture = useLabel([text], '#10141af2', fg, border, Math.round((w / h) * 72), 72)
  const ref = useFacing()
  const mesh = useRef<Mesh>(null)
  useFrame(({ camera, size }) => {
    const m = mesh.current
    if (!m || !ref.current) return
    const px = (h * size.height) / (2 * Math.tan((((camera as PerspectiveCamera).fov ?? 40) * Math.PI) / 360) * camera.position.distanceTo(ref.current.getWorldPosition(spot)))
    m.scale.setScalar(Math.min(1.7, Math.max(1, 17 / px)))
  })
  return (
    <group ref={ref} position={[x, h * 0.55, z]}>
      <mesh ref={mesh} raycast={() => null}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}

const KIND: Record<string, string> = { '+1/+1': '#2f9e58', '-1/-1': '#a3324a', loyalty: '#c98a1e', charge: '#3f7fd0', time: '#7a5bc0', poison: '#5f8f2a' }
export function beadColor(name: string): string {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return KIND[name.toLowerCase()] ?? `#${new Color().setHSL((hash % 360) / 360, 0.5, 0.42).getHexString()}`
}

function Bead({ count, color, x, z, size }: { count: string; color: string; x: number; z: number; size: number }) {
  const texture = useMemo(
    () =>
      canvasTexture((g) => {
        const q = g.createRadialGradient(46, 38, 6, 64, 64, 62)
        q.addColorStop(0, '#fff')
        q.addColorStop(0.25, color)
        q.addColorStop(1, '#0b1014')
        g.fillStyle = q
        g.beginPath()
        g.arc(64, 64, 61, 0, 7)
        g.fill()
        g.lineWidth = 6
        g.strokeStyle = '#ffffffcc'
        g.stroke()
        g.font = `800 ${count.length > 2 ? 46 : 68}px "Xm Text", sans-serif`
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.lineWidth = 10
        g.strokeStyle = '#000b'
        g.strokeText(count, 64, 69)
        g.fillStyle = '#fff'
        g.fillText(count, 64, 69)
      }, 128, 128),
    [count, color],
  )
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh position={[x, 0.007, z]} rotation-x={FLAT} raycast={() => null}>
      <circleGeometry args={[size / 2, 24]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  )
}

/** The counters of a card as glass beads on its picture, so its name, rules and power stay readable. */
export function Beads({ counters, w, h }: { counters: Card['counters']; w: number; h: number }) {
  const size = w * 0.27
  const more = counters.length > 3
  return (
    <>
      {counters.slice(0, more ? 2 : 3).map((c, i) => (
        <Bead key={c.name} count={String(c.count)} color={beadColor(c.name)} x={-w * 0.31 + i * size * 1.08} z={-h * 0.27} size={size} />
      ))}
      {more && <Bead count={`+${counters.length - 2}`} color="#4a5058" x={-w * 0.31 + 2 * size * 1.08} z={-h * 0.27} size={size} />}
    </>
  )
}

/** The ornate frame of a milestone round a portrait, behind it: the life, the name and the ring of a target stay on top. */
function PortraitFrame({ url, dim }: { url: string; dim: boolean }) {
  const [map, setMap] = useState<Texture | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    let made: Texture | null = null
    let gone = false
    new TextureLoader().load(url, (t) => {
      if (gone) return t.dispose()
      t.colorSpace = SRGBColorSpace
      setMap((made = t))
      invalidate()
    })
    return () => {
      gone = true
      setMap(null)
      made?.dispose()
    }
  }, [url, invalidate])
  // the hole in the picture, 84 of its 144 half pixels, meets the outer ring of the portrait, whose middle is a little up
  return map && (
    <mesh name="portrait-frame" position={[0, 0.195, -0.01]} raycast={() => null}>
      <planeGeometry args={[2.86, 2.86]} />
      <meshBasicMaterial map={map} color={dim ? '#555' : '#fff'} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

/** A player at the table: their picture in a ring of life, standing at the edge. It is also what you click to target them. */
export function Portrait({ player, life, coming, dealt, x, z, border, onClick }: { /** the most combat damage one commander has dealt them, of the 21 that kill */ dealt: number; player: Player; /** what they have now: the old total until a strike lands */ life: number; /** combat damage on its way to them */ coming: number; x: number; z: number; border: string; onClick?: () => void }) {
  const src = useSeatAvatar()(player)
  const frame = frameUrl(useSeatLook()(player).look.frame)
  const invalidate = useThree((s) => s.invalidate)
  const cursor = useCursor()
  const ref = useFacing()
  // the ring is full at the most life this player had
  const most = useRef(20)
  most.current = Math.max(most.current, life)
  const texture = useMemo(() => canvasTexture(() => undefined, 512, 600), [])
  useEffect(() => () => texture.dispose(), [texture])
  const { name, left } = player
  // poison, energy and the like, which the folded panel would show
  const extra = [...(dealt ? [`Cmdr ${dealt}/21`] : []), ...player.counters.map((c) => `${c.count} ${c.name}`)].join(' · ')
  useEffect(() => {
    let alive = true
    const img = new Image()
    const paint = () => {
      const g = (texture.image as HTMLCanvasElement).getContext('2d')
      if (!alive || !g) return
      const part = Math.max(0, Math.min(1, life / most.current))
      g.clearRect(0, 0, 512, 600)
      g.save()
      g.beginPath()
      g.arc(256, 246, 196, 0, 7)
      g.fillStyle = '#182028'
      g.fill()
      g.clip()
      if (left) g.filter = 'grayscale(1) brightness(.5)'
      if (img.complete && img.width) g.drawImage(img, 60, 50, 392, 392)
      g.restore()
      g.lineWidth = 40
      g.strokeStyle = '#0b0e12'
      g.beginPath()
      g.arc(256, 246, 214, 0, 7)
      g.stroke()
      g.lineWidth = 7
      g.strokeStyle = border
      g.beginPath()
      g.arc(256, 246, 236, 0, 7)
      g.stroke()
      g.lineWidth = 22
      g.lineCap = 'round'
      g.strokeStyle = part > 0.4 ? '#58c98b' : part > 0.2 ? '#e8b04a' : '#ee5151'
      g.beginPath()
      g.arc(256, 246, 212, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * part)
      if (part > 0 && !left) g.stroke()
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const box = (y: number, w: number, h: number) => {
        g.fillStyle = '#0b0e12f0'
        g.beginPath()
        g.roundRect(256 - w / 2, y, w, h, 30)
        g.fill()
      }
      box(360, 230, 126)
      g.fillStyle = '#fff'
      g.font = '700 104px "Xm Text", sans-serif'
      g.fillText(left ? 'Out' : String(life), 256, 428, 210)
      if (coming > 0 && !left) {
        g.fillStyle = coming >= life ? '#d32626' : '#6d231c'
        g.beginPath()
        g.roundRect(334, 214, 176, 132, 32)
        g.fill()
        g.fillStyle = '#fff'
        g.font = '700 104px "Xm Text", sans-serif'
        g.fillText(`−${coming}`, 422, 286, 156)
      }
      box(500, 480, 92)
      g.fillStyle = '#e8e6df'
      g.font = '600 62px "Xm Text", sans-serif'
      g.fillText(name, 256, 549, 440)
      if (extra) {
        box(0, 480, 76)
        g.fillStyle = dealt >= 18 ? '#ff8d8d' : dealt ? '#f3d68a' : '#bfe58a'
        g.font = '700 52px "Xm Text", sans-serif'
        g.fillText(extra, 256, 41, 450)
      }
      texture.needsUpdate = true
      invalidate()
    }
    img.onload = paint
    img.src = src
    paint()
    return () => void (alive = false)
  }, [texture, src, name, life, coming, left, extra, dealt, border, invalidate])
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.09} castShadow raycast={() => null}>
        <cylinderGeometry args={[0.5, 0.62, 0.16, 28]} />
        <meshStandardMaterial color="#8a6420" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* clear of its foot, so the name shows from any side */}
      <group ref={ref} position-y={1.27} scale={frame ? 0.9 : 1}>
        {frame && <PortraitFrame url={frame} dim={left} />}
        <mesh
          name={player.id}
          onClick={onClick ? (e) => (e.stopPropagation(), e.delta < DRAGGED && onClick()) : undefined}
          onPointerOver={onClick ? () => cursor(true) : undefined}
          onPointerOut={onClick ? () => cursor(false) : undefined}
        >
          <planeGeometry args={[1.85, 2.17]} />
          <meshBasicMaterial map={texture} transparent toneMapped={false} alphaTest={0.05} />
        </mesh>
      </group>
    </group>
  )
}

/** how far each waiting card stands behind the one before it: up by its title, so every name can be read */
const STEP = { x: -0.3, y: 0.43, z: -0.14 }

function StackCard({ card, k, up }: { card: Card; /** 0 resolves next */ k: number; up: boolean }) {
  // an ability shows the card it comes from
  const texture = useCardTexture(card.source ?? card)
  const [W, H] = [2.6, 2.6 * 1.4]
  const over = (on: boolean) => useHover.getState().setHover(on ? card.id : null)
  return (
    <group position={[STEP.x * k, STEP.y * k, STEP.z * k + (up && k ? 0.1 : 0)]}>
      <mesh position-z={-0.006} geometry={frameShape(W, H, k ? 0.035 : 0.075)} raycast={() => null}>
        <meshBasicMaterial color={k ? (up ? '#e9c566' : '#1b1712') : '#ffd877'} toneMapped={false} />
      </mesh>
      <mesh geometry={cardShape(W, H).face} onPointerOver={(e) => (e.stopPropagation(), over(true))} onPointerOut={() => over(false)}>
        <meshBasicMaterial key={texture?.uuid ?? 'none'} map={texture} color={k && !up ? ['#fff', '#c9c5bd', '#aaa69f', '#8d8a84', '#77746f'][k] : '#fff'} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** soft pictures the stack needs: a dark cloud behind it, a glow, and light that thins out upward */
const soft = new Map<string, CanvasTexture>()
function softPicture(kind: 'cloud' | 'beam') {
  let made = soft.get(kind)
  if (!made) {
    const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 })
    const g = c.getContext('2d')!
    const fill = kind === 'cloud' ? g.createRadialGradient(64, 64, 8, 64, 64, 64) : g.createLinearGradient(0, 128, 0, 0)
    for (const [at, a] of kind === 'cloud' ? [[0, 0.95], [0.55, 0.62], [1, 0]] : [[0, 0.75], [0.3, 0.28], [1, 0]]) fill.addColorStop(at, `rgba(255,255,255,${a})`)
    g.fillStyle = fill
    g.fillRect(0, 0, 128, 128)
    soft.set(kind, (made = new CanvasTexture(c)))
  }
  return made
}

/** The spells and abilities that wait: the next to resolve in front in a gold frame, the rest behind it with their names in sight, over a lit ring. */
export function FloatingStack({ stack, x, z }: { stack: Game['stack']; x: number; z: number }) {
  const ref = useFacing()
  // seen from above with four players the table fills the view: the pile comes in as far as its right edge would be cut off
  useFrame(({ camera }) => {
    const g = ref.current
    if (!g?.parent) return
    g.position.set(0, 2.35, 0)
    const at = g.parent.localToWorld(spot.copy(g.position)).applyMatrix4(camera.matrixWorldInverse)
    const m = camera.projectionMatrix.elements
    const over = at.x + 1.4 + (at.z * (0.985 + m[8])) / m[0]
    if (over > 0) g.position.addScaledVector(spot.setFromMatrixColumn(camera.matrixWorld, 0), -over)
  })
  const hover = useHover((s) => s.cardId)
  // the state lists the entry that resolves next first
  const shown = stack.slice(0, 5)
  if (!shown.length) return null
  const more = stack.length - shown.length
  return (
    <group position={[x, 0, z]}>
      {[1.45, 1.2].map((r, i) => (
        <mesh key={r} rotation-x={FLAT} position-y={0.03} raycast={() => null}>
          <torusGeometry args={[r, i ? 0.012 : 0.03, 8, 72]} />
          <meshBasicMaterial color="#e9c566" transparent opacity={i ? 0.5 : 0.9} toneMapped={false} />
        </mesh>
      ))}
      <mesh position-y={0.75} raycast={() => null}>
        <cylinderGeometry args={[1.6, 1.42, 1.5, 48, 1, true]} />
        <meshBasicMaterial map={softPicture('beam')} color="#ffcf6b" transparent opacity={0.55} depthWrite={false} side={DoubleSide} blending={AdditiveBlending} toneMapped={false} />
      </mesh>
      <group ref={ref} position-y={2.35}>
        <mesh position={[(STEP.x * (shown.length - 1)) / 2, (STEP.y * (shown.length - 1)) / 2, STEP.z * shown.length - 0.1]} raycast={() => null}>
          <planeGeometry args={[5.4, 6.2 + STEP.y * shown.length]} />
          <meshBasicMaterial map={softPicture('cloud')} color="#0a0705" transparent opacity={0.8} depthWrite={false} toneMapped={false} />
        </mesh>
        {shown.map((card, k) => (
          <StackCard key={card.id} card={card} k={k} up={hover === card.id} />
        ))}
        {/* under the front card, and along with it; its right end stays within the card's, or it runs off the view */}
        <group position={[-0.9, -2.3, 0.05]}>
          {stack.length > 1 && <Chip text={more ? `${stack.length} waiting, 5 shown` : `${stack.length} on the stack`} x={0} z={0} h={0.42} />}
        </group>
      </group>
    </group>
  )
}

/** the frame of the active seat: a band around the battlefield, since the felt inside it is see-through */
const frames = new Map<string, BufferGeometry>()
export function frameShape(w: number, h: number, wide = 0.09) {
  const key = `${w}|${h}|${wide}`
  let made = frames.get(key)
  if (!made) {
    const s = outline(new Shape(), w / 2 + wide, h / 2 + wide, 0.21 + wide)
    s.holes.push(outline(new Path(), w / 2, h / 2, 0.22))
    frames.set(key, (made = new ShapeGeometry(s, 6)))
  }
  return made
}

// ---- a card that dies ----

/** Makes a card's material burn away from its lower edge; `burn` goes from 0 to 1. */
function burning(burn: { value: number }, cold: boolean) {
  return (sh: WebGLProgramParametersWithUniforms) => {
    sh.uniforms.burn = burn
    sh.uniforms.ember = { value: new Color(cold ? '#5f9dff' : '#ff5a12') }
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = uv;')
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vB; uniform float burn; uniform vec3 ember;
float bh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
float be = .55*vB.y + .3*bn(vB*7.) + .15*bn(vB*26.) - burn*1.15 + .08; if (be < 0.) discard;
diffuseColor.rgb *= smoothstep(.0,.2,be);`,
      )
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb += ember*3.2*(1.-smoothstep(.0,.07,be));')
  }
}

/** The face of a dying card, which burns away; into exile it burns with a cold light. */
export function BurningFace({ texture, w, h, cold }: { texture: Texture | null; w: number; h: number; cold: boolean }) {
  const start = useRef(performance.now())
  const invalidate = useThree((s) => s.invalidate)
  const burn = useMemo(() => ({ value: 0 }), [])
  const compile = useMemo(() => burning(burn, cold), [burn, cold])
  const mat = useRef<MeshStandardMaterial>(null)
  const at = useRef<Mesh>(null)
  useFrame(() => {
    const u = Math.min(1, (performance.now() - start.current) / BURN_MS)
    burn.value = u
    const p = at.current
    if (!p) return
    p.getWorldPosition(fire.at)
    fire.at.y += 0.9
    if (!cold) fire.until = performance.now() + (u < 0.95 ? 80 : 0)
    if (u < 1) invalidate()
  })
  useEffect(() => invalidate(), [invalidate])
  return (
    <>
      <mesh ref={at} userData={FACE} geometry={cardShape(w, h).face} raycast={() => null}>
        <meshStandardMaterial ref={mat} key={texture?.uuid ?? 'none'} map={texture} roughness={0.7} side={DoubleSide} onBeforeCompile={compile} customProgramCacheKey={() => 'burning'} />
      </mesh>
    </>
  )
}
