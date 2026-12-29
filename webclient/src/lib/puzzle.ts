import { create } from 'zustand'
import { onOwner, readOwn, writeOwn } from './ownStorage'

/** Win this turn: a set board in a real game. The puzzles come from the server, the solved ones are kept here. */
export interface Puzzle {
  id: string
  title: string
  goal: string
  hint: string
  learned: string
}

interface Now {
  puzzle: Puzzle
  /** the board is being set, yours to play, or the turn or game ended without or with the win */
  at: 'setting' | 'playing' | 'failed' | 'solved'
}

const KEY = 'xmage.puzzles'
const read = (): string[] => {
  try {
    const kept = JSON.parse(readOwn(KEY) ?? '[]') as unknown
    return Array.isArray(kept) ? kept.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export const usePuzzle = create<{ now: Now | null; all: Puzzle[]; solved: string[] }>(() => ({ now: null, all: [], solved: read() }))

onOwner(() => usePuzzle.setState({ solved: read() }))

export const setNow = (now: Now | null) => usePuzzle.setState({ now })

/** The server put the board down, or could not. */
export function boardSet(ok: boolean, message: string) {
  const { now } = usePuzzle.getState()
  if (now) setNow(ok ? { ...now, at: 'playing' } : { puzzle: { ...now.puzzle, goal: message }, at: 'failed' })
}

/** What a look at the game says about the puzzle being played. `begun`: your turn has shown since the board went down. */
export function judge(g: { over: boolean; won: boolean; myTurn: boolean; begun: boolean }): Now['at'] {
  if (g.over) return g.won ? 'solved' : 'failed'
  return g.myTurn || !g.begun ? 'playing' : 'failed'
}

export function noteSolved(id: string) {
  const solved = [...new Set([...usePuzzle.getState().solved, id])]
  usePuzzle.setState({ solved })
  writeOwn(KEY, JSON.stringify(solved))
}
