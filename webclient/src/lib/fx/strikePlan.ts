/** One combat damage step: when each hit sounds, and the few hits drawn for it. */
export interface StrikePlan {
  /** every hit's impact, ms after the start: the combat sound keeps its original count and spacing */
  audio: number[]
  /** the hits drawn, by index into the hits, at most three, all over within the visual budget */
  visual: { index: number; delay: number; impact: number }[]
  /** per defender, when its one net loss shows and its held life is let go */
  settle: Record<string, number>
  /** when the drawn strikes are over */
  end: number
  /** when a creature dying to the strikes may go */
  length: number
}

const GAP = 240
const LUNGE = 420
/** the drawn strikes finish inside this, at 1x */
export const STRIKE_BUDGET = 600
const MAX_SHOWN = 3

/**
 * Plans a strike of any size. The sound is scheduled as it always was, one hit every 240 ms. The picture shows at most
 * three representative hits, one per defender first, then more of the same defenders, spaced to end inside 600 ms.
 */
export function planStrikes(hits: { attacker: string; target: string }[], k: number): StrikePlan {
  const audio = hits.map((_, i) => i * GAP * k + LUNGE * k * 0.45)
  // round robin over the defenders, in the order they are first hit
  const byTarget = new Map<string, number[]>()
  hits.forEach((h, i) => byTarget.set(h.target, [...(byTarget.get(h.target) ?? []), i]))
  const picked: number[] = []
  for (let round = 0; picked.length < MAX_SHOWN && round < hits.length; round++)
    for (const list of byTarget.values()) if (list[round] !== undefined && picked.length < MAX_SHOWN) picked.push(list[round])
  picked.sort((a, b) => a - b)
  const gap = picked.length > 1 ? Math.min(GAP, (STRIKE_BUDGET - LUNGE) / (picked.length - 1)) : 0
  const visual = picked.map((index, j) => ({ index, delay: j * gap * k, impact: j * gap * k + LUNGE * k * 0.45 }))
  const last = visual.length ? visual[visual.length - 1].impact : 0
  const settle: Record<string, number> = {}
  for (const target of byTarget.keys()) {
    const mine = visual.filter((v) => hits[v.index].target === target)
    settle[target] = mine.length ? mine[mine.length - 1].impact : last
  }
  const spread = Math.max(0, picked.length - 1) * gap * k
  return { audio, visual, settle, end: spread + LUNGE * k, length: spread + LUNGE * k * 0.55 }
}
