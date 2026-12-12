import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef, useState } from 'react'
import type { Group } from 'three'
import { motionOn } from '../../../lib/fx/useFx'
import { useSettings } from '../../../lib/useSettings'

/** How far to move towards the goal in a frame of `delta` seconds: fast at first, then settling. */
export const ease = (delta: number, speed: number) => 1 - Math.exp(-Math.min(delta, 0.05) * 13 * speed)

export interface Pose {
  x: number
  y: number
  z: number
  turn: number
}

/**
 * A group that glides to its pose: a card turns as it taps and slides to its new place instead of jumping. `from` is
 * where it starts when it first appears. The table only draws while something is still moving.
 */
export function useGlide({ x, y, z, turn }: Pose, glide: boolean, from?: Partial<Pose>) {
  const ref = useRef<Group>(null)
  const goal = useRef({ x, y, z, turn })
  const moving = useRef(false)
  const first = useRef(true)
  // the height without the little rise a card makes while it turns (tapping), which is added on top
  const baseY = useRef(y)
  const invalidate = useThree((s) => s.invalidate)
  const put = (p: Pose) => {
    baseY.current = p.y
    ref.current?.position.set(p.x, p.y, p.z)
    if (ref.current) ref.current.rotation.y = p.turn
  }
  useLayoutEffect(() => {
    goal.current = { x, y, z, turn }
    const still = !glide || !motionOn()
    if (first.current) put(still || !from ? goal.current : { ...goal.current, ...from })
    else if (still) put(goal.current)
    moving.current = !still && (!first.current || !!from)
    first.current = false
    invalidate()
    // `from` only matters once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [x, y, z, turn, glide, invalidate])
  useFrame((_, delta) => {
    const g = ref.current
    if (!moving.current || !g) return
    const t = ease(delta, useSettings.getState().ui.animSpeed || 1)
    const to = goal.current
    g.position.x += (to.x - g.position.x) * t
    baseY.current += (to.y - baseY.current) * t
    g.position.z += (to.z - g.position.z) * t
    g.rotation.y += (to.turn - g.rotation.y) * t
    // a quarter turn lifts the card a little at its middle
    const d = Math.min(1, Math.abs(to.turn - g.rotation.y) / (Math.PI / 2))
    g.position.y = baseY.current + d * (1 - d) * 0.6
    if (Math.abs(to.x - g.position.x) + Math.abs(to.y - baseY.current) + Math.abs(to.z - g.position.z) + Math.abs(to.turn - g.rotation.y) < 0.004) {
      put(to)
      moving.current = false
    }
    invalidate()
  })
  return ref
}

/**
 * A card turning over to its other face when `face` changes: the group turns about the card's long side and lifts,
 * showing `shown` as it was (the old face) until it is edge on, then the new one. Returns the group and the old face
 * while it shows.
 */
export function useTurnOver<T>(face: string, shown: T, seconds: number) {
  const ref = useRef<Group>(null)
  const [old, setOld] = useState<T | null>(null)
  const last = useRef(face)
  const start = useRef(-1)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    if (last.current === face) return
    last.current = face
    if (!motionOn()) return
    // the picture has not changed yet: it changes once the new face's texture is taken, after this
    setOld(shown)
    start.current = performance.now()
    invalidate()
    // only a new face starts a turn
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [face, invalidate])
  useFrame(() => {
    const g = ref.current
    if (start.current < 0 || !g) return
    const u = (performance.now() - start.current) / 1000 / (seconds / (useSettings.getState().ui.animSpeed || 1))
    if (u >= 0.5) setOld(null)
    if (u >= 1) {
      g.rotation.y = 0
      g.position.z = 0
      start.current = -1
    } else {
      const k = u < 0.5 ? (u / 0.5) ** 3 : 1 - (1 - (u - 0.5) / 0.5) ** 3
      g.rotation.y = u < 0.5 ? (k * Math.PI) / 2 : (-(1 - k) * Math.PI) / 2
      g.position.z = 0.5 * Math.sin(Math.PI * u)
    }
    invalidate()
  })
  return [ref, old] as const
}

/** A group that rises by `height` while `active` (the card under the pointer) and settles back; the table draws only while it moves. */
export function useLift(active: boolean, height = 0.18) {
  const ref = useRef<Group>(null)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => invalidate(), [active, invalidate])
  useFrame((_, delta) => {
    const g = ref.current
    if (!g) return
    const goal = active && motionOn() ? height : 0
    const d = goal - g.position.y
    if (Math.abs(d) < 0.002) {
      g.position.y = goal
      return
    }
    g.position.y += d * ease(delta, 1)
    invalidate()
  })
  return ref
}
