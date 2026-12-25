import { expect, it } from 'vitest'
import type { Chat } from '../protocol/messages'
import { connectionLine, foldDoors } from './doors'

const line = (message: string, username = '') => ({ username, message, time: 1, color: 'BLUE', messageType: 'STATUS', turnInfo: '' }) as unknown as Chat

it('folds comings and goings into one line and leaves talk alone', () => {
  const texts = (chat: Chat[]) => foldDoors(chat).map((m) => m.message)
  expect(texts([line('Ann has joined'), line('Bo has joined'), line('Cy has joined'), line('Ann has lost connection')])).toEqual(['3 people came and went'])
  expect(texts([line('Ann has joined'), line('hello', 'Ann'), line('Ann has left XMage')])).toEqual(['Ann came in', 'hello', 'Ann left'])
  // somebody's own words are never read as a door
  expect(texts([line('Bo has joined', 'Ann')])).toEqual(['Bo has joined'])
})

it('tells a lost connection from a player who types the same words', () => {
  expect(connectionLine(line('<b>Bo</b> has lost connection'))).toEqual({ name: 'Bo', back: false })
  expect(connectionLine(line('Bo has reconnected'))).toEqual({ name: 'Bo', back: true })
  expect(connectionLine(line('Bo has lost connection', 'Ann'))).toBeNull()
})
