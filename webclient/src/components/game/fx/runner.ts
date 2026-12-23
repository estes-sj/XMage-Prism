import { scoreOf } from '../../../lib/fx/effectSounds'
import { playMade } from '../../../lib/sounds'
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

/** Starts a beat; `k` scales its time like the flights (a backlog plays at twice the speed, the speed setting). */
export function addBeat(beat: Beat, k = 1) {
  live[beat.under ? 'unshift' : 'push']({ beat, start: performance.now() + (beat.delay ?? 0), scale: 1000 * k })
  const score = scoreOf(beat.name)
  if (score) playMade(score.key, (beat.delay ?? 0) + score.hit * 1000 * k, score.peak)
  played.push(`${beat.name}${in3d() ? ' 3d' : ''}`)
  if (played.length > 30) played.shift()
  wake?.()
}

/** stops every beat, for a hidden tab or the end of a game */
export function clearBeats() {
  live.length = 0
}

/** for the canvas: the beats running now, and a call to wake it when one is added */
export const running = { live, set wake(f: (() => void) | null) { wake = f } }
