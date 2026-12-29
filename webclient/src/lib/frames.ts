import { useEffect } from 'react'
import type { PlayedGame } from '../protocol/dto'
import { useStore } from '../state/store'
import { COLOR_NAMES, milestones, type Milestone } from './record'

/** Ornamented rings for a portrait, one for each milestone. The server passes the id on, so the whole table sees them. */
interface Frame {
  id: string
  /** the metal of the ring: its light, its own color, its shadow */
  metal: [string, string, string]
  /** one ornament, drawn at the top of a 48 wide picture whose ring runs at y 3.5, and where it stands, in degrees */
  shape: string
  at: number[]
  /** the ornament's color, one for all or one for each place */
  fill: string | string[]
  /** gems set into the ring between the ornaments */
  gems?: { at: number[]; fill: string }
}

const round = (n: number, from = 0) => Array.from({ length: n }, (_, i) => from + (i * 360) / n)
/** `n` places side by side around the top, or around `mid` */
const row = (n: number, step: number, mid = 0) => Array.from({ length: n }, (_, i) => mid + (i - (n - 1) / 2) * step)

const GOLD: Frame['metal'] = ['#fff0b8', '#d39a35', '#6b4310']
const SILVER: Frame['metal'] = ['#ffffff', '#a9b8c6', '#46525f']
const IRON: Frame['metal'] = ['#b9b4b0', '#625c5b', '#231f20']

const LEAF = 'M24 6.500C20.500 4.500 20.500 .5 24-2.500C27.500 .5 27.500 4.500 24 6.500Z'
const GEM = 'M24-.5L27.200 3.500L24 7.500L20.800 3.500Z'
const STAR = 'M24-2.500L25.500 1.500L29.700 1.700L26.400 4.300L27.500 8.400L24 6L20.500 8.400L21.600 4.300L18.300 1.700L22.500 1.500Z'

const FRAMES: Record<string, Omit<Frame, 'id'>> = {
  // a laurel, open at the top
  first: { metal: GOLD, shape: LEAF, at: [...row(6, 21, 100), ...row(6, 21, 260)], fill: '#e9c25c', gems: { at: [180], fill: '#e2483c' } },
  // two crests that face each other
  person: { metal: GOLD, shape: 'M18.500-1.500H29.500V3.500C29.500 7 27 9 24 10.500C21 9 18.500 7 18.500 3.500Z', at: [90, 270], fill: ['#d8483a', '#3f7fd0'], gems: { at: [0, 180], fill: '#fff3cf' } },
  // rays of a sun
  white: { metal: ['#fffdf0', '#e6d9a4', '#8a7436'], shape: 'M22 3L24-3L26 3Z', at: round(20), fill: '#fff2b8' },
  // waves
  blue: { metal: ['#d5f1ff', '#3f8fd0', '#123d6b'], shape: 'M19 4C19-.5 24.500-2.500 28 .5C25.500 0 24.500 1.500 26 3.500C27 5 29 5 29 5Z', at: round(12), fill: '#7ccaf5' },
  // thorns
  black: { metal: ['#b7a3c9', '#50405f', '#17101f'], shape: 'M20.500 4C22.500 2.500 23.500 0 28-2C26.500 1 27 3 26.500 5Z', at: round(12), fill: '#8f6fb0' },
  // flames
  red: { metal: ['#ffd0a0', '#c94a24', '#5a1408'], shape: 'M20.500 5C19 1.500 23 .8 22.500-3.500C26.500-1.500 25.500 .5 27.500-.5C28.500 2 28 4 27 5Z', at: round(12), fill: '#ff8a3c' },
  // leaves
  green: { metal: ['#d3f0b5', '#4c9150', '#18411f'], shape: LEAF, at: round(14), fill: '#7fcc6c' },
  // a gem of every color
  five: { metal: GOLD, shape: 'M24-2L28.500 1.500V5.500L24 9L19.500 5.500V1.500Z', at: round(5), fill: ['#fff6d6', '#3f8fe0', '#5d4a70', '#e5502f', '#3fa860'] },
  // the towers of the last castle standing
  pod: { metal: ['#efe3c8', '#a08a62', '#43351d'], shape: 'M18.500 7V-1.500H21V.5H22.800V-1.500H25.200V.5H27V-1.500H29.500V7Z', at: round(4), fill: '#d9c598', gems: { at: round(4, 45), fill: '#d8483a' } },
  // lightning
  quick: { metal: ['#fffbd0', '#dcae1e', '#6b4c00'], shape: 'M26-3L20.500 3.500H23.500L21.500 9L27.800 2H24.800Z', at: round(8), fill: '#ffe95e' },
  // the stones of a long road
  long: { metal: SILVER, shape: 'M20 .5L28 .5L27.300 6.500L20.700 6.500Z', at: round(12), fill: ['#8fa5ba', '#6d8296'] },
  // iron with spikes
  hit: { metal: IRON, shape: 'M20.800 4.500L24-5L27.200 4.500Z', at: round(8), fill: '#e2553f', gems: { at: round(8, 22.5), fill: '#d8d2cc' } },
  // five stars
  streak: { metal: GOLD, shape: STAR, at: row(5, 30), fill: '#ffdf73', gems: { at: row(3, 30, 180), fill: '#7ccaf5' } },
  // five hands of cards
  decks: { metal: ['#eadcff', '#8160b8', '#2f1d50'], shape: 'M21-2.500H27V6H21Z', at: round(5).flatMap((d) => [d - 13, d + 13, d]), fill: ['#a98ae0', '#a98ae0', '#efe6ff'] },
  // silver with a crown of ice
  hundred: { metal: SILVER, shape: GEM, at: [...round(12).slice(2, -1), 30, 330, 0], fill: ['#8fd8f5', '#e9fbff'], gems: { at: round(12, 15), fill: '#f0c65a' } },
}

/** the frame a milestone unlocks */
export const frameId = (milestone: string) => (milestone.startsWith('color-') ? (COLOR_NAMES[milestone.slice(6)] ?? '') : milestone)

export const frameOf = (id: string | undefined): Frame | undefined => (id && FRAMES[id] ? { id, ...FRAMES[id] } : undefined)

/** Every frame with the milestone that opens it; null while the record is not loaded. */
export function useFrames(): Milestone[] | null {
  const record = useStore((s) => s.record)
  const rpc = useStore((s) => s.rpc)
  const mine = useStore((s) => s.registered && !s.remote)
  useEffect(() => {
    if (mine && !record) rpc<{ games: PlayedGame[] }>('record').then((r) => useStore.setState({ record: r.games }), () => undefined)
  }, [mine, record, rpc])
  return record && milestones(record)
}
