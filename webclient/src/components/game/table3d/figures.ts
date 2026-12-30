import { bird, type Perch } from './birds'
import { jointNo, type V } from './bones'
import type { Creature } from './creature'
import { beetle, bell, chair, chest, coin, lantern, octopus, quill, robot, screen, sign } from './things'

const MUZZLE = jointNo('muzzle')
const pigeons: Perch[] = [[-5.4, 0.82, -6.5, 1.2], [-4.95, 0.82, -6.45, 2], [-4.6, 0.82, -6.55, 0.9], [4.8, 0.82, -6.5, 2.2], [5.35, 0.82, -6.45, 1.4]]

/** The rooms with birds and small machines; every place in the room's own axes. */
export const FIGURES: Record<string, (animal?: Creature) => Creature[]> = {
  galleon: () => [bird('parrot', 'squawk', { size: 2.1, perches: [[3.95, 0.93, -5.05, 1.9], [-5.55, 1.1, -4.85, 1.1]], way: 'flap', roams: 55 }), bell([-5.75, 0, -5.75], 1.35), lantern([-6.07, 1.71, -5.75], 1.35), chest([-3.35, 0, -5.55], 1.35, 1.2)],
  graveyard: () => [bird('raven', 'caw', { size: 2.2, perches: [[6.98, 1.21, -4.8, 2.3], [-7.45, 1.1, -4.4, 0.7]], way: 'leave', roams: 70 })],
  icehall: () => [bird('owl', 'hoot', { size: 1.7, perches: [[8.22, 1.13, -3.2, 2.2]], way: 'stare' })],
  skytemple: () => [bird('crane', 'crane', { size: 1.25, perches: [[-3.5, 0, -4.7, 0.9]], way: 'spread' })],
  skyline: () => {
    const flock = { fright: 0 }
    return [...pigeons.map((p, no) => bird('pigeon', 'coo', { size: 2, perches: [p], way: 'scatter', flock, no })), sign([0, 0.82, -6.7], 1.25)]
  },
  stardeck: () => [
    robot([[-2.6, -4.2], [-2.75, -5.2], [-4, -5.65], [-5.4, -5.4], [-6.2, -4.7], [-6.6, -3.9], [-6.1, -3.9], [-5.7, -4.6], [-5.1, -5.2], [-3.9, -5.35], [-3, -4.4], [-2.4, -3.85], [0, -3.8], [2.5, -3.85], [2.8, -4.4], [2.5, -4.6], [0, -4.1]], 1.5),
    screen([-5.75, 0.83, -6.05], 1.5), chair([6.45, 0, -4.7], -2.2, 1.35),
  ],
  foundry: () => [beetle([[-6.7, -4], [-6.3, -4.6], [-5.4, -4.35], [-3.8, -4.3], [-2.3, -4.5], [-1.8, -4.2], [-2.3, -3.85], [-4, -3.8], [-5.9, -3.6]], 1.6)],
  sanctum: () => [quill([-5.3, 0, -4.7], 1.0, 1.5)],
  sunken: () => [octopus([-7.2, 0, -2.7], [-7.95, 1.02, -2.72], 1.7)],
  hoard: (mouse) => {
    if (!mouse) return []
    const joints = new Float32Array(mouse.joints * 3)
    const muzzle = (): V => { const { foot } = mouse.life.joints(joints); return [0, 1, 2].map((i) => foot[i] + joints[MUZZLE * 3 + i] * mouse.size) as V }
    return [coin(mouse.life, muzzle, 1.4)]
  },
}
