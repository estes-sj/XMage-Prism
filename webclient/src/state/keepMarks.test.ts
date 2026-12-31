import { expect, it } from 'vitest'
import type { Game } from '../protocol/messages'
import { keepMarks, withTopCard } from './store'

const game = (over: object, playable: boolean) =>
  ({ turn: 2, step: 'PRECOMBAT_MAIN', hand: [{ id: 'm', playable }], players: [{ battlefield: [{ id: 'e', canAttack: playable }], graveyard: [], exile: [], command: [] }], exileZones: [], revealed: [], lookedAt: [], ...over }) as unknown as Game

it('an update without marks keeps those of the open question, within the same step', () => {
  const asked = game({}, true)
  const kept = keepMarks(asked, game({}, false))
  expect(kept.hand[0].playable).toBe(true)
  expect(kept.players[0].battlefield[0].canAttack).toBe(true)
  expect(keepMarks(asked, game({ step: 'END_TURN' }, false)).hand[0].playable).toBe(false)
  // an update with marks of its own is taken as it is
  const own = game({ hand: [{ id: 'm', playable: false }, { id: 'n', playable: true }] }, false)
  expect(keepMarks(asked, own)).toBe(own)
})

it('keeps the mark of a revealed top card and the list of what can be played', () => {
  const top = (playable: boolean) => ({ players: [{ battlefield: [], graveyard: [], exile: [], command: [], topCard: { id: 't', playable } }], playable: playable ? ['t'] : [] })
  const kept = keepMarks(game(top(true), true), game(top(false), false))
  expect(kept.players[0].topCard?.playable).toBe(true)
  expect(kept.playable).toEqual(['t'])
})

it('a looked-at top card lies on your library only while it can be played', () => {
  const looked = [{ name: 'Top card of your library', cards: [{ id: 't' }] }] as never
  const table = (playable: string[]) => game({ players: [{ you: true }, { you: false }], playable }, false)
  expect(withTopCard(table(['t']), looked).players.map((p) => p.topCard?.id)).toEqual(['t', undefined])
  const other = table(['m'])
  expect(withTopCard(other, looked)).toBe(other)
})
