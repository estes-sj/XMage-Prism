import { scoreOf } from '../../../lib/fx/effectSounds'
import { calmOn } from '../../../lib/fx/useFx'
import { playMade } from '../../../lib/sounds'
import { stirred } from '../arena/stir'
import type { FullPlan } from './full'
import type { Words } from './paint'
import { in3d } from './where'

/**
 * The table effects drawn on one canvas over the flat board or the 3D table: a wipe's wave, a spell's flare, shards,
 * runes. Each beat is drawn as a function of its own time, like the opening and ending animations. The canvas only
 * draws while a beat runs and never takes a click.
 */
export interface Beat {
  /** for the tests: what played */
  name: string
  /** how long it runs, in its own seconds (before the speed) */
  dur: number
  /** draws the frame `t` seconds in */
  draw: (g: CanvasRenderingContext2D, t: number, w: number, h: number) => void
  /** waits this many ms before it starts */
  delay?: number
  /** drawn before the others: a dying card, so what kills it closes in front */
  under?: boolean
  /** the 3D table shows it in full by itself, so its lamp and camera stay still (table3d/full) */
  full?: boolean
}

interface Live {
  beat: Beat
  start: number
  /** real ms per beat second */
  scale: number
}

const live: Live[] = []
let wake: (() => void) | null = null
/** what played lately, with the view, for the tests (window.__fx) */
export const played: string[] = []

/** a device that fell behind draws the effects with fewer sparks and a coarser canvas, for the rest of the visit (Beats.tsx) */
export const power = { light: false }

/** how many sparks a beat draws: none in Calm or in High detail, which shows light and smoke instead, a third on a device that fell behind */
export const sparks = (count: number) => (calmOn() || running.glow ? 0 : power.light ? Math.ceil(count / 3) : count)
/** the same for the small dots of the larger effects */
export const dots = (count: number) => (running.glow ? 0 : count)

// beats that decorate and tell nothing
const SHOW = new Set(['ember', 'gleam', 'final blow'])

/** Starts a beat; `k` scales its time like the flights (a backlog plays at twice the speed, the speed setting). */
export function addBeat(beat: Beat, k = 1) {
  if (SHOW.has(beat.name) && calmOn()) return
  live[beat.under ? 'unshift' : 'push']({ beat, start: performance.now() + (beat.delay ?? 0), scale: 1000 * k })
  stirred(beat.name, performance.now() + (beat.delay ?? 0))
  const score = scoreOf(beat.name)
  if (score) playMade(score.key, (beat.delay ?? 0) + score.hit * 1000 * k, score.peak)
  played.push(`${beat.name}${in3d() ? ' 3d' : ''}`)
  if (played.length > 30) played.shift()
  wake?.()
  running.glow?.()
  if (!beat.full) running.table?.(beat.name, performance.now() + (beat.delay ?? 0), k)
}

/** stops every beat, for a hidden tab or the end of a game */
export function clearBeats() {
  live.length = 0
}

/** for the canvas: the beats running now, and a call to wake it (and the light layer, glow.ts) when one is added */
export const running = { live, glow: null as (() => void) | null, /** this frame's words, drawn above the light (paint.ts); null without a canvas for them */ words: null as (Words & { at: DOMMatrix })[] | null, /** the high-detail 3D table, which answers the big ones */ table: null as ((beat: string, start: number, k: number) => void) | null, /** the 3D table's own full effects; false when it leaves one to the canvas */ full: null as ((plan: FullPlan, k: number) => boolean) | null, set wake(f: (() => void) | null) { wake = f } }
