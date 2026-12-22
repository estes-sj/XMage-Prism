import { expect, test } from 'vitest'
import type { Card, Game } from '../../protocol/messages'
import { mainColor, moodOf } from './music'

const card = (...colors: string[]) => ({ colors }) as unknown as Card
const game = (over: object = {}, me: object = {}) =>
  ({ activePlayerId: 'me', combat: [], hand: [], players: [{ id: 'me', you: true, life: 20, command: [], battlefield: [], graveyard: [], ...me }, { id: 'them', life: 20 }], ...over }) as unknown as Game

test('the music follows the turn, combat and your life', () => {
  expect(moodOf(game())).toBe('mine')
  expect(moodOf(game({ activePlayerId: 'them' }))).toBe('theirs')
  expect(moodOf(game({ combat: [{}] }))).toBe('combat')
  expect(moodOf(game({ combat: [{}] }, { life: 5 }))).toBe('low')
})

test('the key comes from the colour most of your cards have', () => {
  expect(mainColor(game({ hand: [card('red'), card('R'), card('green')] }))).toBe('R')
  expect(mainColor(game({ hand: [card()] }))).toBeNull()
})
