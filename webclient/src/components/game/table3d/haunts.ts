import type { Touch } from '../../../lib/sound/touch'
import type { Haunt } from './catlife'
import type { KinName } from './kin'

export interface Home extends Haunt { kin: KinName; /** how large it is there, against life */ size: number; coat: number[][]; /** its answer to a click */ sound: Touch; /** lightning makes it look up */ starts?: boolean }

/** a coat: its ground, its stripes, and what is pale */
const GINGER = [[0.46, 0.2, 0.065], [0.2, 0.065, 0.018], [0.72, 0.56, 0.42]]
const GRAY = [[0.25, 0.245, 0.24], [0.07, 0.068, 0.07], [0.7, 0.68, 0.64]]
/** black with a white bib and white paws: all black it would be lost in the dark of its room */
const TUXEDO = [[0.055, 0.05, 0.055], [0.03, 0.027, 0.03], [0.8, 0.77, 0.72]]

const FOX = [[0.5, 0.17, 0.04], [0.045, 0.03, 0.026], [0.78, 0.72, 0.64]]
const CATS = { kin: 'cat', size: 1.75, sound: 'purr' } as const

/** The rooms with an animal, and its round there; every place in the room's own axes. */
export const HAUNTS: Record<string, Home> = {
  library: {
    ...CATS, coat: GINGER,
    // from the hearth past the armchair along the shelves to the desk, and back a little nearer the table
    round: [[6.76, 0], [6.62, -1], [6.5, -2.5], [5.6, -3.85], [3.6, -4.4], [1.2, -4.5], [-0.8, -4.5], [-3, -4.4], [-5.2, -4.3], [-6.4, -3.7], [-7.05, -2.95], [-6.95, -2.2], [-6.35, -2.1], [-5.6, -3.5], [-3, -4], [0, -4.05], [3.6, -4], [5.4, -3.5], [6.35, -2.4], [6.8, -1.3], [7.45, -0.85], [7.8, -0.25], [7.65, 0.4], [7.1, 0.6]],
    stops: [
      { at: [-4.3, -4.36], does: [['sit', 9], ['wash', 8], ['sit', 5]] },
      { at: [-7.05, -2.95], does: [['sit', 12]] },
      { at: [6.76, 0], does: [['sit', 4], ['wash', 6], ['lie', 4], ['sleep', 75], ['lie', 2], ['sit', 4]] },
    ],
  },
  tavern: {
    ...CATS, coat: GRAY,
    // from between the bard and the fire past the two at their table, onto a stool and the bar, along it, and back
    round: [[2.7, -4.8], [2.1, -4.9], [0.8, -4.65], [-1.6, -4.7], [-3.4, -4.4], [-4.4, -3.7], [-5.2, -3.1], [-6, -2.98], [-6.6, -2.98], [-7.26, -2.98], [-7.8, -2.96], [-8.3, -2.85], [-8.42, -2.45], [-8.3, -1.9], [-8.12, -1.35], [-7.85, -1], [-7.4, -0.8], [-6.7, -0.72], [-6, -0.8], [-5.7, -1.3], [-5.8, -2.1], [-5.3, -2.9], [-4.4, -3.6], [-3, -4], [0, -4.15], [1.7, -4.05], [2.5, -4], [3, -4.35]],
    leaps: [{ from: [-6.35, -2.98], to: [-7.24, -2.98], high: 0.78 }, { from: [-7.3, -2.98], to: [-8.4, -2.7], high: 1.27 }, { from: [-7.95, -1.1], to: [-6.45, -0.72], high: 0 }],
    stops: [
      { at: [-3.4, -4.4], does: [['sit', 14]] },
      { at: [-8.2, -2], does: [['sit', 9], ['wash', 8], ['sit', 7]] },
      { at: [2.7, -4.8], does: [['sit', 8], ['wash', 6], ['lie', 5], ['sleep', 60], ['lie', 3], ['sit', 5]] },
    ],
  },
  manor: {
    ...CATS, coat: TUXEDO, starts: true,
    // from the fire past the shelves to the tall window, and up into the armchair
    round: [[3.7, -4.75], [3, -4.3], [2.3, -4.08], [0.4, -3.98], [-1.7, -3.96], [-3, -4.1], [-4.6, -4.5], [-6, -4.1], [-6.9, -3.5], [-7.6, -3.1], [-8.2, -2.7], [-8.4, -2.1], [-8, -1.5], [-7.2, -1], [-6.75, -0.2], [-6.65, 1], [-6.55, 2], [-6.6, 2.6], [-7, 2.95], [-7.5, 3], [-7.95, 2.8], [-8, 2.45], [-7.7, 2.2], [-7.2, 2.2], [-6.8, 2], [-6.35, 1.5], [-6.3, 0], [-6.3, -1.8], [-6.2, -2.9], [-5.6, -3.65], [-3, -3.95], [0, -3.85], [2.4, -3.85], [3.7, -3.85], [4.5, -4.1], [4.5, -4.7]],
    leaps: [{ from: [-6.6, 2.55], to: [-7.45, 2.95], high: 0.92 }, { from: [-7.3, 2.22], to: [-6.45, 1.7], high: 0 }],
    stops: [
      { at: [-7.6, -3.1], does: [['sit', 20], ['wash', 7], ['sit', 8]] },
      { at: [-7.85, 2.6], does: [['sit', 8], ['wash', 6], ['lie', 4], ['sleep', 45], ['lie', 3], ['sit', 4]] },
      { at: [3.7, -4.75], does: [['sit', 5], ['lie', 5], ['sleep', 60], ['lie', 3], ['sit', 4]] },
    ],
  },
  shrine: {
    kin: 'fox', size: 1.9, coat: FOX, sound: 'yip',
    // it slips out from behind the lantern, passes before the steps, and is gone behind the fence
    round: [[8.6, -5.7], [7.6, -5.95], [6.9, -5.9], [5.9, -4.9], [5, -4.55], [3, -4.6], [0.6, -4.7], [-1.8, -4.65], [-3, -4.6], [-4.4, -4.5], [-5.6, -4.65], [-6.2, -5.3], [-6.6, -6.2], [-6.9, -9], [9.6, -9], [9.6, -5.7]],
    stops: [
      { at: [8.6, -5.7], does: [['hide', 6]] },
      { at: [3, -4.6], does: [['stand', 3]] },
      { at: [-3, -4.6], does: [['sit', 16], ['wash', 5], ['sit', 4]] },
      { at: [-6.6, -6.2], does: [['hide', 40]], out: [8.6, -5.7] },
    ],
  },
  hoard: {
    kin: 'mouse', size: 0.95, coat: [[0.2, 0.15, 0.115], [0.1, 0.07, 0.05], [0.62, 0.4, 0.34]], sound: 'squeak',
    // out of the gap between two heaps on the right, along the coins, and in between the next two
    round: [[8.1, -1.8], [7.2, -1.75], [6.4, -1.7], [5.75, -1.4], [5.5, -2], [5.3, -2.75], [5.1, -3.5], [5.35, -4.1, 0.1], [5.4, -4.6, 0.2], [5.4, -6.5, 0.2], [7, -8], [9.5, -6.5], [9.7, -3.2], [9, -2]],
    stops: [
      { at: [8.1, -1.8], does: [['hide', 14]] },
      { at: [5.75, -1.4], does: [['sit', 6], ['wash', 5]] },
      { at: [5.1, -3.5], does: [['stand', 2], ['sit', 7], ['wash', 4]] },
      { at: [5.4, -4.6], does: [['hide', 22]], out: [8.1, -1.8] },
    ],
  },
  blackspire: {
    kin: 'rat', size: 1.35, coat: [[0.085, 0.07, 0.065], [0.035, 0.028, 0.026], [0.42, 0.27, 0.24]], sound: 'squeak',
    // from behind one gargoyle to behind the other
    round: [[-2.4, -6.1], [-2.35, -5.4], [-2.3, -4.8], [-1.4, -4.5], [0, -4.45], [1.4, -4.5], [2.2, -4.9], [2.35, -5.4], [2.4, -6.1], [2.4, -8], [-2.4, -8]],
    stops: [
      { at: [-2.4, -6.1], does: [['hide', 12]] },
      { at: [-2.3, -4.8], does: [['sit', 6], ['wash', 6]] },
      { at: [2.2, -4.9], does: [['sit', 8], ['wash', 5]] },
      { at: [2.4, -6.1], does: [['hide', 25]], out: [-2.4, -6.1] },
    ],
  },
  desert: {
    kin: 'lizard', size: 1.5, coat: [[0.4, 0.3, 0.14], [0.16, 0.11, 0.05], [0.7, 0.6, 0.42]], sound: 'skitter',
    // from behind the column to the warm floor before it, and back
    round: [[7.4, -2.15, 0.16], [6.9, -2.05, 0.07], [6.35, -1.7], [6.12, -1], [6.15, 0], [6.5, 0.6], [7.1, 0.7, 0.02], [7.55, 0.25, 0.07], [7.3, -0.25, 0.04], [6.8, -0.6], [6.6, -1.2], [6.45, -2.2], [6.75, -2.75, 0.05], [7.4, -2.95, 0.17], [7.95, -2.75, 0.4], [7.9, -2.3, 0.4]],
    stops: [
      { at: [7.4, -2.15], does: [['hide', 15]] },
      { at: [6.15, 0], does: [['stand', 14], ['wash', 4], ['stand', 12]] },
      { at: [7.55, 0.25], does: [['stand', 16], ['wash', 3], ['stand', 6]] },
      { at: [7.4, -2.95], does: [['hide', 20]], out: [7.4, -2.15] },
    ],
  },
  lavahall: {
    kin: 'salamander', size: 2.1, coat: [[0.05, 0.034, 0.03], [0.02, 0.014, 0.012], [0.09, 0.05, 0.035]], sound: 'plop',
    // up out of the lava, over the bridge, and in again
    round: [[9.2, -4.1, -0.75], [8, -4.1, -0.75], [7.9, -3.6, -0.35], [7.8, -3, 0.05], [7.3, -2.75, 0.06], [6.6, -2.85, 0.14], [6.15, -3.3, 0.02], [6.1, -3.9, 0.02], [6.5, -4.15, 0.18], [7.1, -4.2, -0.3], [7.6, -4.4, -0.75], [8, -5.5, -0.75], [9.2, -5.5, -0.75]],
    stops: [
      { at: [8, -4.1], does: [['hide', 16]] },
      { at: [6.6, -2.85], does: [['stand', 12]] },
      { at: [6.1, -3.9], does: [['stand', 14], ['wash', 3]] },
      { at: [7.6, -4.4], does: [['hide', 18]], out: [8, -4.1] },
    ],
  },
}
