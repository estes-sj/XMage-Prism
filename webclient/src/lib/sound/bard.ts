/*
 * The tavern's bard: two tunes of his own, recorded with a small band (design/music makes them), with a rest after each.
 * What he plays follows from the clock alone, so his hands, his head and the sound keep the same time.
 */
type Tune = { file: string; /** seconds for an eighth; every bar has six */ eighth: number; bars: number; /** eighths between two nods */ nod: number }

/** The numbers are those of design/music/tunes.py. */
export const TUNES: Tune[] = [
  { file: '/music/bard-jig.mp3', eighth: 0.19, bars: 88, nod: 3 },
  { file: '/music/bard-ballad.mp3', eighth: 0.36, bars: 76, nod: 6 },
]
const REST = 45
/** seconds a tune plays, without its last ring */
export const lasts = (t: Tune) => t.bars * 6 * t.eighth
const ROUND = TUNES.reduce((s, t) => s + lasts(t) + REST, 0)

/** What he does at a moment, in seconds: the tune, how far into it, or a rest (at < 0 counts down to the next). */
export function songAt(seconds: number): { tune: number; at: number } | null {
  let s = seconds % ROUND
  for (const [tune, t] of TUNES.entries()) {
    if (s < lasts(t)) return { tune, at: s }
    s -= lasts(t) + REST
    if (s < 0) return null
  }
  return null
}

/** For the picture: how much he plays (0 to 1), his nods so far, and the eighths so far. */
export function playingNow(seconds = performance.now() / 1000): [number, number, number] {
  const now = songAt(seconds)
  if (!now) return [0, 0, 0]
  const t = TUNES[now.tune]
  const soft = Math.min(1, now.at / 1.5, (lasts(t) - now.at) / 1.5)
  return [Math.max(0, soft), now.at / t.eighth / t.nod, now.at / t.eighth]
}
