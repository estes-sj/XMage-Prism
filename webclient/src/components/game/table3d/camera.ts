import { create } from 'zustand'
import type { PerspectiveCamera } from 'three'
import { Vector3 } from 'three'
import type { Bounds } from './seats'

/** Where the camera looks. An opponent is counted from 0 in seat order, after you. */
export type View = { kind: 'seat' } | { kind: 'overhead' } | { kind: 'board' } | { kind: 'opponent'; index: number }

interface CameraStore {
  orbit: boolean
  view: View
  /** bumped by every setView, so choosing the same view again goes back to it after panning */
  nonce: number
  setView: (view: View) => void
  toggleOrbit: () => void
}

export const useCamera = create<CameraStore>((set) => ({
  orbit: false,
  view: { kind: 'seat' },
  nonce: 0,
  setView: (view) => set((s) => ({ view, nonce: s.nonce + 1 })),
  // leaving free orbit goes back to the seated view
  toggleOrbit: () => set((s) => (s.orbit ? { orbit: false, view: { kind: 'seat' }, nonce: s.nonce + 1 } : { orbit: true })),
}))

/**
 * The nearest camera, at this tilt from straight down and looking from the bottom of the screen, that shows the whole
 * box. The camera given is only used to measure: it is moved, so pass a copy.
 */
export function fitBox(camera: PerspectiveCamera, box: Bounds, tiltDegrees: number): { position: Vector3; target: Vector3 } {
  const tilt = (tiltDegrees * Math.PI) / 180
  const target = new Vector3((box.minX + box.maxX) / 2, 0, (box.minZ + box.maxZ) / 2)
  const corners = [box.minX, box.maxX].flatMap((x) => [box.minZ, box.maxZ].map((z) => new Vector3(x, 0, z)))
  const place = (d: number) => {
    camera.position.set(target.x, d * Math.cos(tilt), target.z + d * Math.sin(tilt))
    camera.lookAt(target)
    camera.updateMatrixWorld()
  }
  const fits = (d: number) => {
    place(d)
    return corners.every((c) => {
      const p = c.clone().project(camera)
      return Math.abs(p.x) <= 0.98 && Math.abs(p.y) <= 0.97 && p.z < 1
    })
  }
  let lo = 1
  let hi = 400
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (fits(mid)) hi = mid
    else lo = mid
  }
  place(hi)
  return { position: camera.position.clone(), target }
}
