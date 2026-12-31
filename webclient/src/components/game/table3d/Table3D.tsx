import { light, useFoil } from '../../../lib/foil'
import { arenaUrl, isRoom } from '../../../lib/looks'
import { matLives, paintMat } from '../../../lib/liveMat'
import { matsRest } from '../LiveMat'
import { useFate } from '../../../lib/combatForecast'
import { useSeatLook } from '../../../lib/seatLook'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { create } from 'zustand'
import CameraControls from 'camera-controls'
import { memo, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { AdditiveBlending, RepeatWrapping, Box3, DoubleSide, Matrix4, MeshBasicMaterial, type MeshStandardMaterial, Plane, Quaternion, Raycaster, Sphere, Spherical, Vector2, Vector3, Vector4, type EventDispatcher, type Group, type Mesh, type Object3D, type PerspectiveCamera, type Texture } from 'three'
import type { Card, Player, Prompt, Toy } from '../../../protocol/messages'
import { useHover } from '../../../lib/hover'
import { CARD_CRACKS, woundLevel } from '../../../lib/shield'
import { nudgeOffset, useNudge } from '../../../lib/fx/nudge'
import { useSettings } from '../../../lib/useSettings'
import { useUi } from '../../../lib/useUi'
import { knownHand } from '../../../lib/knownHand'
import { useStore } from '../../../state/store'
import { toysOf } from '../../../lib/toys'
import { useReducedMotion } from '../../../lib/useReducedMotion'
import { ptShift, useRest, type Highlight } from '../../CardTile'
import { placedAs, usePaying } from '../../../lib/autoTap'
import { cardInteraction, combatSets, playerIsTargetable, type Interaction } from '../interaction'
import { motionOn, useFx } from '../../../lib/fx/useFx'
import { ease, useGlide, useLift, useTurnOver, type Pose } from './motion'
import type { Layout } from '../../../layout/battlefield'
import { AREA_W, FINE_STRIPS, fineWidth, STRIP_D, areaD, areaW, cardPose, centerRows, coveredCards, spreadPile, turnPiles, layoutSeat, seatBounds, seatOrder, seatPose, tableBounds, type Bounds, type SeatPose } from './seats'
import { useTableArena } from '../../../lib/tableArena'
import { Stage, inRoom, roomTilt } from './stage'
import type { Pokes } from './poke'
import { LEAN, fitBox, keepCamera, keptCamera, followSeat, useCamera, viewAngle, type View } from './camera'
import { clampSpot, useArrange, type Spot } from './arrange'
import { Arrows } from './Arrows'
import { shapeOf } from './diceShapes'
import { ToyBar, ToyPiece, ToyTable } from './Toys'
import { matTexture, canvasTexture, drawHourglass, drawZoneMark, textureKeys } from './textures'
import { DRAGGED, FLAT, Label, PileSign, ZoneLabel, useCursor, useHeldCamera } from './parts'
import { HandFan } from './HandFan'
import { Overscan, useMetal, useView } from './view'
import { FAN_TOP, fightSpots } from './fan'
import { commanderDamage } from '../../../lib/fx/diff'
import { AboveIcon, HandIcon, LampIcon, LockIcon, LandIcon, OrbitIcon, PlayersIcon, SeatIcon, SwordIcon } from '../../icons'
import { optionIds } from '../interaction'
import { opponentUnder, setProjector } from '../fx/where'
import { sinkAfter } from '../fx/table'
import { dragLeave, dragOver, drop, useDropHint } from '../handDrop'
import { TURN_S } from '../fx/transform'
import { inDamage, incoming } from '../../../lib/fx/combat'
import { exileZoneOf } from '../../../lib/exileZone'
import { dragged, pressAhead, pressCard, sendAttackers } from '../declare'
import { momentNow, swell } from './moment'
import { FullLayer } from './full/layer'
import { BURN_MS, FACE, Beads, BigMoment, BurningFace, CardBody, Chip, FloatingStack, Lamp, Portrait, Room, THICK, cardShape, frameShape, tableStyle, useCardTexture, useFine } from './fine'

const HL: Record<NonNullable<Highlight>, string> = { playable: '#4fc07f', target: '#ee6464', pay: '#e8b04a', select: '#4f97e8', weak: '#8a8f96' }
const ATTACK = '#ee6464'
const BLOCK = '#4f97e8'
/** hand cards stand up from the table by this much, facing their owner */
const HAND_TILT = 0.75
const PILE_W = 0.9
const HAND_W = 1.0
/** the height of a standing hand card's centre */
const HAND_Y = ((HAND_W * 1.4) / 2) * Math.sin(HAND_TILT) + 0.01

/** The playmat a player chose, over the felt of their side. */
function Mat({ id, w, h }: { id: string; w: number; h: number }) {
  const invalidate = useThree((s) => s.invalidate)
  const lives = useSettings((s) => s.ui.livingMats && s.ui.animations) && matLives(id)
  return (
    <>
    {lives && <MatLife id={id} w={w} h={h} />}
    <mesh rotation-x={FLAT} position-y={0.012} raycast={() => null}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial key={id} map={matTexture(id, invalidate)} transparent opacity={0.6} toneMapped={false} />
    </mesh>
    </>
  )
}

/** The moving part of a mat, a second picture just over it. */
function MatLife({ id, w, h }: { id: string; w: number; h: number }) {
  const invalidate = useThree((s) => s.invalidate)
  const texture = useMemo(() => canvasTexture(() => undefined, 640, Math.round((640 * h) / w)), [w, h])
  useEffect(() => () => texture.dispose(), [texture])
  useEffect(() => {
    let t = 0
    const canvas = texture.image as HTMLCanvasElement
    const g = canvas.getContext('2d')
    // fewer frames than the flat board: each one draws the whole table again
    const timer = setInterval(() => {
      if (!g || matsRest()) return
      t += 0.1
      paintMat(g, id, canvas.width, canvas.height, t)
      texture.needsUpdate = true
      invalidate()
    }, 100)
    return () => clearInterval(timer)
  }, [id, texture, invalidate])
  return (
    <mesh rotation-x={FLAT} position-y={0.014} raycast={() => null}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

let sheen: Texture | null = null
/** The light over a foil card: one picture for all of them, which slides with the camera and the pointer. */
function Sheen({ w, h, fine }: { w: number; h: number; fine: boolean }) {
  sheen ??= canvasTexture((ctx, cw, ch) => {
    // a band from corner to corner that goes on at every edge of the picture, or its edge would run over the card as it slides
    const far = 2 / (1 / cw ** 2 + 1 / ch ** 2)
    const g = ctx.createLinearGradient(0, 0, far / cw, far / ch)
    const band = ['#ff8a7a00', '#ffd76a66', '#7affa866', '#6ac8ff66', '#d58aff66', '#d58aff00']
    for (const turn of [0, 1]) band.forEach((c, i) => g.addColorStop((turn + 0.24 + i * 0.104) / 2, c))
    ctx.fillStyle = g
    ctx.fillRect(0, 0, cw, ch)
  })
  sheen.wrapS = sheen.wrapT = RepeatWrapping
  useFrame(({ camera }) => sheen?.offset.set(light.x * 0.8 + camera.position.x * 0.04, camera.position.z * 0.02 + light.y * 0.3))
  return (
    <mesh position-y={0.0025} rotation-x={FLAT} raycast={() => null}>
      {fine ? <primitive object={cardShape(w, h).face} attach="geometry" dispose={null} /> : <planeGeometry args={[w, h]} />}
      {/* pulled forward in depth, or from far above it would flicker through the card */}
      <meshBasicMaterial map={sheen} transparent opacity={0.42} blending={AdditiveBlending} depthWrite={false} toneMapped={false} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-4} />
    </mesh>
  )
}

const gleams = new Map<string, Texture>()
/** seconds from one gleam to the next, and how long it takes to cross the card */
const [GLEAM_EVERY, GLEAM_TAKES] = [7, 2]
/** A creature that cannot be targeted or destroyed: now and then a narrow light crosses it, as on the flat board. One picture for all of a kind, so they gleam together. */
function Gleam({ kind, w, h }: { kind: string; w: number; h: number }) {
  const invalidate = useThree((s) => s.invalidate)
  if (!gleams.has(kind)) {
    const texture = canvasTexture((ctx, cw, ch) => {
      const g = ctx.createLinearGradient(0, ch * 0.42, cw, ch * 0.58)
      const [from, mid, to] = kind === 'hexproof' ? ['#8fe6c800', '#a6dfe0b0', '#b9d8ff00'] : ['#fff1c000', '#fff1c0b8', '#fff1c000']
      ;[[0.4, from], [0.5, mid], [0.6, to]].forEach(([at, c]) => g.addColorStop(at as number, c as string))
      ctx.fillStyle = g
      ctx.fillRect(0, 0, cw, ch)
    })
    texture.offset.x = 1
    gleams.set(kind, texture)
  }
  const texture = gleams.get(kind)!
  const still = useReducedMotion()
  // the table is drawn on demand: ask for pictures only while the light crosses
  useEffect(() => {
    if (still) return
    const timer = setInterval(() => {
      const t = ((performance.now() / 1000 + (kind === 'hexproof' ? 0 : 2.5)) % GLEAM_EVERY) / GLEAM_TAKES
      const x = 1 - 2 * Math.min(1, t)
      if (x === texture.offset.x) return
      texture.offset.x = x
      invalidate()
    }, 50)
    return () => clearInterval(timer)
  }, [kind, texture, invalidate, still])
  return (
    <mesh position-y={0.0028} rotation-x={FLAT} raycast={() => null}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texture} transparent opacity={0.5} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

let hourglass: Texture | null = null

/** Summoning sickness, over the middle of the card like the 2D tile: one texture shared by every sick creature. */
function Hourglass({ size }: { size: number }) {
  hourglass ??= canvasTexture((ctx, w) => drawHourglass(ctx, w), 96, 128)
  return (
    <mesh position-y={0.005} rotation-x={FLAT} raycast={() => null}>
      <planeGeometry args={[size, size * (32 / 24)]} />
      <meshBasicMaterial map={hourglass} transparent opacity={0.7} toneMapped={false} />
    </mesh>
  )
}

const overlays = new Map<number | 'asleep', Texture>()
/** the cracks of a wounded creature by how deep they are, or a dark rim for one asleep: one texture for every card that shows it */
function overlay(of: number | 'asleep'): Texture {
  let t = overlays.get(of)
  if (!t) {
    t = canvasTexture((ctx, w, h) => {
      if (of === 'asleep') {
        for (const [x0, y0, x1, y1] of [[0, 0, w * 0.22, 0], [w, 0, w * 0.78, 0], [0, 0, 0, w * 0.22], [0, h, 0, h - w * 0.22]]) {
          const l = ctx.createLinearGradient(x0, y0, x1, y1)
          l.addColorStop(0, 'rgba(10,16,48,.9)')
          l.addColorStop(1, 'rgba(10,16,48,0)')
          ctx.fillStyle = l
          ctx.fillRect(0, 0, w, h)
        }
        return
      }
      ctx.scale(w / 100, h / 140)
      ctx.lineJoin = 'bevel'
      for (const d of CARD_CRACKS.slice(0, of)) {
        const crack = new Path2D(d)
        ctx.strokeStyle = '#000'
        ctx.lineWidth = 3.4
        ctx.stroke(crack)
        ctx.strokeStyle = '#ff9a5c'
        ctx.lineWidth = 1.1
        ctx.stroke(crack)
      }
    })
    overlays.set(of, t)
  }
  return t
}

function Overlay({ texture, w, h }: { texture: Texture; w: number; h: number }) {
  return (
    <mesh position-y={0.003} rotation-x={FLAT} raycast={() => null}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  )
}

/** Power and toughness, loyalty and counters, on the card like the 2D tile shows them. */
const SHIFT: Record<string, string> = { up: '#8ef0b0', down: '#f3a08c' }

function Badges({ card, w, h, turn, follow, stacked, exiled }: { card: Card; w: number; h: number; turn: number; follow?: RefObject<Object3D | null>; stacked?: number; exiled?: Exiled }) {
  const perm = card.permanent
  const lw = w * 0.46
  const lh = w * 0.22
  const showPt = card.types.includes('Creature') && card.power !== '' && card.power !== null && !card.faceDown
  const damaged = !!perm && perm.damage > 0
  const counter = card.counters[0]
  const sick = !!perm?.summoningSick && card.types.includes('Creature')
  const wound = perm && showPt ? woundLevel(perm.damage, card.toughness) : 0
  const frozen = useFx((s) => !!perm?.tapped && !!s.frozen[card.id])
  const fate = useFate((s) => s.fate[card.id])
  const foil = useFoil(card)
  const rest = useRest(card)
  const fine = useFine()
  const shifted = SHIFT[ptShift(card)]
  // as on the flat board: how many lie in the pile, its commander, what it may not do, a copy
  const marks = [stacked && `×${stacked}`, card.commander && '♛', perm?.restrictions?.length && '⊘', perm?.copy && '⧉'].filter(Boolean).join(' ')
  const mw = lh * Math.max(1, 0.55 * marks.length + 0.3)
  return (
    <>
      {marks && <Label lines={[marks]} x={-w / 2 + mw / 2 + 0.02} z={h * 0.02} y={0.005} w={mw} h={lh} bg="#0d0b08e8" fg="#f3d68a" border="#8a6420" turn={turn} follow={follow} />}
      {exiled && <Label lines={[`${exiled.count} exiled`]} x={0} z={h * 0.02 + lh * 1.15} y={0.012} w={lh * 3} h={lh * 1.1} bg="#141a2af2" fg="#c9dcff" border="#7ba7e8" turn={turn} follow={follow} onClick={exiled.open} />}
      {foil && <Sheen w={w} h={h} fine={fine} />}
      {rest.map((k) => k !== 'flying' && <Gleam key={k} kind={k} w={w} h={h} />)}
      {sick && <Hourglass size={w * 0.42} />}
      {wound > 0 && <Overlay texture={overlay(wound)} w={w} h={h} />}
      {frozen && <Overlay texture={overlay('asleep')} w={w} h={h} />}
      {fate && <Label lines={[fate === 'dies' ? '✕' : '✓']} x={0} z={0} y={0.006} w={lh * 1.5} h={lh * 1.5} bg="#0d0b08e8" fg={fate === 'dies' ? '#ff9587' : '#a7e3a0'} border={fate === 'dies' ? '#ee6464' : '#7be08f'} turn={turn} follow={follow} />}
      {fine && showPt && <Chip text={`${card.power}/${card.toughness}${damaged ? ` −${perm.damage}` : ''}`} x={w * 0.33} z={h * 0.47} h={w * 0.19} fg={shifted} border={damaged ? '#ee6464' : undefined} />}
      {!fine && showPt && <Label lines={[`${card.power}/${card.toughness}${damaged ? ` −${perm.damage}` : ''}`]} x={w / 2 - lw / 2} z={h / 2 - lh / 2} y={0.004} w={lw} h={lh} fg={shifted} border={damaged ? '#ee6464' : undefined} turn={turn} follow={follow} />}
      {fine && card.loyalty && !card.faceDown && <Chip text={card.loyalty} x={w * 0.36} z={h * 0.47 - (showPt ? w * 0.22 : 0)} h={w * 0.21} border="#d8a63f" fg="#ffe7a6" />}
      {fine && card.counters.length > 0 && <Beads counters={card.counters} w={w} h={h} />}
      {!fine && card.loyalty && !card.faceDown && <Label lines={[card.loyalty]} x={w / 2 - lh / 2} z={h / 2 - lh / 2 - (showPt ? lh : 0)} y={0.004} w={lh} h={lh} border="#d8a63f" turn={turn} follow={follow} />}
      {!!perm?.textChanges?.length && <Label lines={['✎']} x={w / 2 - lh / 2 - 0.02} z={-h / 2 + lh / 2 + 0.02} y={0.004} w={lh} h={lh} fg="#c9a6ff" border="#c9a6ff" turn={turn} follow={follow} />}
      {!fine && counter && <Label lines={[`${counter.count} ${counter.name}${card.counters.length > 1 ? ' +' : ''}`]} x={-w / 2 + lw / 2 + 0.02} z={-h / 2 + lh / 2 + 0.02} y={0.004} w={lw * 1.3} h={lh} bg="#2a1d07e6" fg="#f3d68a" turn={turn} follow={follow} />}
    </>
  )
}

/** cards exiled with a permanent, and how to look at them */
interface Exiled {
  count: number
  open: () => void
}

interface CardMeshProps {
  /** how many cards the pile under it holds */
  stacked?: number
  exiled?: Exiled
  attacking?: boolean
  /** the pile it lies in */
  pile?: string[]
  card: Card
  x: number
  y: number
  z: number
  w: number
  h: number
  tapped?: boolean
  /** rotation about x of a standing card, 0 for a card lying on the table */
  tilt?: number
  highlight?: Highlight
  /** the answer sent on click, null when the card is not clickable now */
  uuid?: string | null
  ring?: string | null
  badges?: boolean
  /** turns the badge text to face the viewer, against the seat's rotation */
  turn?: number
  /** shows the pointer cursor although the card handles its own clicks (a hand card) */
  pointer?: boolean
  onHot?: (on: boolean) => void
  /** slides and turns to a new place instead of jumping there */
  glide?: boolean
  /** your creature while you declare attackers: a click on it asks the arrows to show whom it could attack */
  declares?: boolean
  /** what its owner's card backs look like, for a face-down card */
  sleeve?: string
  /** a card on its way out: it sinks into the table and fades, in high detail it burns */
  leaving?: boolean
  /** it goes into exile, so it burns with a cold light */
  cold?: boolean
  /** turns the card itself, so an opponent's card reads the right way up for you */
  flip?: number
  /** a fight is on and it is not in it: it steps back into the dark */
  aside?: boolean
  /** it is being dragged */
  held?: boolean
  /** where a gliding card starts when it first appears, in place of the drop from above */
  from?: Partial<Pose>
}

/** The frame of the seat whose turn it is: it fades in and out as the turn passes on. */
function ActiveFrame({ on, w }: { on: boolean; w: number }) {
  const fine = useFine()
  const mat = useRef<MeshBasicMaterial>(null)
  const invalidate = useThree((s) => s.invalidate)
  useFrame((_, delta) => {
    const m = mat.current
    if (!m) return
    const goal = on ? 1 : 0
    const d = goal - m.opacity
    if (Math.abs(d) < 0.01 || !motionOn()) m.opacity = goal
    else (m.opacity += d * ease(delta, 0.5)), invalidate()
    m.visible = m.opacity > 0
  })
  return (
    <mesh rotation-x={FLAT} position-y={0.005} raycast={() => null}>
      {fine ? <primitive object={frameShape(w + 0.3, areaD + 0.3)} attach="geometry" dispose={null} /> : <planeGeometry args={[w + 0.52, areaD + 0.52]} />}
      <meshBasicMaterial ref={mat} color={ACTIVE_FRAME} toneMapped={false} transparent opacity={on ? 1 : 0} />
    </mesh>
  )
}

/** Each seat's place in a room: a double line of the room's metal let into the floor, which shines on the turn it is for. */
function Inlay({ on, w }: { on: boolean; w: number }) {
  const metal = useMetal()
  const lines = useMemo(() => [frameShape(w + 0.3, areaD + 0.3, 0.045), frameShape(w + 0.02, areaD + 0.02, 0.02)], [w])
  const corners = [-1, 1].flatMap((x) => [-1, 1].map((z) => [x * (w / 2 + 0.07), z * (areaD / 2 + 0.07)] as const))
  const glow = on ? 0.95 : 0.12
  return (
    <group position-y={0.004}>
      {lines.map((g, i) => (
        <mesh key={i} rotation-x={FLAT} raycast={() => null} receiveShadow geometry={g}>
          <meshStandardMaterial color={metal.lo} emissive={metal.hi} emissiveIntensity={i ? glow * 0.6 : glow} metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      {corners.map(([x, z]) => (
        <mesh key={`${x} ${z}`} position={[x, 0.001, z]} rotation={[FLAT, 0, Math.PI / 4]} raycast={() => null}>
          <planeGeometry args={[0.24, 0.24]} />
          <meshStandardMaterial color={metal.lo} emissive={metal.hi} emissiveIntensity={glow} metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

const [STAND_W, STAND_D] = [PILE_W + 0.2, PILE_W * 1.4 + 0.2]
/** The low stand a pile lies on in a room: a carved recess with a metal edge, and the zone's mark cut into it, which shows while the pile is empty. */
function Stand({ zone, x, z, turn }: { zone: string; x: number; z: number; turn: number }) {
  const metal = useMetal()
  const recess = useMemo(() => canvasTexture((g, w, h) => {
    const floor = g.createRadialGradient(w / 2, h / 2, w * 0.1, w / 2, h / 2, h * 0.62)
    floor.addColorStop(0, '#2e2823')
    floor.addColorStop(1, '#0b0908')
    g.fillStyle = floor
    g.fillRect(0, 0, w, h)
    g.strokeStyle = metal.hi
    g.globalAlpha = 0.4
    g.lineWidth = 3
    g.beginPath()
    g.roundRect(26, 26, w - 52, h - 52, 14)
    g.stroke()
    // cut into the stone: a dark edge below, the metal in it above
    g.globalAlpha = 0.9
    drawZoneMark(g, zone, w / 2, h / 2 + 4, w * 0.5, '#000')
    g.globalAlpha = 0.6
    drawZoneMark(g, zone, w / 2, h / 2, w * 0.5, metal.hi)
  }, 320, Math.round((320 * STAND_D) / STAND_W)), [zone, metal])
  useEffect(() => () => recess.dispose(), [recess])
  const edge = useMemo(() => frameShape(STAND_W, STAND_D, 0.04), [])
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.006} rotation={[FLAT, 0, turn]} raycast={() => null} receiveShadow>
        <planeGeometry args={[STAND_W, STAND_D]} />
        <meshStandardMaterial map={recess} emissiveMap={recess} emissive="#fff" emissiveIntensity={0.35} roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh position-y={0.009} rotation-x={FLAT} raycast={() => null} geometry={edge}>
        <meshStandardMaterial color={metal.lo} emissive={metal.hi} emissiveIntensity={0.3} metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  )
}

/** One card on the table. Memoized on primitives and the card object, like the 2D Cell. */
const CardMesh = memo(function CardMesh({ stacked, exiled, card, x, y, z, w, h, tapped = false, tilt = 0, highlight = null, uuid = null, ring = null, badges = true, turn = 0, pointer = false, onHot, glide = false, leaving = false, cold = false, flip = 0, held = false, aside = false, sleeve, from }: CardMeshProps) {
  const fine = useFine()
  const lies = fine && tilt === 0
  // a card that arrives drops onto its place from above, coming from its owner's edge where the hand is
  const place = useGlide({ x, y: leaving && !fine ? -0.5 : y + (lies ? THICK : 0) + (leaving ? 0.08 : 0), z, turn: flip + (tapped ? -Math.PI / 2 : 0) }, glide, leaving ? { y } : (from ?? { y: y + 1.6, z: z + 1.4 }))
  // the card under the pointer lifts a little; one that cannot be clicked stays below those of its pile that can (0.06, see Seat)
  const lift = useLift(useHover((s) => s.cardId === card.id && !leaving), uuid || pointer ? undefined : 0.04)
  const shadow = useRef<MeshBasicMaterial>(null)
  // a lunge or hop the page effects asked for, in the seat's frame so a tapped card still lunges forwards
  const nudged = useNudge((s) => s.at[card.id])
  const nudge = useRef<Group>(null)
  const feel = useFeel(held, lies)
  const faceMat = useRef<MeshBasicMaterial & MeshStandardMaterial>(null)
  const invalidate = useThree((s) => s.invalidate)
  useFrame(() => {
    const g = nudge.current
    if (!g || !nudged) return
    const u = (performance.now() - nudged.start) / nudged.ms
    const at = nudgeOffset(nudged.kind, motionOn() ? u : 1, nudged.dx)
    g.position.set(at.x, at.y, at.z)
    lift.current?.scale.setScalar(at.scale)
    // the material's own shade is put back once the card has its colour again
    if (nudged.kind === 'rise') faceMat.current?.color.set(shade).multiplyScalar(at.shade)
    if (u < 1) invalidate()
  })
  useFrame(() => {
    if (shadow.current && lift.current) shadow.current.opacity = 0.35 * (1 - Math.min(1, lift.current.position.y / 0.18) * 0.5)
  })
  const texture = useCardTexture(card, sleeve)
  const cursor = useCursor()
  const border = highlight ? HL[highlight] : ring
  const perm = card.permanent
  // a permanent that transforms, flips or is turned face up turns over to its other face
  const [turning, oldFace] = useTurnOver(perm ? `${!!perm.transformed}${!!perm.flipped}${!!card.faceDown}` : '', texture, TURN_S)
  const face = oldFace ?? texture
  const sick = !!perm?.summoningSick && card.types.includes('Creature')
  const phased = (!!perm && !perm.phasedIn) || leaving
  const shade = leaving ? '#5a4038' : !face ? '#333' : aside ? '#7d7d7d' : highlight === 'weak' || sick ? '#b4b4b4' : '#fff'
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    useHover.getState().setHover(card.id)
    cursor(!!uuid || pointer)
    onHot?.(true)
  }
  const out = () => {
    useHover.getState().setHover(null)
    cursor(false)
    onHot?.(false)
  }
  return (
    <group ref={nudge} name={tilt === 0 ? `card:${card.id}` : undefined}>
    <group ref={place} rotation-x={tilt}>
    <group ref={feel}>
      {tilt === 0 && !fine && (
        // stays on the table when the card lifts, and thins out as the card rises
        <group rotation-x={FLAT}>
          <mesh position={[0.05, -0.06, -0.001]}>
            <planeGeometry args={[w, h]} />
            {/* pushed back in depth like the outline, or patches of it show through the card as the camera moves; gently, to stay above the felt */}
            <meshBasicMaterial ref={shadow} color="#000" transparent opacity={0.35} polygonOffset polygonOffsetFactor={0.3} polygonOffsetUnits={4} />
          </mesh>
        </group>
      )}
      <group ref={lift}>
        <group rotation-x={FLAT}>
          <group ref={turning}>
            {border && (
              <mesh position-z={-0.0005}>
                <planeGeometry args={[w + 0.12, h + 0.12]} />
                {/* pushed back in depth: seen from far, the outline would otherwise show through the card */}
                <meshBasicMaterial color={border} toneMapped={false} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={4} />
              </mesh>
            )}
            {fine && !leaving && <CardBody w={w} h={h} />}
            {fine && leaving ? <BurningFace texture={face} w={w} h={h} cold={cold} /> :
            <mesh
              name={leaving ? undefined : card.id}
              userData={FACE}
              castShadow={fine}
              receiveShadow={fine}
              onClick={uuid ? (e) => (e.stopPropagation(), e.delta < DRAGGED && void useStore.getState().answerUuid(uuid)) : undefined}
              onPointerOver={over}
              onPointerOut={out}
            >
              {fine ? <primitive object={cardShape(w, h).face} attach="geometry" dispose={null} /> : <planeGeometry args={[w, h]} />}
              {/* keyed: three only rebuilds the shader for a map when the material is new */}
              {fine ? (
                // part of the picture glows by itself, so a colored lamp does not tint it; who fights glows more
                <meshStandardMaterial ref={faceMat} key={`lit${face?.uuid ?? 'none'}`} map={face} emissiveMap={face} emissive={shade} emissiveIntensity={ring ? 0.6 : 0.34} color={shade} roughness={0.62} transparent={phased} opacity={phased ? 0.45 : 1} />
              ) : (
                <meshBasicMaterial ref={faceMat} key={face?.uuid ?? 'none'} map={face} color={shade} transparent={phased} opacity={phased ? 0.45 : 1} toneMapped={false} />
              )}
            </mesh>}
        </group>
        </group>
      </group>
      {badges && <Badges card={card} w={w} h={h} turn={tilt === 0 ? turn : turn + (tapped ? Math.PI / 2 : 0)} follow={tilt === 0 ? place : undefined} stacked={stacked} exiled={exiled} />}
    </group>
    </group>
    </group>
  )
})

/** A face-down card of an opponent's hand: just the back, seen from either side. */
const BackCard = memo(function BackCard({ x, z, sleeve, from }: { x: number; z: number; sleeve: string; from?: Partial<Pose> }) {
  const card = useMemo(() => ({ id: '', faceDown: true }) as Card, [])
  const texture = useCardTexture(card, sleeve)
  // slides along when the hand closes up, and a new one comes from the library
  const place = useGlide({ x, y: HAND_Y, z, turn: 0 }, true, from)
  return (
    <group ref={place}>
      <mesh rotation-x={FLAT + HAND_TILT}>
        <planeGeometry args={[HAND_W, HAND_W * 1.4]} />
        <meshBasicMaterial key={texture?.uuid ?? 'none'} map={texture} side={DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  )
})

/**
 * A pile spreads while the pointer rests on it, as on the flat board, until the pointer has left the whole spread.
 * `ids`: the piles, without cards that were moved elsewhere by hand.
 */
function useSpread(layout: Layout, arranged: Record<string, Spot>, width: number) {
  const piles = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const s of layout.stacks) {
      const ids = s.ids.filter((id) => !arranged[id])
      if (ids.length > 1) ids.forEach((id) => map.set(id, ids))
    }
    return map
  }, [layout, arranged])
  const [open, setOpen] = useState<string | null>(null)
  // the pointer is in the spread but on none of its cards
  const [inside, setInside] = useState(false)
  const pile = open ? piles.get(open) : undefined
  const over = useHover((s) => (s.cardId && piles.has(s.cardId) ? s.cardId : null))
  const stays = !!pile && (inside || (!!over && pile.includes(over)))
  useEffect(() => {
    if (stays) return
    // leaving waits a moment: the cards pass under the pointer while they move
    const t = setTimeout(() => {
      setInside(false)
      setOpen(over)
    }, open && !over ? 180 : 260)
    return () => clearTimeout(t)
  }, [stays, over, open])
  const spread = useMemo(() => (pile ? spreadPile(layout, pile, width) : null), [layout, pile, width])
  return { spread, ids: spread ? pile : undefined, setInside }
}

/** Feels the pointer between the cards of a spread pile, and keeps the preview clear of all of it. */
function SpreadArea({ box, onInside }: { box: Bounds; onInside: (on: boolean) => void }) {
  const ref = useRef<Mesh>(null)
  const get = useThree((s) => s.get)
  const { minX, maxX, minZ, maxZ } = box
  useEffect(() => {
    const { camera, gl } = get()
    const m = ref.current
    if (!m?.parent) return
    m.parent.updateWorldMatrix(true, false)
    const r = gl.domElement.getBoundingClientRect()
    const at = [[minX, minZ], [maxX, minZ], [minX, maxZ], [maxX, maxZ]].map(([x, z]) => new Vector3(x, 0, z).applyMatrix4(m.parent!.matrixWorld).project(camera))
    const xs = at.map((p) => r.left + ((p.x + 1) / 2) * r.width)
    const ys = at.map((p) => r.top + ((1 - p.y) / 2) * r.height)
    useHover.setState({ fan: new DOMRect(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) })
    return () => useHover.setState({ fan: null })
  }, [get, minX, maxX, minZ, maxZ])
  return (
    <mesh ref={ref} position={[(minX + maxX) / 2, 0.16, (minZ + maxZ) / 2]} rotation-x={FLAT} onPointerOver={() => onInside(true)} onPointerOut={() => onInside(false)}>
      <planeGeometry args={[maxX - minX, maxZ - minZ]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}

interface SeatProps {
  /** the side of the table the camera looks from, see viewAngle */
  face: number
  gameId: string
  /** the toys on this player and on their permanents */
  toys: Toy[]
  arranged: Record<string, Spot>
  player: Player
  pose: SeatPose
  hand: Card[] | null
  prompt: Prompt | null
  step: string | null
  attackers: Set<string>
  blockers: Set<string>
  shareRows: boolean
  /** the most combat damage one commander has dealt them */
  dealt: number
  /** where the creatures of a fight stand, in their owner's seat */
  fight: ReturnType<typeof fightSpots> | null
  /** your hand is held in front of the camera, not laid on the table */
  fan: boolean
}

const ACTIVE_FRAME = '#c99b35'
const LEAVING_MS = 700

/**
 * The permanents that just left this battlefield for a graveyard or exile, shown sinking away for a moment. In a board
 * wipe each one stays until the wave drawn over the table reaches it.
 */

/** where each permanent last sat on the table, so one that changes control glides over from its old seat */
const lastSeat = new Map<string, { seat: string; x: number; z: number }>()

function useDeparted(player: Player, layout: ReturnType<typeof layoutSeat>, ms: number) {
  const [gone, setGone] = useState<{ card: Card; cold: boolean; at: NonNullable<ReturnType<typeof cardPose>>; sinking: boolean }[]>([])
  const before = useRef({ player, layout })
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    const was = before.current
    before.current = { player, layout }
    if (was.player === player || !motionOn()) return
    const left = was.player.battlefield.flatMap((card) => {
      // a token that goes anywhere is gone, and a card put into its library has no picture to fly to: both sink too
      const went = player.graveyard.some((c) => c.id === card.id) || player.exile.some((c) => c.id === card.id) || sinkAfter.has(card.id) || !!card.token || player.libraryCount > was.player.libraryCount
      const at = went && !player.battlefield.some((c) => c.id === card.id) ? cardPose(was.layout, card) : null
      const wait = sinkAfter.get(card.id) ?? 0
      sinkAfter.delete(card.id)
      return at ? [{ card, at, sinking: !wait, wait, cold: player.exile.some((c) => c.id === card.id) }] : []
    })
    if (!left.length) return
    setGone((g) => [...g, ...left.map((x) => ({ card: x.card, at: x.at, sinking: x.sinking, cold: x.cold }))].slice(-40))
    const later = (ms: number, f: () => void) => timers.current.push(setTimeout(f, ms))
    for (const x of left) {
      if (x.wait) later(x.wait, () => setGone((g) => g.map((y) => (y.card === x.card ? { ...y, sinking: true } : y))))
      later(x.wait + ms, () => setGone((g) => g.filter((y) => y.card !== x.card)))
    }
  }, [player, layout, ms])
  return gone
}

/** One player's place at the table: the battlefield, and along the owner's edge the life plate, hand and piles. */
const Seat = memo(function Seat({ face, gameId, toys, arranged, player, pose, hand, prompt, step, attackers, blockers, shareRows, dealt, fight, fan }: SeatProps) {
  const held = usePaying((s) => s.held)
  // the lands the payment is about to tap
  const toTap = usePaying((s) => (player.you ? s.lands : null))
  const life = useFx((s) => s.held[player.id]) ?? player.life
  const coming = useStore((s) => (s.game?.state && !s.game.over ? incoming(s.game.state, player.id) : 0))
  const exileZones = useStore((s) => s.game?.state?.exileZones)
  const artifactsWithLands = useSettings((s) => s.ui.artifactRow)
  const scale = useSettings((s) => s.ui.battlefieldScale)
  const fine = useFine()
  const room = isRoom(useTableArena()) && fine
  // labels read the right way up from the side the camera looks from, whichever way this seat faces
  const turn = face - pose.angle
  // across the table the cards are turned to read the right way up; around a circle they would not fit their rows
  const flip = fine && Math.cos(turn) < -0.99 ? Math.PI : 0
  const rows = useMemo(() => {
    const cards = placedAs(player.battlefield, held)
    if (!fine) return layoutSeat(cards, shareRows, artifactsWithLands, 230, AREA_W, scale)
    const centered = centerRows(layoutSeat(cards, shareRows, artifactsWithLands, 300, fineWidth(pose.w), scale))
    return flip ? turnPiles(centered, cards) : centered
  }, [player.battlefield, held, shareRows, artifactsWithLands, fine, flip, pose.w, scale])
  const { spread, ids: spreadIds, setInside } = useSpread(rows, arranged, fine ? fineWidth(pose.w) : AREA_W)
  const layout = spread?.layout ?? rows
  const openZone = useUi((s) => s.openZone)
  const openLibrary = () => openZone({ playerId: player.id, zone: 'library' })
  const mine = player.you
  const strip = areaD / 2 + (fine ? (mine ? FINE_STRIPS.mine : FINE_STRIPS.theirs) : STRIP_D) / 2
  const targetable = playerIsTargetable(prompt, player)
  // in high detail the piles lie two by two beside the cards: exile and graveyard at the edge, library and command inside
  const pileX = (i: number) => (fine ? pose.w / 2 - 0.65 - (i >> 1) * 1.25 : pose.w / 2 - 0.6 - i * 1.2)
  // and each has its sign on the side nearer to you
  const near = Math.cos(face - pose.angle) < -0.99 ? -1 : 1
  const pileZ = (i: number) => (fine ? near * (i % 2 ? 1.5 : -0.9) : strip - 0.15)
  const signZ = (i: number, d = 1.1) => pileZ(i) + near * d
  const Sign = fine ? PileSign : ZoneLabel
  // a card that comes into the hand after the seat is first drawn flies there from the library
  const drawn = useRef(false)
  useEffect(() => void (drawn.current = true), [])
  const fromLibrary = drawn.current ? { x: pileX(2), y: 0.4, z: pileZ(2) } : undefined
  const top = (cards: Card[]) => cards[cards.length - 1]
  const dropHint = useDropHint((s) => s.on) && mine
  const cos = Math.cos(pose.angle)
  const sin = Math.sin(pose.angle)
  const placed: [string, number, number][] = []
  useEffect(() => {
    for (const [id, x, z] of placed) lastSeat.set(id, { seat: player.id, x: pose.x + x * cos + z * sin, z: pose.z - x * sin + z * cos })
  })
  // a card another seat held a moment ago starts from there, in this seat's frame
  const fromOtherSeat = (id: string): Partial<Pose> | undefined => {
    const was = lastSeat.get(id)
    if (!was || was.seat === player.id) return undefined
    const dx = was.x - pose.x
    const dz = was.z - pose.z
    return { x: dx * cos - dz * sin, y: 0.6, z: dx * sin + dz * cos }
  }
  // the hand fans out between the life plate and the piles
  const handLeft = -pose.w / 2 + 2.3
  const handRight = fine ? pose.w / 2 - 2.3 : pileX(3) - 1.0
  const handCards = hand ?? []
  const handCount = hand ? hand.length : player.handCount
  const step_ = handCount > 1 ? Math.min(HAND_W * 1.08, (handRight - handLeft - HAND_W) / (handCount - 1)) : 0
  const handX = (i: number) => (handLeft + handRight) / 2 + (i - (handCount - 1) / 2) * step_

  const gone = useDeparted(player, layout, fine ? BURN_MS : LEAVING_MS)
  const covered = useMemo(() => coveredCards(rows), [rows])
  const piles = useMemo(() => new Map(rows.stacks.flatMap((s) => (s.ids.length > 1 ? s.ids.map((id) => [id, s.ids] as const) : []))), [rows])
  const exiledWith = useMemo(() => {
    const map = new Map<string, Exiled>()
    for (const card of player.battlefield) {
      const zone = exileZoneOf(card, exileZones)
      if (zone?.cards.length) map.set(card.id, { count: zone.cards.length, open: () => openZone({ playerId: player.id, zone: 'exileZone', name: zone.name }) })
    }
    return map
  }, [player.battlefield, player.id, exileZones, openZone])
  const look = useSeatLook()(player).look

  // where each permanent ends up, for the toys that sit on one
  const placedAt = new Map<string, { x: number; z: number; w: number; h: number }>()
  const onCard = new Map<string, number>()

  return (
    <group position={[pose.x, 0, pose.z]} rotation-y={pose.angle}>
      {/* the active seat's battlefield is framed */}
      {room ? <Inlay on={player.active} w={pose.w} /> : <ActiveFrame on={player.active} w={pose.w} />}
      {room && ['Exile', 'Graveyard', 'Library', ...(player.command.length ? ['Command'] : [])].map((zone, i) => <Stand key={zone} zone={zone} x={pileX(i)} z={pileZ(i)} turn={turn} />)}
      <mesh rotation-x={FLAT} position-y={0.01} receiveShadow={fine} onDoubleClick={fine ? () => useSettings.getState().ui.cameraLock || flyTo(player.id) : undefined}>
        <planeGeometry args={[pose.w + 0.3, areaD + 0.3]} />
        {fine ? <meshStandardMaterial color="#000" transparent opacity={player.left ? 0.6 : dropHint ? 0.05 : player.active ? 0.14 : 0.24} roughness={1} /> : <meshBasicMaterial color={player.left ? '#1b1e1f' : dropHint ? '#2f5544' : player.active ? '#22382f' : '#1c2c26'} toneMapped={false} />}
      </mesh>
      {look.mat && <Mat id={look.mat} w={pose.w + 0.3} h={areaD + 0.3} />}
      {spread && <SpreadArea box={spread.box} onInside={setInside} />}
      {player.battlefield.map((card) => {
        const at = cardPose(layout, card)
        if (!at) return null
        const spot = arranged[card.id]
        const lane = fight?.get(card.id)
        if (spot) Object.assign(at, clampSpot(spot, at.w, at.h, pose.w))
        // a fight is held in the middle, above the cards that lie there
        if (lane) Object.assign(at, lane, { y: 0.55 })
        // attackers step out towards the middle of the table, blockers half as far
        else if (attackers.has(card.id)) at.z -= 0.9
        else if (blockers.has(card.id)) at.z -= 0.45
        placedAt.set(card.id, at)
        placed.push([card.id, at.x, at.z])
        const i = toTap ? (toTap.includes(card.id) && !card.permanent?.tapped ? { highlight: 'pay' as const, uuid: null } : null) : cardInteraction(prompt, card, mine, step)
        // what can be clicked lies on top of its pile, as on the flat board: an untapped land would hide under a tapped one
        if (i?.highlight && i.highlight !== 'weak' && !lane) at.y += 0.06
        const badges = !covered.has(card.id) || !!spreadIds?.includes(card.id) || !!spot || attackers.has(card.id) || blockers.has(card.id)
        const pile = spot ? undefined : piles.get(card.id)
        const stacked = pile && !covered.has(card.id) && !spreadIds?.includes(card.id) ? pile.length : undefined
        const props = { stacked, exiled: exiledWith.get(card.id), card, sleeve: look.sleeve, flip, ...at, badges, aside: !!fight && !lane, highlight: i?.highlight ?? null, ring: attackers.has(card.id) ? ATTACK : blockers.has(card.id) ? BLOCK : null, turn, from: fromOtherSeat(card.id) }
        const declares = mine && player.active && step === 'DECLARE_ATTACKERS' && i?.highlight === 'playable' && card.types.includes('Creature')
        return mine ? <MovableCard key={card.id} {...props} declares={declares} attacking={attackers.has(card.id)} pile={pile} uuid={i?.uuid ?? null} gameId={gameId} seat={pose} /> : <CardMesh key={card.id} {...props} uuid={i?.uuid ?? null} glide />
      })}
      {/* a card waiting for the wave sits just above the cards sliding into its place, and does not drop in */}
      {gone.map((g) => (
        <CardMesh key={g.card.id} card={g.card} {...g.at} y={g.sinking ? g.at.y : g.at.y + 0.08} badges={false} flip={flip} glide={g.sinking} leaving={g.sinking} cold={g.cold} />
      ))}

      {toys.map((toy, k) => {
        const card = placedAt.get(toy.on)
        if (toy.on === player.id) return <ToyPiece key={toy.id} toy={toy} x={Math.max(-pose.w / 2, Math.min(pose.w / 2, toy.x))} z={toy.z} seat={pose} turn={turn} />
        // its card left the battlefield: it waits in a corner of its owner's battlefield until moved or removed
        if (!card) return <ToyPiece key={toy.id} toy={toy} x={pose.w / 2 - 1 - (k % 6) * 1.5} z={areaD / 2 - 0.6} seat={pose} turn={turn} />
        // toys sit along the top of the card, side by side, so the middle of the card is still there to click
        const n = onCard.get(toy.on) ?? 0
        onCard.set(toy.on, n + 1)
        return <ToyPiece key={toy.id} toy={toy} x={card.x + toy.x - card.w / 2 + 0.35 + n * 0.5} z={card.z + toy.z - card.h / 2 + 0.25} seat={pose} turn={turn} small />
      })}

      {fine ? (
        <Portrait player={player} life={life} coming={coming} dealt={dealt} x={-pose.w / 2 + 1.15} z={0.4} border={targetable ? HL.target : player.active ? '#d8a63f' : '#3a4553'} onClick={targetable ? () => void useStore.getState().answerUuid(player.id) : () => useUi.setState((s) => ({ panel3d: s.panel3d === player.id ? null : player.id }))} />
      ) : <Label
        name={player.id}
        lines={[player.name, player.left ? 'Out' : `♥ ${life}${coming ? ` −${coming}` : ''}`]}
        fg={player.left ? '#8a9198' : coming >= life && coming ? '#ff9587' : undefined}
        x={-pose.w / 2 + 0.95}
        z={strip}
        w={1.7}
        h={1.05}
        grows={1.7}
        turn={turn}
        bg={player.hasPriority ? '#2a2310f0' : '#10161bf0'}
        border={targetable ? HL.target : player.active ? '#d8a63f' : '#3a4553'}
        onClick={targetable ? () => void useStore.getState().answerUuid(player.id) : undefined}
      />}

      {mine && fan ? null : mine
        ? handCards.map((card, i) => {
            const it = cardInteraction(prompt, card, true, step)
            return <HandCard key={card.id} card={card} x={handX(i)} z={strip + i * 0.0001} seat={pose} highlight={it?.highlight ?? null} uuid={it?.uuid ?? null} from={fromLibrary} />
          })
        : hand
          ? // a hand you may see (played revealed, or shared) lies face up, read from your side
            handCards.map((card, i) => <CardMesh key={card.id} card={card} x={handX(i)} y={0.03} z={strip} w={HAND_W} h={HAND_W * 1.4} badges={false} turn={turn} />)
          : Array.from({ length: handCount }, (_, i) => <BackCard key={i} x={handX(i)} z={strip} sleeve={look.sleeve} from={fromLibrary} />)}

      {player.command.map((card, i) => {
        const it = cardInteraction(prompt, card, mine, step)
        return <CardMesh key={card.id} card={card} x={pileX(3) - i * 0.25} y={0.03 + i * 0.002} z={pileZ(3)} w={PILE_W} h={PILE_W * 1.4} highlight={it?.highlight ?? null} uuid={it?.uuid ?? null} badges={false} />
      })}
      {(!fine || player.command.length > 0) && <Sign name="Command" x={pileX(3)} z={fine ? signZ(3, 0.9) : strip + 0.85} turn={turn} />}

      {/* places the effects over the table aim at */}
      <group name={`zone:${player.id}:command`} position={[pileX(3), 0.05, pileZ(3)]} />
      <group name={`zone:${player.id}:library`} position={[pileX(2), 0.05, pileZ(2)]} />
      <group name={`zone:${player.id}:graveyard`} position={[pileX(1), 0.05, pileZ(1)]} />
      <group name={`zone:${player.id}:exile`} position={[pileX(0), 0.05, pileZ(0)]} />
      <group name={`zone:${player.id}:hand`} position={[(handLeft + handRight) / 2, 0.05, strip]} />
      <group name={`seat:${player.id}`} position={[0, 0.05, 0]} />
      {player.libraryCount > 0 && <LibraryPile x={pileX(2)} z={pileZ(2)} count={player.libraryCount} sleeve={look.sleeve} />}
      {player.topCard && <PileTop card={player.topCard} count={0} x={pileX(2)} y={libraryHeight(player.libraryCount) + 0.01} z={pileZ(2)} onClick={openLibrary} play={cardInteraction(prompt, player.topCard, mine, step)} />}
      <Sign name="Library" count={player.libraryCount} x={pileX(2)} z={fine ? signZ(2) : strip + 0.85} turn={turn} onClick={player.topCard ? openLibrary : undefined} />

      {(['graveyard', 'exile'] as const).map((zone, n) => {
        const cards = player[zone]
        const x = pileX(1 - n)
        const open = () => openZone({ playerId: player.id, zone })
        return (
          <group key={zone}>
            {cards.length > 0 && <PileTop card={top(cards)} count={cards.length} x={x} z={pileZ(1 - n)} onClick={open} />}
            <Sign name={zone === 'graveyard' ? 'Graveyard' : 'Exile'} count={cards.length} x={x} z={fine ? signZ(1 - n) : strip + 0.85} turn={turn} onClick={open} />
          </group>
        )
      })}
    </group>
  )
})

/** Looks at a seat from near, and from your seat again when it is already looked at. */
function flyTo(playerId: string) {
  const players = useStore.getState().game?.state?.players
  if (!players) return
  const { view, setView, orbit } = useCamera.getState()
  if (orbit) return
  const i = seatOrder(players).findIndex((p) => p.id === playerId)
  const near: View = i <= 0 ? { kind: 'board' } : { kind: 'opponent', index: i - 1 }
  setView(JSON.stringify(view) === JSON.stringify(near) ? { kind: 'seat' } : near)
}

/** A card in high detail has weight: it leans against the way it is dragged and bounces once when it lands. */
function useFeel(held: boolean, on: boolean) {
  const ref = useRef<Group>(null)
  const was = useRef(held)
  const landed = useRef(-1)
  const last = useRef<Vector3 | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    if (was.current && !held) landed.current = performance.now()
    was.current = held
    invalidate()
  }, [held, invalidate])
  useFrame((_, delta) => {
    const g = ref.current
    if (!g) return
    if (!on || !motionOn()) return void (g.rotation.set(0, 0, 0), g.position.setY(0))
    const t = 1 - Math.exp(-Math.min(delta, 0.05) * 14)
    let rx = 0
    let rz = 0
    if (held && g.parent) {
      const now = g.parent.position
      if (last.current) {
        const lean = (d: number) => Math.max(-0.55, Math.min(0.55, (d / Math.max(delta, 0.008)) * 0.035))
        rx = lean(now.z - last.current.z)
        rz = -lean(now.x - last.current.x)
      }
      last.current = (last.current ?? new Vector3()).copy(now)
    } else last.current = null
    g.rotation.x += (rx - g.rotation.x) * t
    g.rotation.z += (rz - g.rotation.z) * t
    const s = landed.current < 0 ? 1 : (performance.now() - landed.current) / 1000
    g.position.y = s < 0.55 ? Math.abs(Math.sin(s * 11)) * 0.3 * Math.exp(-s * 6) : 0
    if (s < 0.55 || Math.abs(g.rotation.x) + Math.abs(g.rotation.z) > 0.004) invalidate()
    else if (!held) g.rotation.set(0, 0, 0)
  })
  return ref
}

const DROP_PLANE = new Plane(new Vector3(0, 1, 0), 0)

/**
 * Dragging a card of your own seat across the table. A press that does not move is a click. Only your own seat has
 * cards to drag, and it is never turned, so the seat's frame is the table's shifted.
 */
function useCardDrag(seat: SeatPose, enabled: boolean, onRelease: (moved: boolean, at: { x: number; z: number } | null, e: ThreeEvent<PointerEvent>) => void) {
  const [drag, setDrag] = useState<{ x: number; z: number } | null>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  const moved = useRef(false)
  // the camera must not pan while a card is dragged
  const camera = useHeldCamera(() => {
    start.current = null
    setDrag(null)
  })
  const local = (e: ThreeEvent<PointerEvent>) => {
    const p = e.ray.intersectPlane(DROP_PLANE, new Vector3())
    return p ? { x: p.x - seat.x, z: p.z - seat.z } : null
  }
  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (!enabled || e.button !== 0) return
    e.stopPropagation()
    start.current = { x: e.clientX, y: e.clientY }
    moved.current = false
    camera(false)
    ;(e.target as Element).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!start.current) return
    if (!moved.current && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) < DRAGGED) return
    moved.current = true
    setDrag(local(e))
  }
  const onPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!start.current) return
    ;(e.target as Element).releasePointerCapture(e.pointerId)
    camera(true)
    start.current = null
    setDrag(null)
    onRelease(moved.current, local(e), e)
  }
  return { drag, handlers: { onPointerDown, onPointerMove, onPointerUp } }
}

/**
 * A card in your hand at your seat. A playable card lifts when pointed at. Click it, or drag it onto the battlefield, to
 * play it: both send the same answer. A card that is not played goes back, because its place comes from the store.
 */
const HandCard = memo(function HandCard({ card, x, z, seat, highlight, uuid, from }: { card: Card; x: number; z: number; seat: SeatPose; highlight: Highlight; uuid: string | null; from?: Partial<Pose> }) {
  const [hot, setHot] = useState(false)
  const { drag, handlers } = useCardDrag(seat, !!uuid, (moved, at) => {
    if (uuid && (!moved || (at && at.z < areaD / 2))) void useStore.getState().answerUuid(uuid)
  })
  const dragging = !!drag
  useEffect(() => {
    if (!dragging) return
    useDropHint.setState({ on: true })
    return () => useDropHint.setState({ on: false })
  }, [dragging])
  return (
    <group {...handlers}>
      {/* one mesh whether dragged or not, so picking a card up does not build it again */}
      <CardMesh
        card={card}
        {...(drag ? { x: drag.x, y: 0.5, z: drag.z, w: HAND_W * 1.3, h: HAND_W * 1.3 * 1.4 } : { x, y: HAND_Y + (hot && uuid ? 0.3 : 0), z: z - (hot && uuid ? 0.2 : 0), w: HAND_W, h: HAND_W * 1.4, tilt: HAND_TILT })}
        highlight={highlight}
        badges={false}
        pointer={!!uuid}
        onHot={setHot}
        glide={!drag}
        from={from}
      />
    </group>
  )
})

/** One of your permanents: drag it anywhere on your battlefield (only you see where), click it as usual. */
const MovableCard = memo(function MovableCard({ gameId, seat, uuid, ...props }: CardMeshProps & { gameId: string; seat: SeatPose }) {
  // chosen with Ctrl to attack together
  const grouped = useUi((s) => !!props.declares && s.attackGroup.includes(props.card.id))
  const { drag, handlers } = useCardDrag(seat, true, (moved, at, e) => {
    const foe = moved && props.declares && !props.attacking && uuid ? opponentUnder(e.clientX, e.clientY) : null
    if (foe && uuid) sendAttackers(dragged(uuid), foe)
    else if (moved && at) useArrange.getState().move(gameId, props.card.id, clampSpot(at, props.w, props.h, seat.w))
    else if (!moved && uuid) pressCard(uuid, props, e)
    else if (!moved) pressAhead(props.card.id)
  })
  return (
    <group {...handlers}>
      <CardMesh {...props} highlight={grouped ? 'select' : props.highlight} {...(drag ? { x: drag.x, z: drag.z, y: 0.4, held: true } : {})} glide={!drag} pointer={!!uuid} />
    </group>
  )
})

const libraryHeight = (count: number) => Math.min(0.6, 0.02 + count * 0.006)

const LibraryPile = memo(function LibraryPile({ x, z, count, sleeve }: { x: number; z: number; count: number; sleeve: string }) {
  const back = useMemo(() => ({ id: '', faceDown: true }) as Card, [])
  // a thin box under the top card, as tall as the library is deep
  const fine = useFine()
  const height = libraryHeight(count)
  return (
    <group>
      <mesh position={[x, height / 2, z]} castShadow={fine} receiveShadow={fine}>
        <boxGeometry args={[PILE_W, height, PILE_W * 1.4]} />
        {fine ? <meshStandardMaterial color="#b9b1a0" roughness={0.9} /> : <meshBasicMaterial color="#1a0d06" />}
      </mesh>
      <CardMesh card={back} x={x} y={height + 0.001} z={z} w={PILE_W} h={PILE_W * 1.4} badges={false} sleeve={sleeve} />
    </group>
  )
})

/** The top card of a graveyard or exile. A click opens the whole zone, where its cards can be targeted. */
function PileTop({ card, count, x, y = 0.03, z, onClick, play }: { card: Card; count: number; x: number; y?: number; z: number; onClick: () => void; play?: Interaction | null }) {
  const cursor = useCursor()
  const fine = useFine()
  // as high as it has cards, like the library
  const height = fine ? Math.min(0.6, count * 0.006) : 0
  return (
    <group onClick={(e) => (e.stopPropagation(), e.delta < DRAGGED && onClick())} onPointerOver={() => cursor(true)} onPointerOut={() => cursor(false)}>
      {fine && count > 0 && (
        <mesh position={[x, height / 2, z]} castShadow receiveShadow>
          <boxGeometry args={[PILE_W * 0.99, height, PILE_W * 1.39]} />
          <meshStandardMaterial color="#b9b1a0" roughness={0.9} />
        </mesh>
      )}
      <CardMesh card={card} x={x} y={y + height} z={z} w={PILE_W} h={PILE_W * 1.4} badges={false} highlight={play?.highlight} uuid={play?.uuid} />
    </group>
  )
}

CameraControls.install({ THREE: { Vector2, Vector3, Vector4, Quaternion, Matrix4, Spherical, Box3, Sphere, Raycaster } })

/**
 * The camera. Seated: always from behind your seat, drag to pan and the wheel to zoom. Free orbit: drag to turn around
 * the table, right drag to pan. Middle drag turns around the table anytime, and the camera stays there until a preset is picked. The presets in useCamera move it smoothly, and it refits when the window changes size.
 */
function CameraRig({ n, fight, fan }: { n: number; fight: boolean; fan: boolean }) {
  const fine = useFine()
  const stage = isRoom(useTableArena()) && fine
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const gl = useThree((s) => s.gl)
  const size = useView()
  const set = useThree((s) => s.set)
  const invalidate = useThree((s) => s.invalidate)
  const { orbit, view, nonce, slow } = useCamera()
  const controls = useMemo(() => new CameraControls(camera, gl.domElement), [camera, gl])
  // a middle button drag frees the camera until a preset is picked
  const [loose, setLoose] = useState(false)
  const free = orbit || loose
  useEffect(() => setLoose(false), [view, nonce])
  // seated, the camera leans toward the seat being attacked or whose turn it is, until you move it yourself
  const locked = useSettings((s) => s.ui.cameraLock)
  const follow = useSettings((s) => s.ui.followActive) && !locked
  const seat = useStore((s) => (s.game?.state ? followSeat(s.game.state) : 0))
  const moved = useRef(false)
  const freeNow = useRef(free)
  useEffect(() => {
    freeNow.current = free
  }, [free])
  useEffect(() => {
    moved.current = false
    // a picked view is where the next game starts again
    if (nonce && fine && !slow) keepCamera(n, null)
  }, [view, nonce, fine, n, slow])
  // a game opens at your seat. Once the opening hands are kept the camera rises to the view from above, the same one its
  // button gives, unless you chose a view or moved it meanwhile. The setup's sample table does the same after five seconds
  const gameId = useStore((s) => s.game?.gameId)
  const begun = useStore((s) => !!s.game?.state?.step)
  const real = useStore((s) => !s.demo)
  const setup = useUi((s) => s.setupOpen)
  const led = useRef('')
  useEffect(() => {
    if (gameId && (setup || (real && !begun))) useCamera.setState({ view: { kind: 'seat' }, nonce: 0, slow: false })
  }, [real, setup, gameId, begun])
  // back from the flat board the setup's table opens with its camera move again: a view left from before would skip it
  useEffect(() => () => {
    if (useUi.getState().setupOpen) useCamera.setState({ view: { kind: 'seat' }, nonce: 0, slow: false, orbit: false })
  }, [])
  useEffect(() => {
    if (!(real || setup) || !begun || !gameId || led.current === gameId) return
    // in a game the kept hand flies down first
    const wait = setTimeout(() => {
      led.current = gameId
      const at = useCamera.getState()
      if (at.nonce || at.orbit || at.view.kind !== 'seat' || moved.current || freeNow.current) return
      useCamera.setState({ view: { kind: 'overhead' }, nonce: 1, slow: true })
    }, setup ? 5000 : 900)
    return () => clearTimeout(wait)
  }, [real, setup, begun, gameId])
  useEffect(() => {
    // a press alone moves nothing: a click on a card does not count, nor anything while the camera is locked
    const hold = () => {
      if (locked) return
      moved.current = true
      controls.smoothTime = 0.25
    }
    const keep = () => {
      if (!fine || useCamera.getState().view.kind !== 'seat') return
      const at = controls.getPosition(new Vector3())
      const to = controls.getTarget(new Vector3())
      keepCamera(n, [at.x, at.y, at.z, to.x, to.y, to.z])
    }
    controls.addEventListener('control', hold)
    controls.addEventListener('controlend', keep)
    return () => {
      controls.removeEventListener('control', hold)
      controls.removeEventListener('controlend', keep)
    }
  }, [controls, fine, n, locked])

  useEffect(() => {
    const el = gl.domElement
    const down = (e: PointerEvent) => {
      if (e.button !== 1) return
      e.preventDefault() // no autoscroll
      if (!locked) setLoose(true)
    }
    el.addEventListener('pointerdown', down)
    return () => el.removeEventListener('pointerdown', down)
  }, [gl, locked])

  useEffect(() => {
    set({ controls: controls as unknown as EventDispatcher })
    const wake = () => invalidate()
    controls.addEventListener('control', wake)
    controls.addEventListener('wake', wake)
    controls.addEventListener('update', wake)
    return () => {
      controls.removeEventListener('control', wake)
      controls.removeEventListener('wake', wake)
      controls.removeEventListener('update', wake)
      controls.dispose()
    }
  }, [controls, set, invalidate])

  const moving = useRef(false)
  const slowFrames = useRef(0)
  const thrown = useRef(new Vector3())
  const aim = useRef(new Vector3())
  useFrame((_, delta) => {
    // a frame in the middle of a camera move should take a sixtieth of a second; many slow ones in a row mean this
    // computer cannot draw the table smoothly
    if (moving.current) slowFrames.current = delta > 1 / 15 ? slowFrames.current + 1 : 0
    if (slowFrames.current === 40) useSlow.setState({ slow: true })
    // keep drawing while a move eases in, then stop
    // the first frame after a rest counts the whole rest: without the cap a move would begin with a leap
    // a big effect moves the camera only on top of where the controls have it, and is taken off again first
    camera.position.sub(thrown.current)
    moving.current = controls.update(Math.min(delta, 1 / 15))
    const big = fine && follow ? momentNow() : null
    if (big) {
      const s = swell(big.u)
      const t = performance.now() / 1000
      const { shake, push } = big.moment
      thrown.current.copy(controls.getTarget(aim.current)).sub(camera.position).multiplyScalar(push * s)
      thrown.current.x += Math.sin(t * 61) * shake * s * s
      thrown.current.y += Math.sin(t * 47 + 1) * shake * s * s
    } else thrown.current.set(0, 0, 0)
    camera.position.add(thrown.current)
    if (moving.current) invalidate()
  })

  useEffect(() => {
    const A = CameraControls.ACTION
    controls.dollyToCursor = true
    controls.minDistance = 3
    controls.maxDistance = 200
    // locked, only the view buttons move the camera
    controls.mouseButtons.left = locked ? A.NONE : orbit ? A.ROTATE : A.TRUCK
    controls.mouseButtons.middle = locked ? A.NONE : A.ROTATE
    controls.mouseButtons.right = locked ? A.NONE : A.TRUCK
    controls.mouseButtons.wheel = locked ? A.NONE : A.DOLLY
    controls.touches.one = locked ? A.NONE : orbit ? A.TOUCH_ROTATE : A.TOUCH_TRUCK
    controls.touches.two = locked ? A.NONE : A.TOUCH_DOLLY_TRUCK
    controls.touches.three = locked ? A.NONE : A.TOUCH_TRUCK
    controls.minPolarAngle = 0
    controls.maxPolarAngle = ((free ? 85 : 60) * Math.PI) / 180
    // seated, the camera stays behind the seat the view looks from: yours, or the opponent's you picked
    const angle = viewAngle(view, n)
    controls.minAzimuthAngle = free ? -Infinity : angle
    controls.maxAzimuthAngle = free ? Infinity : angle
  }, [controls, orbit, free, view, n, locked])

  const fitted = useRef('')
  const opened = useRef(-Infinity)
  useEffect(() => {
    // only the followed seat changed: leave a camera you moved, or one held still while a card is dragged
    const key = JSON.stringify([size.width, size.height, n, view, nonce])
    const leanOnly = key === fitted.current
    const opening = !fitted.current && motionOn()
    if (opening) opened.current = performance.now()
    // the view gets its last size while the table opens: the move goes on to the new place instead of leaping there
    const rising = motionOn() && performance.now() - opened.current < 3000
    fitted.current = key
    if (leanOnly && (moved.current || freeNow.current || !controls.enabled || !follow || view.kind !== 'seat')) return
    const scratch = camera.clone()
    scratch.clearViewOffset()
    scratch.aspect = size.width / Math.max(1, size.height)
    scratch.updateProjectionMatrix()
    // from above: a little tilt keeps the cards solid. The hand in front of the camera covers the lower part of the view
    const flat = tableBounds(n, fine)
    const overhead = fine && fan ? fitBox(scratch, { ...flat, maxZ: flat.maxZ - FINE_STRIPS.mine + 0.4 }, 8, 0, true, FAN_TOP + 0.02) : fitBox(scratch, flat, 0.5)
    const fit =
      view.kind === 'overhead'
        ? overhead
        : view.kind === 'board'
          ? fitBox(scratch, seatBounds(0, n, fine), 30)
          : view.kind === 'opponent' && n > 1
            ? fitBox(scratch, seatBounds(1 + (view.index % (n - 1)), n, fine), 30, viewAngle(view, n))
            : fight
              ? // low and near over the middle, with your side still in view
                fitBox(scratch, { ...tableBounds(n, true), minX: -areaW * 0.4, maxX: areaW * 0.4, minZ: -4.6 }, 46, 0, true)
              : fitBox(scratch, stage ? inRoom(tableBounds(n, fine), n) : tableBounds(n, fine), stage ? roomTilt(n) : fine ? 34 : 30, 0, fine)
    const to = follow && view.kind === 'seat' && !freeNow.current && seat > 0 && !(fine && n <= 2) ? seatPose(seat, n, fine) : null
    // the high-detail view fits closer around the table, so a small lean is all it has room for
    const lean = fine ? 0.08 : LEAN
    const dx = to ? (to.x - fit.target.x) * lean : 0
    const dz = to ? (to.z - fit.target.z) * lean : 0
    // the table opens from straight above, as the flat board shows it, and the camera leans down into its place
    if (opening) {
      void controls.setLookAt(overhead.position.x, overhead.position.y, overhead.position.z, overhead.target.x, overhead.target.y, overhead.target.z, false)
    }
    controls.smoothTime = slow ? 0.9 : setup && rising ? 0.6 : 0.25
    void controls.setLookAt(fit.position.x + dx, fit.position.y, fit.position.z + dz, fit.target.x + dx, fit.target.y, fit.target.z + dz, leanOnly ? motionOn() : rising || nonce > 0)
    const kept = opening && !real && !setup && fine && view.kind === 'seat' ? keptCamera(n) : null
    if (kept) {
      // turned as you left it, which the limits of the seated camera would not allow
      controls.minAzimuthAngle = -Infinity
      controls.maxAzimuthAngle = Infinity
      controls.maxPolarAngle = (85 * Math.PI) / 180
      setLoose(true)
      moved.current = true
      void controls.setLookAt(...kept, true)
    }
    invalidate()
    // nonce: choosing the same view again moves back to it
  }, [controls, camera, size, n, view, nonce, invalidate, follow, seat, fight, fine, stage, fan, slow, real, setup])

  return null
}

/** The camera buttons over the canvas, and their keys: H your seat, V overhead, B your board, F the next opponent, O free orbit. */
function CameraBar({ opponents, arranged, fan }: { opponents: Player[]; arranged: boolean; fan: boolean }) {
  const fine = useFine()
  const panels = useUi((s) => s.panel3d === 'all')
  const tinted = useSettings((s) => s.ui.cardTint)
  const locked = useSettings((s) => s.ui.cameraLock)
  const { orbit, view, setView, toggleOrbit } = useCamera()
  const next = view.kind === 'opponent' ? view.index + 1 : 0
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target
      if ((t instanceof HTMLElement && t.closest('input, textarea, select, [contenteditable="true"]')) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      const cam = useCamera.getState()
      const k = e.key.toLowerCase()
      if (k === 'h') cam.setView({ kind: 'seat' })
      else if (k === 'v') cam.setView({ kind: 'overhead' })
      else if (k === 'b') cam.setView({ kind: 'board' })
      else if (k === 'f' && opponents.length) cam.setView({ kind: 'opponent', index: cam.view.kind === 'opponent' ? cam.view.index + 1 : 0 })
      else if (k === 'o') cam.toggleOrbit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [opponents.length])
  const on = (kind: View['kind']) => (view.kind === kind ? 'on' : '')
  return (
    <div className="camera-bar" role="toolbar" aria-label="Camera">
      <button className={`small ${on('seat')}`} title="Your seat (H)" aria-label={fine ? 'Your seat' : undefined} onClick={() => setView({ kind: 'seat' })}>
        {fine ? <SeatIcon /> : 'Seat'}
      </button>
      <button className={`small ${on('overhead')}`} title="From above (V)" aria-label={fine ? 'From above' : undefined} onClick={() => setView({ kind: 'overhead' })}>
        {fine ? <AboveIcon /> : 'Above'}
      </button>
      <button className={`small ${on('board')}`} title="Your battlefield (B)" aria-label={fine ? 'Your battlefield' : undefined} onClick={() => setView({ kind: 'board' })}>
        {fine ? <LandIcon /> : 'Mine'}
      </button>
      {opponents.length > 0 && (
        <button className={`small ${on('opponent')}`} title="The next opponent's battlefield (F)" aria-label={fine && view.kind !== 'opponent' ? 'Next opponent' : undefined} onClick={() => setView({ kind: 'opponent', index: next })}>
          {view.kind === 'opponent' ? opponents[view.index % opponents.length].name : fine ? <SwordIcon /> : 'Opponent'}
        </button>
      )}
      {fine && (
        <button className={`small ${panels ? 'on' : ''}`} aria-pressed={panels} title="Every player's details; click a portrait for one" aria-label={fine ? 'Players' : undefined} onClick={() => useUi.setState({ panel3d: panels ? null : 'all' })} data-testid="panels-toggle">
          <PlayersIcon />
        </button>
      )}
      {fan && (
        <button className="small" title="Your whole hand in a window, to sort and filter" aria-label={fine ? 'Hand' : undefined} onClick={() => useUi.getState().setHandWindow(true)} data-testid="hand-toggle">
          <HandIcon />
        </button>
      )}
      {arranged && (
        <button className="small" title="Put the cards you moved back where the table places them" onClick={() => useArrange.getState().reset()} data-testid="reset-arrangement">
          Reset layout
        </button>
      )}
      <button className={`small ${orbit ? 'on' : ''}`} aria-pressed={orbit} title="Free orbit: drag to turn around the table (O)" aria-label={fine ? 'Free orbit' : undefined} onClick={toggleOrbit} data-testid="orbit-toggle">
        {fine ? <OrbitIcon /> : 'Orbit'}
      </button>
      <button className={`small ${locked ? 'on' : ''}`} aria-pressed={locked} title={locked ? 'The camera is locked; click to move it again' : 'Lock the camera: dragging and scrolling no longer move it, the view buttons still do'} aria-label={fine ? 'Lock the camera' : undefined} onClick={() => useSettings.getState().setUi({ cameraLock: !locked })} data-testid="camera-lock">
        {fine ? <LockIcon /> : 'Lock'}
      </button>
      {fine && (
        <button className={`small ${tinted ? 'on' : ''}`} aria-pressed={tinted} title={tinted ? "The light colors the cards; click for their true colors" : "Cards show their true colors; click for the light of the table on them"} aria-label="Colored light on the cards" onClick={() => useSettings.getState().setUi({ cardTint: !tinted })} data-testid="tint-toggle">
          <LampIcon />
        </button>
      )}
    </div>
  )
}

declare global {
  interface Window {
    /** for end-to-end tests: where a card (or a player's life plate, or a toy as toy:id) is on screen, and draw counts */
    __table3d?: { /** where the camera is */ eye: () => number[]; screenOf: (name: string) => { x: number; y: number } | null; stats: () => { frames: number; textures: number; geometries: number }; dieFace: (id: string) => { value: number; rolling: boolean } | null; textures: () => string[]; /** what in the room answers a click */ things: () => { kind: string; x: number; y: number }[]; /** the last thing of the room that was clicked */ poked: () => string | null }
  }
}

/** Set when the table draws too slowly here, to offer the flat board. */
const useSlow = create<{ slow: boolean; dismissed: boolean }>(() => ({ slow: false, dismissed: false }))

function SlowNotice() {
  const { slow, dismissed } = useSlow()
  if (!slow || dismissed) return null
  return (
    <div className="slow-notice" role="status" data-testid="slow-notice">
      <span>The 3D table is slow on this computer.</span>
      <button className="small primary" onClick={() => useSettings.getState().setUi({ view: '2d' })}>
        Use the flat board
      </button>
      <button className="small" onClick={() => useSlow.setState({ dismissed: true })}>
        Keep the table
      </button>
    </div>
  )
}

/** Lets a test find a card on the canvas, which has no elements to look up. */
function ScreenProbe() {
  const get = useThree((s) => s.get)
  useEffect(() => {
    // where a named object is on screen, and how many pixels one table unit is there, for the effects drawn over the table
    const project = (name: string) => {
      const { scene, camera, gl } = get()
      const mesh = scene.getObjectByName(name)
      if (!mesh) return null
      const world = mesh.getWorldPosition(new Vector3())
      const box = gl.domElement.getBoundingClientRect()
      const toScreen = (v: Vector3) => {
        const p = v.project(camera)
        return { x: box.left + ((p.x + 1) / 2) * box.width, y: box.top + ((1 - p.y) / 2) * box.height }
      }
      const side = toScreen(world.clone().add(new Vector3(1, 0, 0).applyQuaternion(camera.quaternion)))
      const at = toScreen(world)
      return { ...at, unit: Math.hypot(side.x - at.x, side.y - at.y) }
    }
    setProjector(project)
    window.__table3d = {
      eye: () => get().camera.position.toArray(),
      screenOf(cardId) {
        const p = project(cardId)
        return p && { x: p.x, y: p.y }
      },
      // the things of the room that answer a click, and the last one that did
      things() {
        const { scene, camera, gl } = get()
        const box = gl.domElement.getBoundingClientRect()
        const found: { kind: string; x: number; y: number }[] = []
        const holder = scene.getObjectByName('room:things')
        const pokes = holder?.userData.pokes as Pokes | undefined
        for (const t of pokes ? [...pokes.things, ...pokes.pets.filter((p) => !p.gone)] : []) {
          const at = t.sheet ? t.sheet.reduce((a, b) => a.add(b), new Vector3()).divideScalar(4) : t.at.clone()
          const p = at.applyMatrix4(holder!.matrixWorld).project(camera)
          if (p.z < 1) found.push({ kind: t.kind, x: box.left + ((p.x + 1) / 2) * box.width, y: box.top + ((1 - p.y) / 2) * box.height })
        }
        return found
      },
      poked: () => (get().scene.getObjectByName('room:things')?.userData.pokes as Pokes | undefined)?.last() ?? null,
      dieFace(id) {
        const body = get().scene.getObjectByName(`toy:${id}`)?.getObjectByName('die-body')
        const shape = body && shapeOf(body.userData.sides)
        if (!body || !shape) return null
        const q = body.getWorldQuaternion(new Quaternion())
        const up = new Vector3(0, 1, 0)
        const top = shape.faces.reduce((a, b) => (b.normal.clone().applyQuaternion(q).dot(up) > a.normal.clone().applyQuaternion(q).dot(up) ? b : a))
        return { value: top.value, rolling: !!body.userData.rolling }
      },
      textures: textureKeys,
      stats() {
        const { info } = get().gl
        return { frames: info.render.frame, textures: info.memory.textures, geometries: info.memory.geometries }
      },
    }
    return () => {
      setProjector(null)
      delete window.__table3d
    }
  }, [get])
  return null
}

function TableTop({ bounds }: { bounds: Bounds }) {
  const texture = useMemo(
    () =>
      canvasTexture(
        (ctx, w, h) => {
          const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.7)
          g.addColorStop(0, '#1a2a25')
          g.addColorStop(0.6, '#111b18')
          g.addColorStop(1, '#0b1210')
          ctx.fillStyle = g
          ctx.fillRect(0, 0, w, h)
        },
        256,
        256,
      ),
    [],
  )
  useEffect(() => () => texture.dispose(), [texture])
  const mid: [number, number, number] = [(bounds.minX + bounds.maxX) / 2, 0, (bounds.minZ + bounds.maxZ) / 2]
  return (
    <>
      <mesh rotation-x={FLAT} position={mid}>
        <planeGeometry args={[bounds.maxX - bounds.minX + 4, bounds.maxZ - bounds.minZ + 4]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <group name="table:middle" position={mid} />
    </>
  )
}

/** A card dragged from the hand bar below the table: dropping it anywhere on the table plays it (handDrop). */
/** The game drawn as a 3D table. Prompts, panels and the hand bar stay in the page around it. */
const NONE: Record<string, Spot> = {}
const NO_TOYS: Toy[] = []

/**
 * A lost context usually comes back by itself within a moment (a driver reset); give up only when it does not. A canvas
 * that was replaced (Regular and High detail each have their own) loses its context for good, which is no failure.
 */
function watchLost(canvas: HTMLCanvasElement, gone: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    timer = setTimeout(() => canvas.isConnected && gone(), 3000)
  })
  canvas.addEventListener('webglcontextrestored', () => clearTimeout(timer))
}

export default function Table3D({ fan = false }: { fan?: boolean }) {
  const state = useStore((s) => s.game?.state ?? null)
  const prompt = useStore((s) => s.game?.prompt ?? null)
  const gameId = useStore((s) => s.game?.gameId ?? '')
  const arranged = useArrange((s) => (s.gameId === gameId ? s.cards : NONE))
  const toys = useStore((s) => s.game?.toys ?? NO_TOYS)
  const cardRolls = useStore((s) => s.game?.cardRolls ?? NO_TOYS)
  // revealed cards the store kept past the update that showed them: a hand played revealed
  const keptRevealed = useStore((s) => s.game?.shown?.revealed)
  // a card's dice lie in the middle of the roller's near edge, away from the toy bar's toys at the left
  const shown = useMemo(() => [...toys, ...cardRolls.map((t, i) => ({ ...t, x: (i - (cardRolls.length - 1) / 2) * 1.5, z: areaD / 2 - 0.6 }))], [toys, cardRolls])
  // table toys live on this server, not on another XMage server
  const canAddToys = useStore((s) => !!s.game && !s.game.watching && !s.game.replay && !s.remote)
  const shareRows = useSettings((s) => s.ui.rowSharing)
  const combat = useMemo(() => (state ? combatSets(state) : { attackers: new Set<string>(), blockers: new Set<string>() }), [state])
  const n = state?.players.length ?? 0
  const fine = useFine()
  // the same pose objects every render, so a seat whose player did not change is not redrawn
  const poses = useMemo(() => Array.from({ length: n }, (_, i) => seatPose(i, n, fine)), [n, fine])
  const bounds = useMemo(() => tableBounds(n, fine), [n, fine])
  // the stack hangs beside the table, clear of the portrait at its corner
  // four players fill the width of the view: nearer, or the pile runs off the screen
  const stackX = bounds.maxX + (n === 4 ? 0.25 : 0.7)
  const face = useCamera((s) => viewAngle(s.view, n))
  // creatures meet in the middle once the blocks are made. While you choose blockers they stay where you
  // click them, and once they have met they stay together until the combat ends
  const met = useRef(false)
  const step = state?.step
  const attacked = !!state?.players.some((p) => p.you && state.combat.some((g) => g.defenderId === p.id || p.battlefield.some((c) => c.id === g.defenderId)))
  const choosing = step === 'DECLARE_BLOCKERS' && attacked && (prompt?.type !== 'GAME_SELECT' || optionIds(prompt, 'possibleBlockers').length > 0 || !!state?.players.some((p) => p.you && p.battlefield.some((c) => c.canBlock)))
  const inFight = fine && n <= 4 && !!state?.combat.length && (step === 'DECLARE_BLOCKERS' || step === 'END_COMBAT' || inDamage(step))
  met.current = inFight && (met.current || !choosing)
  const meets = met.current
  const fight = useMemo(() => {
    if (!meets || !state) return null
    const order = seatOrder(state.players)
    return fightSpots(state.combat, (id) => poses[order.findIndex((p) => p.id === id || p.battlefield.some((c) => c.id === id))] ?? null, n === 2 ? 16 : 9)
  }, [meets, state, poses, n])
  const dealt = useMemo(() => {
    const most: Record<string, number> = {}
    if (fine && state) for (const { victim, total } of commanderDamage(state).values()) most[victim] = Math.max(most[victim] ?? 0, total)
    return most
  }, [fine, state])
  const arena = useTableArena()
  const tinted = useSettings((s) => s.ui.cardTint)
  // the graphics card dropped the drawing and did not give it back: the error card around the table offers the flat board
  const [lost, setLost] = useState(false)
  if (lost) throw new Error('The graphics card stopped drawing the 3D table (WebGL context lost)')
  if (!state) return null
  const seats = seatOrder(state.players)
  const table = { seats, cardIds: new Set(seats.flatMap((p) => p.battlefield.map((c) => c.id))) }
  const me = seats[0]?.you ? seats[0] : null
  const style = tableStyle(arena)
  const plain = { ...style, lamp: '#ffffff', sky: '#ffffff' }
  return (
    <div className={`table3d ${fine ? 'fine' : ''} ${fine && isRoom(arena) ? 'wide' : ''}`} data-testid="table3d" style={fine ? { backgroundImage: isRoom(arena) ? 'none' : `linear-gradient(#0009, #000b), url(${arenaUrl(style.room)})` } : undefined} onDragOver={dragOver} onDragLeave={dragLeave} onDrop={drop}>
      {/* another canvas for the other look: shadows are set up once, when it is made */}
      <Canvas key={String(fine)} shadows={fine ? 'percentage' : false} frameloop="demand" dpr={[1, 2]} flat gl={{ preserveDrawingBuffer: true }} camera={{ fov: 40, near: 1, far: 800 }} onPointerMissed={() => useHover.getState().setHover(null)} onCreated={({ gl }) => watchLost(gl.domElement, () => setLost(true))}>
        {!fine && <color attach="background" args={['#0b1210']} />}
        {/* only the dice have lit materials; everything else is flat */}
        {fine ? (
          <Lamp bounds={bounds} style={tinted ? style : plain} fight={combat.attackers.size > 0} />
        ) : (
          <>
            <ambientLight intensity={1.6} />
            <directionalLight position={[6, 14, 9]} intensity={2.2} />
          </>
        )}
        {fine && isRoom(arena) && <Overscan />}
        <CameraRig n={n} fight={meets && n === 2} fan={fan} />
        <ScreenProbe />
        {fine && isRoom(arena) ? <Stage arena={arena} bounds={bounds} /> : fine ? <Room bounds={bounds} style={style} /> : <TableTop bounds={bounds} />}
        {fine && <BigMoment bounds={bounds} />}
        {fine && <FullLayer />}
        {fine && <FloatingStack stack={state.stack} x={stackX} z={0.5} />}
        <ToyTable.Provider value={table}>
        {seats.map((player, i) => (
          <Seat
            key={player.id}
            face={face}
            gameId={gameId}
            toys={toysOf(shown, player, seats)}
            arranged={player.you ? arranged : NONE}
            player={player}
            pose={poses[i]}
            hand={player.you ? state.hand : knownHand({ revealed: keptRevealed ?? state.revealed, otherHands: state.otherHands }, player)}
            prompt={prompt}
            step={state.step}
            attackers={combat.attackers}
            blockers={combat.blockers}
            shareRows={shareRows}
            dealt={dealt[player.name] ?? 0}
            fight={fight}
            fan={fan}
          />
        ))}
        </ToyTable.Provider>
        {fan && me && <HandFan cards={state.hand} prompt={prompt} step={state.step} colors={HL} />}
        <Arrows state={state} stackX={fine ? stackX : bounds.maxX - 0.4} />
      </Canvas>
      {me && canAddToys && <ToyBar me={me} seats={n} count={toys.filter((t) => t.on === me.id).length} />}
      <SlowNotice />
      <CameraBar opponents={seats.slice(1)} arranged={Object.keys(arranged).length > 0} fan={fan} />
    </div>
  )
}
