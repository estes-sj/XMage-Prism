import { expect, it } from 'vitest'
import type { SeatOptions } from '../state/store'
import type { RoomUser } from '../protocol/dto'
import { oneLinePerBot, seatsNow, seatOpen } from './botSeats'

const own: SeatOptions = { type: 'BOT:OxideV2', skill: 6, deck: { source: 'precon', bracket: 2, colors: '' } }

it('leaves the seats alone while enough bots are free', () => {
  const seats = [own, 'BOT:Oxide', 'HUMAN']
  expect(seatsNow(seats, ['Oxide', 'OxideV2', 'OxideV2'])).toEqual({ seats, question: null })
})

it('puts the computer, with the same skill and deck, where a bot is missing', () => {
  const r = seatsNow([own, own, own, 'HUMAN'], ['Oxide', 'OxideV2'])
  expect(r.seats).toEqual([own, { ...own, type: 'COMPUTER_MAD' }, { ...own, type: 'COMPUTER_MAD' }, 'HUMAN'])
  expect(r.question).toBe('Only 1 Oxide 2 is free right now. Play with 1 Oxide 2 and 2 computers instead?')
})

it('says when none is free', () => {
  const r = seatsNow(['BOT:Oxide'], [])
  expect(r.seats).toEqual(['COMPUTER_MAD'])
  expect(r.question).toBe('No Oxide is free right now. Play with 1 computer instead?')
})

it('offers an empty seat to a person, never one that a computer is about to take', () => {
  const at = (playerType: string, name = '', state = 'WAITING') => ({ state, seats: [{ name: 'Host', playerType: 'HUMAN' }, { name, playerType }] })
  expect(seatOpen(at('HUMAN'))).toBe(true)
  expect(seatOpen(at('COMPUTER_MAD'))).toBe(false)
  expect(seatOpen(at('HUMAN', 'Guest'))).toBe(false)
  expect(seatOpen(at('HUMAN', '', 'DUELING'))).toBe(false)
})

it('a bot with several seats is one line of the players online', () => {
  const user = (name: string, infoGames = 'not active', matchHistory = '0', matchQuitRatio = 0) => ({ name, infoGames, matchHistory, matchQuitRatio }) as RoomUser
  const lines = oneLinePerBot([user('Ann2'), user('Ann'), user('Oxide_bot', 'Match: 1', '4'), user('OxideV22_bot', 'not active', '1', 100), user('OxideV2_bot', 'Match: 1 ', '3'), user('OxideV29_bot'), user('Oxide2_bot')])
  expect(lines.map((l) => [l.bot?.name ?? l.name, l.bot && `${l.bot.free}/${l.bot.seats}`, l.matchHistory, l.matchQuitRatio])).toEqual([
    ['Ann2', undefined, '0', 0],
    ['Ann', undefined, '0', 0],
    ['Oxide', '1/2', '4', 0],
    ['Oxide 2', '2/3', '4', 25],
  ])
})
