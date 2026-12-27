import { useFrame, useThree } from '@react-three/fiber'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { BoxGeometry, ConeGeometry, Quaternion, QuadraticBezierCurve3, TubeGeometry, Vector3 } from 'three'
import type { Game } from '../../../protocol/messages'
import { motionOn, useFx } from '../../../lib/fx/useFx'
import { inDamage } from '../../../lib/fx/combat'
import { seatColors } from '../../../lib/seats'
import { stackOwner } from '../../../lib/stackOwner'
import { useSettings } from '../../../lib/useSettings'
import { useUi } from '../../../lib/useUi'
import { useHover } from '../../../lib/hover'
import { useStore } from '../../../state/store'
import { isDefenderPrompt } from '../declare'

type Kind = 'attack' | 'block' | 'target' | 'proposed'
/** the theme's accent, for three, which cannot read a CSS variable */
const ACCENT = '#e9c566'
const LIFT = 0.15
/** seconds an arrow takes to draw itself */
const DRAW = 0.35

interface Arrow {
  id: string
  kind: Kind
  color: string
  /** the stack entry a target arrow belongs to */
  stack?: string
  from: [number, number, number]
  to: [number, number, number]
  /** the cards or players at its ends */
  ends: [string, string]
}

/** One arrow: an arc above the table that draws itself, with a head at the end. A block ends in a flat bar, a proposed attack is dotted. */
const ArcArrow = memo(function ArcArrow({ kind, color, from, to, faded }: Omit<Arrow, 'id' | 'stack' | 'ends'> & { faded: boolean }) {
  const { tube, head, at, turn, dots } = useMemo(() => {
    const a = new Vector3(from[0], from[1] + LIFT, from[2])
    const b = new Vector3(to[0], to[1] + LIFT, to[2])
    const mid = a.clone().lerp(b, 0.5)
    mid.y += Math.min(3, a.distanceTo(b) * 0.25)
    const curve = new QuadraticBezierCurve3(a, mid, b)
    // the head ends on the target, the tube stops at its base
    const end = curve.getPointAt(0.94)
    const tangent = curve.getTangentAt(0.97)
    return {
      tube: new TubeGeometry(new QuadraticBezierCurve3(a, mid, end), 32, 0.05, 6),
      head: kind === 'block' ? new BoxGeometry(0.46, 0.08, 0.12) : new ConeGeometry(0.16, 0.42, 10),
      at: end.clone().lerp(b, 0.5),
      turn: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), tangent),
      dots: kind === 'proposed' ? Array.from({ length: 18 }, (_, i) => curve.getPointAt(i / 19)) : [],
    }
  }, [kind, from, to])
  useEffect(
    () => () => {
      tube.dispose()
      head.dispose()
    },
    [tube, head],
  )
  const drawn = useRef(motionOn() ? 0 : 1)
  const [done, setDone] = useState(drawn.current === 1)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => invalidate(), [invalidate, faded])
  useFrame((_, delta) => {
    if (drawn.current >= 1) return
    drawn.current = Math.min(1, drawn.current + Math.min(delta, 0.05) / DRAW)
    tube.setDrawRange(0, Math.floor((tube.index?.count ?? 0) * drawn.current))
    if (drawn.current === 1) setDone(true)
    invalidate()
  })
  const opacity = faded ? 0.15 : 0.92
  const paint = <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} />
  return (
    <group raycast={() => null}>
      {dots.length ? (
        dots.map((p, i) => (
          <mesh key={i} position={p} raycast={() => null}>
            <sphereGeometry args={[0.06, 8, 8]} />
            {paint}
          </mesh>
        ))
      ) : (
        <mesh geometry={tube} raycast={() => null}>
          {paint}
        </mesh>
      )}
      {done && (
        <mesh geometry={head} position={at} quaternion={turn} raycast={() => null}>
          {paint}
        </mesh>
      )}
    </group>
  )
})

const same = (a: Arrow[], b: Arrow[]) => JSON.stringify(a) === JSON.stringify(b)

/**
 * Attackers to what they attack, blockers to their attacker, and stack items to their targets, in seat colours like the
 * 2D arrows. A stack item's arrow starts at the right edge of the table, the side the stack panel is on. Ends are found
 * by object name.
 */
export function Arrows({ state, stackX }: { state: Game; stackX: number }) {
  const enabled = useSettings((s) => s.ui.arrows)
  const colored = useSettings((s) => s.ui.seatColors)
  const hover = useUi((s) => s.hoverStack)
  const card = useHover((s) => s.cardId)
  const pick = useUi((s) => s.attackPick)
  const prompt = useStore((s) => s.game?.prompt)
  const seen = useFx((s) => s.owners)
  const get = useThree((s) => s.get)
  const [arrows, setArrows] = useState<Arrow[]>([])

  // a passive effect runs after every seat has placed its cards for this state
  useEffect(() => {
    if (!enabled) {
      setArrows([])
      return
    }
    const colors = seatColors(state.players, colored)
    const color = (playerId: string | undefined) => (colored && playerId ? (colors[playerId] ?? ACCENT) : ACCENT)
    const holder = (id: string) => state.players.find((p) => p.battlefield.some((c) => c.id === id))?.id
    const compute = () => {
      const { scene } = get()
      scene.updateMatrixWorld()
      const at = (id: string): [number, number, number] | null => {
        const o = scene.getObjectByName(id)
        if (!o) return null
        const p = o.getWorldPosition(new Vector3())
        return [p.x, p.y, p.z]
      }
      const out: Arrow[] = []
      const add = (id: string, kind: Kind, tint: string, from: [number, number, number] | null, fromId: string, toId: string, stack?: string) => {
        const to = at(toId)
        if (from && to) out.push({ id, kind, color: tint, stack, from, to, ends: [fromId, toId] })
      }
      for (const g of state.combat) {
        for (const attacker of g.attackers) add(`a-${attacker}`, 'attack', color(holder(attacker)), at(attacker), attacker, g.defenderId)
        for (const blocker of g.blockers) for (const attacker of g.attackers) add(`b-${blocker}-${attacker}`, 'block', color(holder(blocker)), at(blocker), blocker, attacker)
      }
      if (pick && isDefenderPrompt(state, prompt)) for (const target of prompt?.event.targets ?? []) add(`p-${target}`, 'proposed', color(state.myPlayerId), at(pick.attacker), pick.attacker, target)
      state.stack.forEach((item, i) => {
        const tint = color(stackOwner(state, item, seen)?.id)
        for (const target of new Set(item.targets)) add(`t-${item.id}-${target}`, 'target', tint, [stackX, 0.5, i * 0.6], item.id, target, item.id)
      })
      setArrows((prev) => (same(prev, out) ? prev : out))
    }
    compute()
    // cards glide to their places, the ends are read again once they are there
    const settle = setTimeout(compute, 450 / (useSettings.getState().ui.animSpeed || 1))
    return () => clearTimeout(settle)
  }, [state, enabled, colored, pick, prompt, seen, get, stackX])

  // the arrows step back while the blows land, as on the flat board
  const struck = motionOn() && inDamage(state.step)
  // those of the card under the pointer stand out
  const pointed = !!card && arrows.some((a) => a.ends.includes(card))
  return (
    <>
      {arrows.map((a) => (
        <ArcArrow key={a.id} kind={a.kind} color={a.color} from={a.from} to={a.to} faded={(pointed && !a.ends.includes(card)) || (!!hover && a.stack !== hover) || (struck && (a.kind === 'attack' || a.kind === 'block'))} />
      ))}
    </>
  )
}
