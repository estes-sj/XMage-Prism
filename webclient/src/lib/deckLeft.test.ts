import { expect, it } from 'vitest'
import type { Card, Game } from '../protocol/messages'
import { deckLeft, landChance } from './deckLeft'

const c = (id: string, name: string, more: object = {}) => ({ id, name, types: name === 'Forest' ? ['Land'] : ['Creature'], setCode: 'X', number: name, ...more }) as unknown as Card

it('counts what is left from the zones you see: owned permanents wherever they are, no tokens, a turned card by its printing', () => {
  const main = [c('1', 'Forest'), c('2', 'Forest'), c('3', 'Forest'), c('4', 'Bear'), c('5', 'Bear'), c('6', 'Wolf')]
  const game = {
    hand: [c('1', 'Forest')],
    stack: [c('s', 'Bear', { ability: true })],
    players: [
      { you: true, name: 'Me', graveyard: [], exile: [], battlefield: [c('t', 'Bear', { token: true }), c('o', 'Forest', { permanent: { owner: 'Foe' } }), c('6', 'Werewolf', { number: 'Wolf' })] },
      { you: false, name: 'Foe', battlefield: [c('4', 'Bear', { permanent: { owner: 'Me' } })] },
    ],
  } as unknown as Game
  const rows = deckLeft(main, game)
  expect(rows.map((r) => [r.card.name, r.left, r.all])).toEqual([['Forest', 2, 3], ['Bear', 1, 2], ['Wolf', 0, 1]])
  expect(landChance(rows)).toBe(67)
  expect(landChance([])).toBeNull()
})
