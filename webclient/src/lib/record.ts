import type { GameEnd, Opponent, PlayedGame } from '../protocol/dto'
import type { Card, Player } from '../protocol/messages'
import type { Story } from './matchStory'
import { plain } from './richText'

const COLORS = ['W', 'U', 'B', 'R', 'G'] as const
export const COLOR_NAMES: Record<string, string> = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green' }

/** The colours of a commander's identity: its own and those of the mana on it. */
export function identity(card: Pick<Card, 'colors' | 'manaCost' | 'rules'>): string {
  const marks = [...`${card.manaCost} ${card.rules.join(' ')}`.matchAll(/\{([^}]+)\}/g)].flatMap((m) => m[1].split('/'))
  return COLORS.filter((k) => card.colors.includes(k) || marks.includes(k)).join('')
}

/** The colours of a deck as far as the game showed them: the commander's identity, else the cards you played. */
export function deckColors(me: Pick<Player, 'command' | 'battlefield' | 'graveyard' | 'exile'>, hand: Card[]): string {
  const seen = [...me.command, ...me.battlefield, ...me.graveyard, ...me.exile, ...hand].filter((c) => !c.token)
  const commanders = seen.filter((c) => c.commander)
  const found = new Set<string>()
  for (const c of commanders.length ? commanders : seen) for (const k of commanders.length ? identity(c) : c.colors) found.add(k)
  return COLORS.filter((k) => found.has(k)).join('')
}

/** How a game ended for this person; the engine reports a draw only in its words. */
export const resultOf = (end: Pick<GameEnd, 'won' | 'gameInfo'>): PlayedGame['result'] => (end.won ? 'won' : /\bdraw\b/i.test(end.gameInfo ?? '') ? 'draw' : 'lost')

/** One finished game for the record, from what the table showed at its end. */
export function playedGame(gameId: string, end: GameEnd, result: PlayedGame['result'], game: { gameType: string; deck: string; hand: Card[]; story?: Story }): PlayedGame {
  const me = end.players.find((p) => p.you)
  const opponents: Opponent[] = end.players.filter((p) => !p.you).map((p) => ({ name: p.name, human: p.human }))
  const mine = me ? [...me.command, ...me.battlefield, ...me.graveyard, ...me.exile, ...game.hand].filter((c) => c.commander).map((c) => c.name) : []
  const hit = game.story?.hit
  return {
    gameId,
    at: Date.now(),
    result,
    gameType: game.gameType,
    deck: [...new Set(mine)].join(' & ') || game.deck,
    colors: me ? deckColors(me, game.hand) : '',
    opponents,
    turns: game.story?.turn ?? 0,
    // only a hit on somebody else is one to be proud of
    hit: hit && hit.name !== me?.name ? hit.amount : 0,
    how: plain(end.gameInfo ?? '').slice(0, 80),
  }
}

export interface Tally {
  games: number
  won: number
}

export interface Summary {
  people: Tally
  computers: Tally
  best: number
  /** wins in a row right now */
  run: number
  hit: PlayedGame | null
  quickest: PlayedGame | null
  longest: PlayedGame | null
  decks: ({ deck: string; colors: string } & Tally)[]
}

const human = (g: PlayedGame) => g.opponents.some((o) => o.human)
const add = (t: Tally, g: PlayedGame) => ((t.games += 1), (t.won += g.result === 'won' ? 1 : 0))
const pick = (games: PlayedGame[], better: (a: PlayedGame, b: PlayedGame) => boolean) => games.reduce<PlayedGame | null>((best, g) => (!best || better(g, best) ? g : best), null)

/** The numbers on the record page. Games against computers count apart from games with a person in them. */
export function summarize(games: PlayedGame[]): Summary {
  const people: Tally = { games: 0, won: 0 }
  const computers: Tally = { games: 0, won: 0 }
  const decks = new Map<string, Summary['decks'][number]>()
  let run = 0
  let best = 0
  for (const g of games) {
    add(human(g) ? people : computers, g)
    const deck = decks.get(g.deck) ?? { deck: g.deck, colors: g.colors, games: 0, won: 0 }
    add(deck, g)
    decks.set(g.deck, deck)
    run = g.result === 'won' ? run + 1 : 0
    best = Math.max(best, run)
  }
  const wins = games.filter((g) => g.result === 'won')
  return {
    people,
    computers,
    best,
    run,
    hit: pick(games.filter((g) => g.hit > 0), (a, b) => a.hit > b.hit),
    quickest: pick(wins.filter((g) => g.turns > 0), (a, b) => a.turns < b.turns),
    longest: pick(games.filter((g) => g.turns > 0), (a, b) => a.turns > b.turns),
    decks: [...decks.values()].sort((a, b) => b.games - a.games || b.won - a.won),
  }
}

export interface Milestone {
  id: string
  name: string
  what: string
  /** the game that earned it, or null while it is still open */
  by: PlayedGame | null
}

/** Quiet one-time marks, each earned by the first game that meets it. */
export function milestones(games: PlayedGame[]): Milestone[] {
  const wins = games.filter((g) => g.result === 'won')
  const first = (test: (g: PlayedGame) => boolean) => wins.find(test) ?? null
  /** the game at which a growing set reached a size */
  const reached = (of: PlayedGame[], size: number, key: (g: PlayedGame) => string) => {
    const seen = new Set<string>()
    return of.find((g) => seen.size < size && seen.add(key(g)).size === size) ?? null
  }
  let run = 0
  const streak = games.find((g) => (run = g.result === 'won' ? run + 1 : 0) === 5) ?? null
  return [
    { id: 'first', name: 'First win', what: 'Win a game.', by: first(() => true) },
    { id: 'person', name: 'Across the table', what: 'Win against a person.', by: first(human) },
    ...COLORS.map((c) => ({ id: `color-${c}`, name: `First win with ${COLOR_NAMES[c]}`, what: `Win with ${COLOR_NAMES[c]} in your deck.`, by: first((g) => g.colors.includes(c)) })),
    { id: 'five', name: 'Every colour', what: 'Win with a five-colour deck.', by: first((g) => g.colors.length === 5) },
    { id: 'pod', name: 'Last one standing', what: 'Win a game with four or more players.', by: first((g) => g.opponents.length >= 3) },
    { id: 'quick', name: 'Over in a flash', what: 'Win by turn 8.', by: first((g) => g.turns > 0 && g.turns <= 8) },
    { id: 'long', name: 'The long road', what: 'Win after turn 30.', by: first((g) => g.turns > 30) },
    { id: 'hit', name: 'Heavy hand', what: 'Take 20 life in one hit.', by: games.find((g) => g.hit >= 20) ?? null },
    { id: 'streak', name: 'Five in a row', what: 'Win five games running.', by: streak },
    { id: 'decks', name: 'Many hats', what: 'Win with five different decks.', by: reached(wins, 5, (g) => g.deck) },
    { id: 'hundred', name: 'Regular', what: 'Finish a hundred games.', by: games[99] ?? null },
  ]
}

/** The marks the newest game earned. */
export const earned = (games: PlayedGame[]): Milestone[] => milestones(games).filter((m) => m.by !== null && m.by === games[games.length - 1])
