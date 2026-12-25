/** Pure places for the high-detail table: the hand fan and the lanes of a fight. */
import type { Game } from '../../../protocol/messages'
import type { SeatPose } from './seats'

export interface FanSlot {
  x: number
  y: number
  turn: number
  w: number
}

/** Card i of n in a hand fan at the bottom of a view that reaches hw to each side and hh up and down. */
export function fanSlot(i: number, n: number, hw: number, hh: number): FanSlot {
  // a third of the view high at most, and narrower when a big hand would not fit with half of each card showing
  const w = Math.min((hh * 0.68) / 1.4, (hw * 1.5) / (0.5 * (n - 1) + 1))
  const step = n > 1 ? Math.min(w * 0.86, (hw * 1.5 - w) / (n - 1)) : 0
  const off = i - (n - 1) / 2
  // the outer cards turn away and sit lower, never by more than a small arc
  const bend = n > 1 ? off / ((n - 1) / 2) : 0
  const arc = Math.min(1, n / 7)
  return { x: off * step, y: -hh + w * 1.4 * (0.2 - 0.09 * arc * bend * bend), turn: -0.1 * arc * bend, w }
}

/**
 * Where the creatures of a two-player fight stand, in table coordinates turned into their owner's seat: one lane per
 * attacker, its blockers facing it across the middle.
 */
export function fightSpots(combat: Game['combat'], seatOf: (id: string) => SeatPose | null): Map<string, { x: number; z: number; w: number; h: number }> {
  const out = new Map<string, { x: number; z: number; w: number; h: number }>()
  const lanes = combat.flatMap((g) => g.attackers.map((attacker, i) => ({ attacker, blockers: i ? [] : g.blockers })))
  const wide = lanes.reduce((n, l) => n + Math.max(1, l.blockers.length), 0)
  const room = Math.min(3.4, 16 / Math.max(1, wide))
  const w = Math.min(2.1, room * 0.68)
  const put = (id: string, x: number) => {
    const p = seatOf(id)
    if (!p) return
    const z = Math.cos(p.angle) > 0 ? w * 0.78 : -w * 0.78
    const dx = x - p.x
    const dz = z - p.z
    out.set(id, { x: dx * Math.cos(p.angle) - dz * Math.sin(p.angle), z: dx * Math.sin(p.angle) + dz * Math.cos(p.angle), w, h: w * 1.4 })
  }
  let x = -(wide * room) / 2
  for (const { attacker, blockers } of lanes) {
    const slots = Math.max(1, blockers.length)
    put(attacker, x + (slots * room) / 2)
    blockers.forEach((b, i) => put(b, x + (i + 0.5) * room))
    x += slots * room
  }
  return out
}
