import type { ReplayTimeline } from '../protocol/dto'

/** A moment somebody marked during a game, found again on its replay by turn and step. */
export interface Mark {
  turn: number
  step: string
}

const KEY = 'xmage.marks'
/** games whose marks are kept in this browser */
const GAMES = 30

function all(): [string, Mark[]][] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown
    return Array.isArray(saved) ? (saved as [string, Mark[]][]) : []
  } catch {
    return []
  }
}

export const marksOf = (gameId: string): Mark[] => all().find(([id]) => id === gameId)?.[1] ?? []

/** Keeps a mark; false when this step has one already. */
export function addMark(gameId: string, mark: Mark): boolean {
  const games = all()
  const marks = marksOf(gameId)
  if (marks.some((m) => m.turn === mark.turn && m.step === mark.step)) return false
  try {
    localStorage.setItem(KEY, JSON.stringify([...games.filter(([id]) => id !== gameId), [gameId, [...marks, mark]]].slice(-GAMES)))
  } catch {
    // blocked storage: the mark is missing on the replay, the game goes on
  }
  return true
}

/** Where a mark stands on the replay: its step, else the start of its turn. */
export function markIndex(steps: ReplayTimeline['steps'], mark: Mark): number | null {
  const turn = steps.filter((s) => s.turn === mark.turn)
  return (turn.find((s) => s.step === mark.step) ?? turn[0])?.index ?? null
}
