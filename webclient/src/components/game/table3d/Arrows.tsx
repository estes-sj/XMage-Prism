import { useThree } from '@react-three/fiber'
import { memo, useEffect, useMemo, useState } from 'react'
import { ConeGeometry, Quaternion, QuadraticBezierCurve3, TubeGeometry, Vector3 } from 'three'
import type { Game } from '../../../protocol/messages'
import { useSettings } from '../../../lib/useSettings'

type Kind = 'attack' | 'block' | 'target'
const COLOR: Record<Kind, string> = { attack: '#ee6464', block: '#4f97e8', target: '#d8a63f' }
const LIFT = 0.15

interface Arrow {
  id: string
  kind: Kind
  from: [number, number, number]
  to: [number, number, number]
}

/** One arrow: an arc above the table with a head at the end. */
const ArcArrow = memo(function ArcArrow({ kind, from, to }: Omit<Arrow, 'id'>) {
  const { tube, head, at, turn } = useMemo(() => {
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
      head: new ConeGeometry(0.16, 0.42, 10),
      at: end.clone().lerp(b, 0.5),
      turn: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), tangent),
    }
  }, [from, to])
  useEffect(
    () => () => {
      tube.dispose()
      head.dispose()
    },
    [tube, head],
  )
  return (
    <group raycast={() => null}>
      <mesh geometry={tube} raycast={() => null}>
        <meshBasicMaterial color={COLOR[kind]} transparent opacity={0.9} toneMapped={false} />
      </mesh>
      <mesh geometry={head} position={at} quaternion={turn} raycast={() => null}>
        <meshBasicMaterial color={COLOR[kind]} toneMapped={false} />
      </mesh>
    </group>
  )
})

const same = (a: Arrow[], b: Arrow[]) => JSON.stringify(a) === JSON.stringify(b)

/**
 * Attackers to what they attack, blockers to their attacker, and stack items to their targets, like the 2D arrows. A
 * stack item's arrow starts at the right edge of the table, the side the stack panel is on. Ends are found by object name.
 */
export function Arrows({ state, stackX }: { state: Game; stackX: number }) {
  const enabled = useSettings((s) => s.ui.arrows)
  const get = useThree((s) => s.get)
  const [arrows, setArrows] = useState<Arrow[]>([])

  // a passive effect runs after every seat has placed its cards for this state
  useEffect(() => {
    if (!enabled) {
      setArrows([])
      return
    }
    const { scene } = get()
    scene.updateMatrixWorld()
    const at = (id: string): [number, number, number] | null => {
      const o = scene.getObjectByName(id)
      if (!o) return null
      const p = o.getWorldPosition(new Vector3())
      return [p.x, p.y, p.z]
    }
    const out: Arrow[] = []
    const add = (id: string, kind: Kind, from: [number, number, number] | null, toId: string) => {
      const to = at(toId)
      if (from && to) out.push({ id, kind, from, to })
    }
    for (const g of state.combat) {
      for (const attacker of g.attackers) add(`a-${attacker}`, 'attack', at(attacker), g.defenderId)
      for (const blocker of g.blockers) for (const attacker of g.attackers) add(`b-${blocker}-${attacker}`, 'block', at(blocker), attacker)
    }
    state.stack.forEach((item, i) => {
      for (const target of new Set(item.targets)) add(`t-${item.id}-${target}`, 'target', [stackX, 0.5, i * 0.6], target)
    })
    setArrows((prev) => (same(prev, out) ? prev : out))
  }, [state, enabled, get, stackX])

  return (
    <>
      {arrows.map((a) => (
        <ArcArrow key={a.id} kind={a.kind} from={a.from} to={a.to} />
      ))}
    </>
  )
}
