import { create } from 'zustand'
import type { CardResult, DeckEntry, PlayedGame } from '../protocol/dto'
import { useStore, type CreateTableOptions } from '../state/store'
import { onOwner, readOwn, writeOwn } from './ownStorage'
import { resultOf } from './record'

/**
 * Several games in a row against computers: the gauntlet (five, each stronger, your life carries over) sealed (three,
 * with a deck built from six boosters) and a booster draft (three of the computers you drafted with). The browser keeps the run for each account, so a closed page goes on where it was.
 */
export type RunKind = 'gauntlet' | 'sealed' | 'draft'

export interface Run {
  kind: RunKind
  /** the games that ended, in order */
  results: PlayedGame['result'][]
  /** the deck the last game was played with, .dck text; the gauntlet lets you change a few cards of it between games */
  deck: string
  deckName: string
  /** life the next gauntlet game starts with, 0 for the game's own */
  life: number
  /** the game being played, once the table has it */
  gameId: string | null
  set?: { code: string; name: string }
  pool?: DeckEntry[]
  /** how many of each pool card are in the deck, by entry key, and the basic lands by colour */
  picked?: Record<string, number>
  lands?: Record<string, number>
  /** the printings you chose: for a pool card by its entry key, for a basic land by its colour */
  art?: Record<string, CardResult>
  /** the decks of the draft's computers, one for each game */
  rivals?: string[]
  /** the deck the server would build, as picks and lands */
  suggested?: { picked: Record<string, number>; lands: Record<string, number> }
}

export const GAMES: Record<RunKind, number> = { gauntlet: 5, sealed: 3, draft: 3 }
export const TITLE: Record<RunKind, string> = { gauntlet: 'The gauntlet', sealed: 'Sealed', draft: 'Booster draft' }
/** cards the gauntlet lets you change between two games */
export const SWAPS = 5
/** each computer thinks longer than the last, and in Commander brings a stronger deck */
export const LADDER = [
  { skill: 1, bracket: 2 },
  { skill: 2, bracket: 2 },
  { skill: 4, bracket: 3 },
  { skill: 6, bracket: 3 },
  { skill: 8, bracket: 4 },
]

export const won = (r: Run) => r.results.filter((x) => x === 'won').length
/** a draw is played again; one loss ends a gauntlet, sealed plays all its games */
export const isOver = (r: Run) => (r.kind === 'gauntlet' ? r.results.includes('lost') || won(r) >= GAMES.gauntlet : r.results.filter((x) => x !== 'draw').length >= GAMES[r.kind])
/** the number of the game that comes next, from 1 */
export const nextGame = (r: Run) => r.results.filter((x) => x !== 'draw').length + 1

function names(text: string): Map<string, number> {
  const out = new Map<string, number>()
  for (const line of text.split('\n')) {
    const m = /^(?:SB:)?\s*(\d+)x?\s*(?:\[[^\]]*\])?\s*(.+?)\s*$/.exec(line)
    if (m && !line.startsWith('TOKEN:')) out.set(m[2], (out.get(m[2]) ?? 0) + Number(m[1]))
  }
  return out
}

/** How many cards of `now` were not in `before`. */
export function changed(before: string, now: string): number {
  const old = names(before)
  return [...names(now)].reduce((n, [name, count]) => n + Math.max(0, count - (old.get(name) ?? 0)), 0)
}

/** The run after a game ended. */
export const afterGame = (r: Run, result: PlayedGame['result'], life: number): Run => ({ ...r, gameId: null, results: [...r.results, result], life: r.kind === 'gauntlet' && result === 'won' ? Math.max(1, life) : r.life })

const KEY = 'xmage.runs.v1'
type Runs = Partial<Record<RunKind, Run>>
const read = (): Runs => {
  try {
    const saved = JSON.parse(readOwn(KEY) ?? '{}') as Runs | null
    return Object.fromEntries(Object.entries(saved ?? {}).filter(([kind, r]) => r?.kind === kind && Array.isArray(r.results) && typeof r.deck === 'string'))
  } catch {
    return {}
  }
}

export const useRuns = create<Runs>(() => read())
export function setRun(kind: RunKind, run: Run | undefined) {
  useRuns.setState({ [kind]: run })
  writeOwn(KEY, JSON.stringify(useRuns.getState()))
}
onOwner(() => {
  pending = null
  useRuns.setState(read(), true)
})

const tableName = (r: Run) => `${TITLE[r.kind]}, game ${nextGame(r)} of ${GAMES[r.kind]}`
const size = (text: string) => [...names(text).values()].reduce((a, b) => a + b, 0)

/** Makes the table for the next game of a run; it starts at once, there is only a computer to wait for. */
export async function playNext(run: Run, deck: string) {
  // first: going back to the old game must not count it as this one
  if (!(await useStore.getState().noBotGame())) return
  // the old game may have been this run's own: conceding it lost it
  const now = useRuns.getState()[run.kind]
  if (run.gameId && now && !now.gameId) {
    if (isOver(now)) return
    run = { ...run, results: now.results, gameId: null }
  }
  const big = size(deck) >= 99
  const at = LADDER[Math.min(won(run), LADDER.length - 1)]
  const options: CreateTableOptions = {
    name: tableName(run),
    gameType: big && run.kind === 'gauntlet' ? 'Commander Two Player Duel' : 'Two Player Duel',
    deckType: run.kind !== 'gauntlet' ? 'Limited' : big ? 'Variant Magic - Commander' : 'Constructed - Freeform',
    deckText: deck,
    freeMulligans: big ? 1 : 0,
    skill: run.kind !== 'gauntlet' ? 2 + nextGame(run) : at.skill,
    seats:
      run.kind !== 'gauntlet'
        ? [{ type: 'COMPUTER_MAD', skill: 1 + nextGame(run), deck: run.rivals ? { source: 'text', text: run.rivals[nextGame(run) - 1] } : { source: 'sealed', set: run.set!.code } }]
        : [{ type: 'COMPUTER_MAD', skill: at.skill, deck: { source: big ? 'precon' : 'random', bracket: big ? at.bracket : 0, colors: '' } }],
    ...(run.life > 0 && { life: run.life }),
  }
  // the game can start before the reply comes: the run is ready for it first
  const before = useRuns.getState()[run.kind]
  setRun(run.kind, { ...run, deck, gameId: null })
  pending = run.kind
  try {
    await useStore.getState().createTable(options)
  } catch (e) {
    pending = null
    setRun(run.kind, before)
    throw e
  }
}

/** The run the game on screen belongs to. */
export const runOf = (gameId: string | undefined, runs: Runs): Run | undefined => (gameId ? Object.values(runs).find((r) => r?.gameId === gameId) : undefined)

let last: string | null = null
/** the run whose table was just made: the next game is its */
let pending: RunKind | null = null
/** what the last finished game of a run did, for the result card */
export const useRunResult = create<{ gameId: string; run: Run } | { gameId: null }>(() => ({ gameId: null }))

useStore.subscribe((s, before) => {
  const given = s.conceded !== before.conceded && runOf(s.conceded ?? undefined, useRuns.getState())
  if (given) setRun(given.kind, afterGame(given, 'lost', 0))
  const g = s.game
  if (!g || g.watching || g.replay || s.demo) return
  if (g.gameId !== last) {
    last = g.gameId
    const run = pending && useRuns.getState()[pending]
    pending = null
    // kept with the run, so a reload in the middle of the game still counts it
    if (run) setRun(run.kind, { ...run, gameId: g.gameId })
  }
  if (!g.end) return
  const run = runOf(g.gameId, useRuns.getState())
  if (!run) return
  const next = afterGame(run, resultOf(g.end), g.end.players.find((p) => p.you)?.life ?? 0)
  setRun(run.kind, next)
  useRunResult.setState({ gameId: g.gameId, run: next })
})
