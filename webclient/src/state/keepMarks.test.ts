import { expect, it } from 'vitest'
import type { Game } from '../protocol/messages'
import { keepMarks } from './store'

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
