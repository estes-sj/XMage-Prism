import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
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
  const invalidate = useThree((s) => s.invalidate)
  const put = (p: Pose) => {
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
    g.position.y += (to.y - g.position.y) * t
    g.position.z += (to.z - g.position.z) * t
    g.rotation.y += (to.turn - g.rotation.y) * t
    if (Math.abs(to.x - g.position.x) + Math.abs(to.y - g.position.y) + Math.abs(to.z - g.position.z) + Math.abs(to.turn - g.rotation.y) < 0.004) {
      put(to)
      moving.current = false
    }
    invalidate()
  })
  return ref
}
