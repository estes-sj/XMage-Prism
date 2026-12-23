import { describe, expect, it } from 'vitest'
import type { Card, GameEnd, PlayedGame } from '../protocol/messages'
import { deckColors, earned, milestones, playedGame, summarize } from './record'

let n = 0
const game = (over: Partial<PlayedGame> = {}): PlayedGame => ({ gameId: `g${++n}`, at: n, result: 'won', gameType: 'Commander', deck: 'Krenko', colors: 'R', opponents: [{ name: 'Bot', human: false }], turns: 12, hit: 5, how: '', ...over })
const card = (over: Partial<Card>) => ({ name: 'x', colors: [], rules: [], manaCost: '', commander: false, token: false, ...over }) as Card

describe('your record', () => {
  it('counts people apart from computers, by deck, and finds the best run', () => {
    const games = [game(), game(), game({ result: 'lost', deck: 'Atraxa' }), game({ opponents: [{ name: 'Ann', human: true }], turns: 7, hit: 31 })]
    const s = summarize(games)
    expect([s.computers, s.people, s.best, s.run]).toEqual([{ games: 3, won: 2 }, { games: 1, won: 1 }, 2, 1])
    expect(s.decks.map((d) => [d.deck, d.games, d.won])).toEqual([['Krenko', 3, 3], ['Atraxa', 1, 0]])
    expect([s.hit?.hit, s.quickest?.turns, s.longest?.turns]).toEqual([31, 7, 12])
  })
  it('gives each mark once, to the game that earned it', () => {
    const games = [game({ result: 'lost' }), game(), game({ colors: 'WU' })]
    const by = (id: string) => milestones(games).find((m) => m.id === id)?.by
    expect([by('first'), by('color-R'), by('color-U'), by('person')]).toEqual([games[1], games[1], games[2], null])
    expect(earned(games).map((m) => m.id)).toEqual(['color-W', 'color-U'])
    expect(earned([])).toEqual([])
    expect(earned(Array.from({ length: 5 }, () => game())).map((m) => m.id)).toEqual(['streak'])
  })
  const bots = (k: number) => Array.from({ length: k }, () => ({ name: 'Bot', human: false }))
  const lost = { result: 'lost' as const }
  it.each<[string, Partial<PlayedGame>[], Partial<PlayedGame>[]]>([
    ['first', [{}], [lost, { result: 'draw' }]],
    ['person', [{ opponents: [{ name: 'Ann', human: true }] }], [{}, { opponents: [{ name: 'Ann', human: true }], ...lost }]],
    ...(['W', 'U', 'B', 'R', 'G'] as const).map((c): [string, Partial<PlayedGame>[], Partial<PlayedGame>[]] => [`color-${c}`, [{ colors: c }], [{ colors: '' }, { colors: c, ...lost }]]),
    ['five', [{ colors: 'WUBRG' }], [{ colors: 'WUBR' }]],
    ['pod', [{ opponents: bots(3) }], [{ opponents: bots(2) }]],
    ['quick', [{ turns: 8 }], [{ turns: 9 }, { turns: 0 }]],
    ['long', [{ turns: 31 }], [{ turns: 30 }, { turns: 40, ...lost }]],
    ['hit', [{ hit: 20, ...lost }], [{ hit: 19 }]],
    ['streak', [{}, {}, {}, {}, {}], [{}, {}, {}, {}, { result: 'draw' }, {}]],
    ['decks', ['a', 'b', 'c', 'd', 'e'].map((deck) => ({ deck })), ['a', 'b', 'c', 'd', 'd'].map((deck) => ({ deck }))],
    ['hundred', Array<object>(100).fill(lost), Array<object>(99).fill({})],
  ])('the mark %s comes with its game and not just short of it', (id, enough, short) => {
    const by = (games: PlayedGame[]) => milestones(games).find((m) => m.id === id)!.by
    const games = enough.map(game)
    expect(by(games)).toBe(games[games.length - 1])
    expect(by(short.map(game))).toBeNull()
  })
  it('reads colours from the commander, or from the cards played', () => {
    const me = { command: [card({ commander: true, colors: ['G'], rules: ['{B}: Regenerate'] })], battlefield: [card({ colors: ['U'] })], graveyard: [], exile: [] }
    expect(deckColors(me, [])).toBe('BG')
    expect(deckColors({ ...me, command: [] }, [card({ colors: ['R'] })])).toBe('UR')
  })
  it('takes the deck name from the commander and only counts hits on others', () => {
    const end = { gameInfo: 'You <b>won</b>', players: [{ name: 'Me', you: true, command: [card({ name: 'Krenko', commander: true })], battlefield: [], graveyard: [], exile: [] }, { name: 'Bob', human: true }] } as unknown as GameEnd
    const g = playedGame('1', end, 'won', { gameType: 'C', deck: 'Goblins', hand: [], story: { turn: 9, hit: { name: 'Me', amount: 12, turn: 4 }, leader: null } })
    expect([g.deck, g.hit, g.turns, g.how, g.opponents]).toEqual(['Krenko', 0, 9, 'You won', [{ name: 'Bob', human: true }]])
  })
})
