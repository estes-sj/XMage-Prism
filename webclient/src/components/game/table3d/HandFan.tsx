import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ShapeGeometry, type Group, type PerspectiveCamera } from 'three'
import type { Card, Prompt } from '../../../protocol/messages'
import { useHover } from '../../../lib/hover'
import { motionOn } from '../../../lib/fx/useFx'
import { useStore } from '../../../state/store'
import { useHandView } from '../Hand'
import { isRoom } from '../../../lib/looks'
import { useTableArena } from '../../../lib/tableArena'
import { useDropHint } from '../handDrop'
import { cardInteraction } from '../interaction'
import type { Highlight } from '../../CardTile'
import { cardShape, useCardTexture } from './fine'
import { fanSlot, type FanSlot } from './fan'
import { DRAGGED, useCursor, useHeldCamera } from './parts'
import { useView, viewRect } from './view'

const DEPTH = 2
/** a card let go above this height of the view (-1 to 1) is played */
const PLAY_ABOVE = -0.45

/** Your hand, held in front of the camera: it stays at the bottom of the view however the camera moves. */
/** the column of the log and the stack at its widest, in pixels (--sidebar-w in room.css) */
const LOG_WIDE = 338

export function HandFan({ cards, prompt, step, colors }: { cards: Card[]; prompt: Prompt | null; step: string | null; colors: Record<NonNullable<Highlight>, string> }) {
  const ref = useRef<Group>(null)
  const size = useView()
  const fov = useThree((s) => (s.camera as PerspectiveCamera).fov)
  const { sorted, matches } = useHandView(cards, (c) => cardInteraction(prompt, c, true, step))
  const hovered = useHover((s) => s.cardId)
  // after the camera rig's own frame, which is mounted first
  useFrame(({ camera }) => {
    ref.current?.position.copy(camera.position)
    ref.current?.quaternion.copy(camera.quaternion)
  })
  const hh = Math.tan((fov * Math.PI) / 360) * DEPTH
  const hw = (hh * size.width) / Math.max(1, size.height)
  // in a room the log and the stack lie over the table at its right: a large hand stays clear of them, narrower, not moved
  const beside = isRoom(useTableArena())
  const free = beside ? Math.max(hw * 0.5, hw - (2 * hw * LOG_WIDE) / size.width) : hw
  return (
    <group ref={ref}>
      {sorted.map((card, i) => {
        const it = cardInteraction(prompt, card, true, step)
        return <FanCard key={card.id} card={card} order={i} slot={fanSlot(i, sorted.length, hw, hh, free)} hw={hw} hh={hh} hot={hovered === card.id} dim={!matches(card)} color={it?.highlight ? colors[it.highlight] : null} uuid={it?.uuid || null} />
      })}
    </group>
  )
}

function FanCard({ card, order, slot, hw, hh, hot, dim, color, uuid }: { card: Card; order: number; slot: FanSlot; hw: number; hh: number; hot: boolean; dim: boolean; color: string | null; uuid: string | null }) {
  const { x, y, turn, w } = slot
  const h = w * 1.4
  const texture = useCardTexture(card)
  const get = useThree((s) => s.get)
  const invalidate = useThree((s) => s.invalidate)
  const cursor = useCursor()
  const body = useRef<Group>(null)
  const placed = useRef(false)
  const start = useRef<{ x: number; y: number } | null>(null)
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const dragging = !!drag
  useEffect(() => {
    if (!dragging) return
    useDropHint.setState({ on: true })
    return () => useDropHint.setState({ on: false })
  }, [dragging])
  // a card that leaves the hand under the pointer sends no pointer-out
  useEffect(() => () => void (useHover.getState().cardId === card.id && useHover.getState().setHover(null)), [card.id])
  // the card pointed at stands whole on the bottom edge, larger
  const big = Math.max(1.45, Math.min(1.9, (hh * 1.05) / h))
  const to = drag ? { ...drag, turn: 0, s: 1 } : hot ? { x: Math.max(-hw + (w * big) / 2, Math.min(hw - (w * big) / 2, x)), y: -hh + (h * big) / 2, turn: 0, s: big } : { x, y, turn, s: 1 }
  const at = hot && !drag ? to : null
  useEffect(() => {
    if (!at) return
    // the card is readable where it stands: the preview puts its text beside it
    const r = viewRect(get().gl.domElement)
    const k = r.width / (2 * hw)
    const [cw, ch] = [w * big * k, h * big * k]
    useHover.setState({ shown: new DOMRect(r.left + r.width / 2 + at.x * k - cw / 2, r.top + r.height - ch, cw, ch) })
    return () => useHover.setState({ shown: null })
  }, [get, at?.x, w, h, big, hw])
  const goal = useRef(to)
  goal.current = to
  useEffect(() => invalidate(), [invalidate, to.x, to.y, to.turn, to.s, dim, color])
  useFrame((_, delta) => {
    const g = body.current
    if (!g) return
    const want = goal.current
    // a new card comes in from the library's side
    if (!placed.current) g.position.set(motionOn() ? hw : want.x, want.y, 0)
    placed.current = true
    const t = motionOn() ? 1 - Math.exp(-Math.min(delta, 0.05) * 16) : 1
    const dx = want.x - g.position.x
    const dy = want.y - g.position.y
    const dt = want.turn - g.rotation.z
    const ds = want.s - g.scale.x
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(dt) + Math.abs(ds) < 0.002) {
      g.position.set(want.x, want.y, 0)
      g.rotation.z = want.turn
      g.scale.setScalar(want.s)
      return
    }
    g.position.set(g.position.x + dx * t, g.position.y + dy * t, 0)
    g.rotation.z += dt * t
    g.scale.setScalar(g.scale.x + ds * t)
    invalidate()
  })
  const camera = useHeldCamera(() => {
    start.current = null
    setDrag(null)
  })
  const view = (e: PointerEvent) => {
    const r = viewRect(get().gl.domElement)
    return { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 }
  }
  const release = () => {
    camera(true)
    start.current = null
    setDrag(null)
  }
  const down = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (e.button !== 0) return
    start.current = { x: e.clientX, y: e.clientY }
    camera(false)
    ;(e.target as Element).setPointerCapture(e.pointerId)
  }
  const move = (e: ThreeEvent<PointerEvent>) => {
    if (!start.current || !uuid) return
    if (!drag && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) < DRAGGED) return
    const v = view(e.nativeEvent)
    setDrag({ x: v.x * hw, y: v.y * hh })
  }
  const up = (e: ThreeEvent<PointerEvent>) => {
    if (!start.current) return
    ;(e.target as Element).releasePointerCapture(e.pointerId)
    const play = uuid && (!drag || view(e.nativeEvent).y > PLAY_ABOVE)
    release()
    if (play) void useStore.getState().answerUuid(uuid)
  }
  const { face } = cardShape(w, h)
  // a little larger all round, for the colored edge
  const edge = useMemo(() => new ShapeGeometry(cardShape(w + 0.022, h + 0.022).outline, 5), [w, h])
  useEffect(() => () => edge.dispose(), [edge])
  const above = 100 + (hot || drag ? 200 : order * 2)
  return (
    <>
      {/* what the pointer meets keeps still, so a card that rises does not cover its neighbors */}
      <mesh
        name={card.id}
        position={[x, y, -DEPTH + order * 0.001]}
        rotation-z={turn}
        geometry={face}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onClick={(e) => e.stopPropagation()}
        onPointerOver={(e) => (e.stopPropagation(), useHover.getState().setHover(card.id), cursor(!!uuid))}
        onPointerOut={() => (useHover.getState().cardId === card.id && useHover.getState().setHover(null), cursor(false))}
      >
        <meshBasicMaterial transparent opacity={0} depthWrite={false} depthTest={false} />
      </mesh>
      <group position-z={-DEPTH}>
        <group ref={body}>
          <mesh geometry={edge} renderOrder={above} raycast={() => null}>
            <meshBasicMaterial color={color ?? '#07090b'} transparent depthTest={false} depthWrite={false} toneMapped={false} />
          </mesh>
          <mesh geometry={face} renderOrder={above + 1} raycast={() => null}>
            <meshBasicMaterial key={texture?.uuid ?? 'none'} map={texture} color={!texture ? '#333' : dim ? '#666' : '#fff'} transparent depthTest={false} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </>
  )
}
