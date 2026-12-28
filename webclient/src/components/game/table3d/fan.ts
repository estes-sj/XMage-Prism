/** Pure places for the high-detail table: the hand fan and the lanes of a fight. */
import type { Game } from '../../../protocol/messages'
import type { SeatPose } from './seats'

export interface FanSlot {
  x: number
  y: number
  turn: number
  w: number
}

/** Card i of n in a hand fan at the bottom of a view that reaches hw to each side and hh up and down; `free` is how far it may go to each side. */
export function fanSlot(i: number, n: number, hw: number, hh: number, free = hw): FanSlot {
  const wide = 2 * Math.min(hw * 0.75, free)
  // a third of the view high at most, and narrower when a big hand would not fit with half of each card showing
  const w = Math.min((hh * 0.68) / 1.4, wide / (0.5 * (n - 1) + 1))
  const step = n > 1 ? Math.min(w * 0.86, (wide - w) / (n - 1)) : 0
  const off = i - (n - 1) / 2
  // the outer cards turn away and sit lower, never by more than a small arc
  const bend = n > 1 ? off / ((n - 1) / 2) : 0
  const arc = Math.min(1, n / 7)
  return { x: off * step, y: -hh + w * 1.4 * (0.2 - 0.09 * arc * bend * bend), turn: -0.1 * arc * bend, w }
}

/** How high a full hand reaches in the view, from -1 at the bottom to 1. */
export const FAN_TOP = fanSlot(3, 7, 2, 1).y + (fanSlot(3, 7, 2, 1).w * 1.4) / 2

/** how far from the middle of the table the space between two neighbors is free: their portraits stand beyond it */
const CLEAR = 3.2

type Lane = { attacker: string; blockers: string[] }

/**
 * Where the creatures of a fight stand, turned into their owner's seat: halfway between the attacking seat and the one
 * attacked, one lane per attacker with its blockers facing it. `seatOf` finds the seat of a player or a permanent.
 */
export function fightSpots(combat: Game['combat'], seatOf: (id: string) => SeatPose | null, reach = 16): Map<string, { x: number; z: number; w: number; h: number }> {
  const out = new Map<string, { x: number; z: number; w: number; h: number }>()
  const sides = new Map<string, { from: SeatPose; to: SeatPose; lanes: Lane[] }>()
  for (const g of combat) {
    const to = seatOf(g.defenderId) ?? (g.blockers[0] ? seatOf(g.blockers[0]) : null)
    g.attackers.forEach((attacker, i) => {
      const from = seatOf(attacker)
      if (!from || !to || from === to) return
      const key = `${from.x},${from.z}|${to.x},${to.z}`
      const side = sides.get(key) ?? { from, to, lanes: [] }
      sides.set(key, side)
      side.lanes.push({ attacker, blockers: i ? [] : g.blockers })
    })
  }
  for (const { from, to, lanes } of sides.values()) {
    const far = Math.hypot(to.x - from.x, to.z - from.z)
    // the way the attack goes, and the line the lanes stand along, always read from left to right or from far to near
    const ax = (to.x - from.x) / far
    const az = (to.z - from.z) / far
    const flip = az > 0 || (az === 0 && ax < 0) ? -1 : 1
    // two neighbors fight nearer the middle of the table, clear of a portrait and the piles; two in opposite corners on the
    // side of the one attacked, clear of that
    const beside = from.angle === to.angle
    const across = !beside && from.x !== to.x
    const mx = across && Math.abs(from.x + to.x) < 1 ? to.x * 0.45 : (from.x + to.x) / 2
    const wide = lanes.reduce((n, l) => n + Math.max(1, l.blockers.length), 0)
    const room = Math.min(3.4, (beside ? Math.min(reach, 2 * CLEAR) : reach) / wide)
    // neighbors' lanes run towards the edge, where the portraits stand
    const end = CLEAR - (wide * room) / 2
    const mz = beside ? Math.max(-end, Math.min(end, from.z * 0.45)) : (from.z + to.z) / 2
    const w = Math.min(2.1, room * 0.68)
    const put = (id: string, along: number, ahead: number) => {
      const p = seatOf(id)
      if (!p) return
      const dx = mx - az * flip * along + ax * ahead - p.x
      const dz = mz + ax * flip * along + az * ahead - p.z
      out.set(id, { x: dx * Math.cos(p.angle) - dz * Math.sin(p.angle), z: dx * Math.sin(p.angle) + dz * Math.cos(p.angle), w, h: w * 1.4 })
    }
    let x = -(wide * room) / 2
    for (const { attacker, blockers } of lanes) {
      const slots = Math.max(1, blockers.length)
      put(attacker, x + (slots * room) / 2, -w * 0.78)
      blockers.forEach((b, i) => put(b, x + (i + 0.5) * room, w * 0.78))
      x += slots * room
    }
  }
  return out
}
