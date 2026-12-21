import { describe, expect, it } from 'vitest'
import type { Game } from '../protocol/messages'
import { storyLines, tell } from './matchStory'

const game = (turn: number, a: number, b: number) => ({ turn, players: [{ id: 'a', name: 'Ann', life: a }, { id: 'b', name: 'Bob', life: b }] }) as unknown as Game
const play = (...games: Game[]) => games.slice(1).reduce((s, g, i) => tell(s, games[i], g), undefined as ReturnType<typeof tell> | undefined)
const end = { players: [{ command: [{ name: 'Krenko', commanderInfo: { damage: { Bob: 9, Cat: 3 } } }], battlefield: [], graveyard: [], exile: [] }] } as never

describe('the story of a game', () => {
  it('keeps the biggest hit and the turn the winner took the lead for good', () => {
    const s = play(game(1, 20, 20), game(3, 14, 20), game(4, 14, 14), game(6, 14, 5), game(8, 10, 5))
    expect(storyLines(s, end, 'Ann').map((l) => l.text)).toEqual(['turn 6, Ann took the lead for good', '9 to Bob on turn 6', '9 from Krenko to Bob'])
  })
  it('says nothing about a lead the winner never had, or a game with no hits', () => {
    expect(storyLines(play(game(1, 20, 20), game(3, 14, 20)), { players: [] }, 'Ann').map((l) => l.label)).toEqual(['Biggest hit'])
    expect(storyLines(undefined, { players: [] }, 'Ann')).toEqual([])
  })
})
