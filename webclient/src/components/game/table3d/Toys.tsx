import { useThree, type ThreeEvent } from '@react-three/fiber'
import { createContext, memo, useContext, useRef, useState } from 'react'
import { Plane, Raycaster, Vector3 } from 'three'
import type { Player, Toy } from '../../../protocol/messages'
import { useStore } from '../../../state/store'
import { useToyActions, useToyEdit } from '../ToysUi'
import { isCardRoll } from '../../../lib/cardRolls'
import { Die } from './Dice'
import { shapeOf } from './diceShapes'
import { DRAGGED, FLAT, useCursor, useLabel } from './parts'
import { useFine } from './useFine'
import { areaD, seatWidth, toSeatFrame, type SeatPose } from './seats'

/** What a toy needs to know about the table to be dropped somewhere else. */
export const ToyTable = createContext<{ seats: Player[]; cardIds: Set<string> }>({ seats: [], cardIds: new Set() })

const FLOAT = 0.3
const TABLE = new Plane(new Vector3(0, 1, 0), 0)

/** Splits a note into short lines for its label. */
function lines(text: string, width = 22, max = 4): string[] {
  const out: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    if (line && (line + ' ' + word).length > width) {
      out.push(line)
      line = word
    } else line = line ? `${line} ${word}` : word
  }
  if (line) out.push(line)
  return out.length > max ? [...out.slice(0, max - 1), out[max - 1] + '…'] : out.length ? out : ['Note']
}

/** How a toy looks: a d6, d20 or coin is a real one lying on the table, other dice, counters and notes are labels. */
function Look({ toy, turn, floor }: { toy: Toy; turn: number; floor: number }) {
  if (toy.kind === 'die' && shapeOf(toy.sides)) return <Die toy={toy} turn={turn} floor={floor} />
  return <Label3D toy={toy} turn={turn} />
}

function Label3D({ toy, turn }: { toy: Toy; turn: number }) {
  const die = toy.kind === 'die'
  const coin = die && toy.sides === 2
  const text = toy.kind === 'note' ? lines(toy.text) : die ? [coin ? (toy.value === 1 ? 'H' : 'T') : String(toy.value)] : [toy.text || 'Counter', String(toy.value)]
  const [w, h] = die ? [0.44, 0.44] : toy.kind === 'note' ? [1.7, 0.22 + 0.18 * text.length] : [1.0, 0.5]
  const [bg, fg, border] = die ? (coin ? ['#d8a63f', '#2a1d07', '#8a6f33'] : ['#f2efe6', '#1d1a12', '#b9b2a0']) : toy.kind === 'note' ? ['#f6e27a', '#2a2205', '#c9b24a'] : ['#2a1d07', '#f3d68a', '#d8a63f']
  const texture = useLabel(text, bg, fg, border, Math.round(w * 200), Math.round(h * 200))
  return (
    <>
      {die && (
        <mesh position-y={-0.22}>
          {coin ? <cylinderGeometry args={[0.26, 0.26, 0.06, 24]} /> : <boxGeometry args={[0.44, 0.44, 0.44]} />}
          <meshBasicMaterial color={bg} toneMapped={false} />
        </mesh>
      )}
      <mesh rotation={[FLAT, 0, turn]} position-y={coin ? -0.18 : 0.001}>
        {coin ? <circleGeometry args={[0.25, 24]} /> : <planeGeometry args={[w, h]} />}
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
    </>
  )
}

/**
 * A toy in a seat's frame. Players drag it to another place, onto another seat or onto a card, and click it to use it
 * (see useToyActions). Spectators only see it.
 */
export const ToyPiece = memo(function ToyPiece({ toy, x, z, seat, turn, small = false }: { toy: Toy; x: number; z: number; seat: SeatPose; turn: number; small?: boolean }) {
  const { canEdit, click, secondary } = useToyActions()
  const { seats, cardIds } = useContext(ToyTable)
  const fine = useFine()
  const get = useThree((s) => s.get)
  const cursor = useCursor()
  const [drag, setDrag] = useState<{ x: number; z: number } | null>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  const moved = useRef(false)

  // the inverse of the seat's turn, so the toy follows the pointer while it stays a child of its seat
  const local = (p: Vector3) => {
    const dx = p.x - seat.x
    const dz = p.z - seat.z
    return { x: dx * Math.cos(seat.angle) - dz * Math.sin(seat.angle), z: dx * Math.sin(seat.angle) + dz * Math.cos(seat.angle) }
  }
  const camera = (on: boolean) => {
    const controls = get().controls as unknown as { enabled: boolean } | null
    if (controls) controls.enabled = on
  }

  const down = (e: ThreeEvent<PointerEvent>) => {
    if (!canEdit || isCardRoll(toy) || e.button !== 0) return
    e.stopPropagation()
    start.current = { x: e.clientX, y: e.clientY }
    moved.current = false
    camera(false)
    ;(e.target as Element).setPointerCapture(e.pointerId)
  }
  const move = (e: ThreeEvent<PointerEvent>) => {
    if (!start.current) return
    if (!moved.current && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) < DRAGGED) return
    moved.current = true
    const p = e.ray.intersectPlane(TABLE, new Vector3())
    if (p) setDrag(local(p))
  }
  const up = (e: ThreeEvent<PointerEvent>) => {
    if (!start.current) return
    ;(e.target as Element).releasePointerCapture(e.pointerId)
    camera(true)
    start.current = null
    setDrag(null)
    if (!moved.current) return click(toy, e.shiftKey)
    // dropped on a permanent: the toy sits on it and moves with it; anywhere else: on the nearest seat
    const hit = new Raycaster(e.ray.origin, e.ray.direction).intersectObjects(get().scene.children, true).find((h) => cardIds.has(h.object.name))
    if (hit) return void useStore.getState().toy('toyMove', { id: toy.id, on: hit.object.name, x: 0, z: 0 })
    const p = e.ray.intersectPlane(TABLE, new Vector3())
    if (!p) return
    const spot = toSeatFrame(p.x, p.z, seats.length, fine)
    const owner = seats[spot.seat]
    if (owner) void useStore.getState().toy('toyMove', { id: toy.id, on: owner.id, x: spot.x, z: spot.z })
  }

  const at = drag ?? { x, z }
  const scale = small ? 0.8 : 1.4
  return (
    <group
      name={`toy:${toy.id}`}
      scale={scale}
      position={[at.x, FLOAT + (drag ? 0.3 : 0), at.z]}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onContextMenu={(e) => {
        e.nativeEvent.preventDefault()
        e.stopPropagation()
        secondary(toy)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        cursor(canEdit && !isCardRoll(toy))
      }}
      onPointerOut={() => cursor(false)}
    >
      <Look toy={toy} turn={turn} floor={-FLOAT / scale} />
    </group>
  )
})

/** The buttons that put a new toy on your side of the table, for players only. */
export function ToyBar({ me, count, seats }: { me: Player; count: number; seats: number }) {
  const fine = useFine()
  const toy = useStore((s) => s.toy)
  const open = useToyEdit((s) => s.open)
  // new toys line up along the near-left of your battlefield
  const spot = () => ({ on: me.id, x: -seatWidth(seats, fine) / 2 + 1.2 + (count % 6) * 1.5, z: areaD / 2 - 0.6 - Math.floor(count / 6) * 1.0 })
  const add = (kind: Toy['kind'], extra: { sides?: number; value?: number; text?: string } = {}) => void toy('toyAdd', { kind, ...spot(), ...extra })
  return (
    <div className="toy-bar" role="toolbar" aria-label="Table toys" data-testid="toy-bar">
      <span className="muted small-text">Toys</span>
      <button className="small" title="Roll a six-sided die" onClick={() => add('die', { sides: 6 })}>
        d6
      </button>
      <button className="small" title="Roll a twenty-sided die" onClick={() => add('die', { sides: 20 })}>
        d20
      </button>
      <button className="small" title="Flip a coin" onClick={() => add('die', { sides: 2 })}>
        Coin
      </button>
      <button className="small" title="A counter: click +1, right click −1" onClick={() => open({ title: 'Name the counter', initial: '', max: 24, multiline: false, save: (text) => add('counter', { text, value: 0 }) })}>
        Counter
      </button>
      <button className="small" title="A note everyone can read" onClick={() => open({ title: 'Write a note', initial: '', max: 200, multiline: true, save: (text) => add('note', { text }) })}>
        Note
      </button>
    </div>
  )
}

