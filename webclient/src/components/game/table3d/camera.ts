import { useSettings } from '../../../lib/useSettings'
import { create } from 'zustand'
import type { PerspectiveCamera } from 'three'
import { Vector3 } from 'three'
import { seatOrder, seatPose, type Bounds } from './seats'
import type { Game } from '../../../protocol/messages'

/** Where the camera looks. An opponent is counted from 0 in seat order, after you. */
export type View = { kind: 'seat' } | { kind: 'overhead' } | { kind: 'board' } | { kind: 'opponent'; index: number }

interface CameraStore {
  orbit: boolean
  view: View
  /** bumped by every setView, so choosing the same view again goes back to it after panning */
  nonce: number
  /** the move to it is a slow one, made by the table and not by you */
  slow: boolean
  setView: (view: View) => void
  toggleOrbit: () => void
}

export const useCamera = create<CameraStore>((set) => ({
  orbit: false,
  view: { kind: 'seat' },
  nonce: 0,
  slow: false,
  setView: (view) => set((s) => ({ view, nonce: s.nonce + 1, slow: false })),
  // leaving free orbit goes back to the seated view
  toggleOrbit: () => {
    // free orbit is there to drag the camera
    if (!useCamera.getState().orbit) useSettings.getState().setUi({ cameraLock: false })
    set((s) => (s.orbit ? { orbit: false, view: { kind: 'seat' }, nonce: s.nonce + 1, slow: false } : { orbit: true }))
  },
}))

/**
 * The nearest camera, at this tilt from straight down, that shows the whole box. It looks from the side `azimuth` points
 * to (0 is the bottom of the table, a seat's angle is behind that seat). The camera given is only used to measure: it is
 * moved, so pass a copy. `balance` moves it along the table until the box has the same room above and below, which lets it
 * come closer: the far side of a tilted table looks smaller. `low` is the lowest place on the screen the box may reach,
 * from -1 at the bottom: above the hand.
 */
export function fitBox(camera: PerspectiveCamera, box: Bounds, tiltDegrees: number, azimuth = 0, balance = false, low = -0.97): { position: Vector3; target: Vector3 } {
  const tilt = (tiltDegrees * Math.PI) / 180
  const target = new Vector3((box.minX + box.maxX) / 2, 0, (box.minZ + box.maxZ) / 2)
  const corners = [box.minX, box.maxX].flatMap((x) => [box.minZ, box.maxZ].map((z) => new Vector3(x, 0, z)))
  const place = (d: number) => {
    camera.position.set(target.x + d * Math.sin(tilt) * Math.sin(azimuth), d * Math.cos(tilt), target.z + d * Math.sin(tilt) * Math.cos(azimuth))
    camera.lookAt(target)
    camera.updateMatrixWorld()
  }
  const fits = (d: number) => {
    place(d)
    return corners.every((c) => {
      const p = c.clone().project(camera)
      return Math.abs(p.x) <= 0.98 && p.y <= 0.97 && p.y >= low && p.z < 1
    })
  }
  const nearest = () => {
    let lo = 1
    let hi = 400
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2
      if (fits(mid)) hi = mid
      else lo = mid
    }
    place(hi)
    return hi
  }
  // the middle of the part of the view the box may take
  const middle = (0.97 + low) / 2
  let d = nearest()
  for (let i = 0; balance && i < 12; i++) {
    const ys = corners.map((c) => c.clone().project(camera).y)
    const off = ((Math.max(...ys) + Math.min(...ys)) / 2 - middle) * d * Math.tan((camera.fov * Math.PI) / 360) / Math.cos(tilt)
    target.x -= off * Math.sin(azimuth)
    target.z -= off * Math.cos(azimuth)
    d = nearest()
  }
  return { position: camera.position.clone(), target }
}

const KEPT = 'xmage.camera3d'
/** where you left the camera, one place for each number of players: position, then target */
export type Kept = [number, number, number, number, number, number]
const all = (): Record<string, Kept> => {
  try {
    return JSON.parse(localStorage.getItem(KEPT) ?? '{}') ?? {}
  } catch {
    return {}
  }
}
export function keptCamera(n: number): Kept | null {
  const at = all()[n]
  return Array.isArray(at) && at.length === 6 && at.every(Number.isFinite) ? at : null
}
export function keepCamera(n: number, at: Kept | null) {
  const { [n]: _, ...rest } = all()
  try {
    localStorage.setItem(KEPT, JSON.stringify(at ? { ...rest, [n]: at.map((v) => Math.round(v * 100) / 100) } : rest))
  } catch {
    // a full or closed storage only means that the next game starts at your seat
  }
}

/** Which side of the table a view looks from: an opponent's view from behind their seat, every other view from yours. */
export function viewAngle(view: View, n: number): number {
  return view.kind === 'opponent' && n > 1 ? seatPose(1 + (view.index % (n - 1)), n).angle : 0
}

/**
 * The seat the seated camera leans toward, counted as in seatOrder (0 is yours): the player being attacked (you, to
 * block, when it is you), else the player whose turn it is.
 */
export function followSeat(state: Pick<Game, 'players' | 'combat' | 'activePlayerId'>): number {
  const seats = seatOrder(state.players)
  const owner = (id: string) => seats.findIndex((p) => p.id === id || p.battlefield.some((c) => c.id === id))
  for (const g of state.combat) {
    const i = owner(g.defenderId)
    if (i >= 0) return i
  }
  return Math.max(0, seats.findIndex((p) => p.id === state.activePlayerId))
}

/** how far toward the followed seat the seated camera moves, of the way from the table's middle */
export const LEAN = 0.3
