import type { Body, Joint } from './bones'
import type { Ways } from './catlife'
import type { Build } from './gait'

/*
 * The four-legged animals of the 3D rooms: a cat's skeleton (catlife.ts) in other proportions, and what they wear.
 */
type Limb = [from: Joint, to: Joint, thick: number, thin: number, melts: number]
export type Marks = 'tabby' | 'fox' | 'plain' | 'scales' | 'embers'
export interface Kin extends Ways {
  limbs: Limb[]
  marks: Marks
  /** where its nose ends, ahead of the middle of the head */
  nose: number
  /** round dark eyes instead of a cat's */
  beads?: boolean
}
/** [from, to, how thick at each end, how far it melts into the rest] */
const CAT: Limb[] = [
  ['hip', 'back', 0.062, 0.064, 0.03], ['back', 'chest', 0.064, 0.062, 0.03], ['chest', 'neck', 0.054, 0.04, 0.03], ['neck', 'head', 0.04, 0.048, 0.02],
  ['head', 'muzzle', 0.049, 0.023, 0.014], ['earL', 'tipL', 0.021, 0.004, 0.006], ['earR', 'tipR', 0.021, 0.004, 0.006],
  ['tail0', 'tail1', 0.021, 0.018, 0.02], ['tail1', 'tail2', 0.018, 0.017, 0.012], ['tail2', 'tail3', 0.017, 0.016, 0.012], ['tail3', 'tail4', 0.016, 0.011, 0.012],
  ...(['L', 'R'] as const).flatMap((s): Limb[] => [
    [`shoulder${s}`, `elbow${s}`, 0.034, 0.022, 0.02], [`elbow${s}`, `wrist${s}`, 0.021, 0.014, 0.01], [`wrist${s}`, `paw${s}`, 0.014, 0.017, 0.008],
    [`thigh${s}`, `knee${s}`, 0.046, 0.032, 0.025], [`knee${s}`, `hock${s}`, 0.029, 0.014, 0.012], [`hock${s}`, `toe${s}`, 0.013, 0.016, 0.008],
  ]),
]
/** the cat's limbs, some of them thicker or thinner: [how thick, how thin] in their order */
const limbs = (own: Partial<Record<number, [number, number]>>, legs = 1): Limb[] => CAT.map(([a, b, r, q, k], i) => [a, b, own[i]?.[0] ?? (i > 10 ? r * legs : r), own[i]?.[1] ?? (i > 10 ? q * legs : q), k])
const from = (b: Body, a: Joint, n: Joint, k: number): Body[Joint] => [b[a][0] + (b[n][0] - b[a][0]) * k, b[a][1] + (b[n][1] - b[a][1]) * k, b[a][2] + (b[n][2] - b[a][2]) * k]
const LEGS = /^(shoulder|elbow|wrist|paw|thigh|knee|hock|toe)/
/** a mouse or a rat: low on short legs, a hunched back, round ears and a long bare tail */
const rodent = (b: Body, afoot: boolean): Body => {
  const low = Object.fromEntries(Object.entries(b).map(([n, [x, y, z]]) => [n, [x * (!LEGS.test(n) ? 0.86 : afoot ? 1 : 0.8), y * 0.52 + (n === 'back' ? 0.016 : 0), z]])) as Body
  return { ...low, muzzle: from(low, 'head', 'muzzle', 2.1), tipL: from(low, 'earL', 'tipL', 0.55), tipR: from(low, 'earR', 'tipR', 0.55), tail1: [low.tail1[0], 0.05, low.tail1[2]], tail2: [low.tail2[0] - 0.03, 0.02, low.tail2[2] * 1.6], tail3: [low.tail3[0] - 0.07, 0.012, low.tail3[2] * 1.7], tail4: [low.tail4[0] - 0.13, 0.01, low.tail4[2] * 1.5] }
}
const RODENT = limbs({ 0: [0.07, 0.066], 1: [0.066, 0.05], 2: [0.046, 0.036], 3: [0.036, 0.036], 4: [0.037, 0.009], 5: [0.014, 0.024], 6: [0.014, 0.024], 7: [0.013, 0.009], 8: [0.009, 0.008], 9: [0.008, 0.006], 10: [0.006, 0.003] }, 0.5)
const REPTILE = limbs({ 0: [0.036, 0.042], 1: [0.042, 0.038], 2: [0.034, 0.027], 3: [0.026, 0.029], 4: [0.03, 0.017], 5: [0.008, 0.006], 6: [0.008, 0.006], 7: [0.026, 0.02], 8: [0.02, 0.013], 9: [0.013, 0.008], 10: [0.008, 0.003] }, 0.62)
/** no ears to see */
const earless = (b: Body): Body => ({ ...b, muzzle: from(b, 'head', 'muzzle', 1.25), earL: b.head, earR: b.head, tipL: from(b, 'head', 'earL', 0.2), tipR: from(b, 'head', 'earR', 0.2) })

const LOW: Build = { front: [0.12, 0.03], hind: [-0.136, 0.034] }
const SPLAYED: Build = { front: [0.128, 0.124], hind: [-0.092, 0.124], sprawls: true }

export const KIN = {
  cat: { limbs: CAT, marks: 'tabby', nose: 0.0605 },
  fox: {
    limbs: limbs({ 4: [0.046, 0.013], 5: [0.024, 0.004], 6: [0.024, 0.004], 7: [0.024, 0.036], 8: [0.036, 0.043], 9: [0.043, 0.036], 10: [0.036, 0.008] }, 0.86),
    marks: 'fox', nose: 0.09, shy: true, haste: 1.5,
    // a long muzzle, tall ears, and the brush hangs behind it
    shape: (b) => ({ ...b, muzzle: from(b, 'head', 'muzzle', 2.05), tipL: from(b, 'earL', 'tipL', 1.2), tipR: from(b, 'earR', 'tipR', 1.2), tail2: [b.tail2[0], b.tail2[1] - 0.02, b.tail2[2]], tail3: [b.tail3[0] - 0.01, b.tail3[1] - 0.075, b.tail3[2]], tail4: [b.tail4[0] - 0.05, b.tail4[1] - 0.145, b.tail4[2]] }),
  },
  mouse: { limbs: RODENT, marks: 'plain', nose: 0.082, beads: true, shy: true, haste: 2.4, shape: rodent, build: LOW },
  rat: { limbs: RODENT, marks: 'plain', nose: 0.082, beads: true, shy: true, haste: 1.7, shape: rodent, build: LOW },
  lizard: { limbs: REPTILE, marks: 'scales', nose: 0.06, beads: true, shy: true, haste: 1.5, shape: earless, build: SPLAYED },
  salamander: { limbs: REPTILE.map(([a, b, r, q, k]) => [a, b, r * 1.22, q * 1.22, k]), marks: 'embers', nose: 0.066, beads: true, shy: true, haste: 0.7, shape: earless, build: SPLAYED },
} satisfies Record<string, Kin>
export type KinName = keyof typeof KIN
