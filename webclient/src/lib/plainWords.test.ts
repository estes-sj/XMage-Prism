import { expect, test } from 'vitest'
import { formatName, matchLine, matchPlayers, playerDoing, promptText, quitDetail, thinkText, waitText } from './plainWords'

const line = (players: string, result: string, me = 'Ann') => matchLine(matchPlayers(players, result), me)

test('a finished match reads as a sentence', () => {
  expect(line('Ann, Bob', 'Ann [1-0], Bob [0-1]')).toEqual({ text: 'You beat Bob', outcome: 'won' })
  expect(line('Ann [quit], Bob', 'Ann [0-1], Bob [1-0]')).toEqual({ text: 'Bob beat you', outcome: 'lost' })
  expect(line('Ann, Bob, Cy', 'Ann [1-2], Bob [2-1], Cy [0-3]', 'Zoe')).toEqual({ text: 'Bob beat Ann and Cy 2 to 1', outcome: null })
  expect(line('Ann, Bob', 'Ann [0-1-0], Bob [0-1-0]')).toEqual({ text: 'You and Bob drew', outcome: 'drew' })
  expect(matchPlayers('Ann [quit], Bob', '')[0]).toEqual({ name: 'Ann', left: true, wins: null })
})

test('engine words', () => {
  expect(formatName('Variant Magic - Commander')).toBe('Commander')
  expect(promptText('Play instants and activated abilities')).toBe('Respond or pass')
  expect(promptText('Select target creature')).toBe('Select target creature')
  expect(promptText("Choose mode (selected 1 of 2, min 2)<br>Kolaghan's Command [4c4]")).toBe("Choose 2, 1 chosen<br>Kolaghan's Command")
  expect(promptText('Choose mode (selected 0 of 3, min 1)')).toBe('Choose 1 to 3')
  expect(promptText('Choose mode')).toBe('Choose one')
})

test('what a player online is doing', () => {
  expect(playerDoing('not active')).toBe('In the lobby')
  expect(playerDoing('Drafting: 1')).toBe('Drafting')
  expect(playerDoing('Match: 2 Watch: 1 ')).toBe('In a match (2), Watching')
  expect(quitDetail('170 (T:1 Q:5)')).toBe('Of 170 matches: 1 ran out of time, 5 quit')
  expect(quitDetail('0')).toBeUndefined()
})

test('says how long the computers can think', () => {
  expect(thinkText('COMPUTER_MAD', 4, 1)).toBe('Worst case 4 seconds per decision. Most take less.')
  expect(thinkText('COMPUTER_MAD', 2, 3)).toBe('Worst case 2 seconds per decision, 6 when all 3 computers think in turn. Most take less.')
  expect(thinkText('BOT:OxideV2', 4, 3)).toBe('')
})

test('the waiting line is about who, not the step', () => {
  expect(waitText('Precombat Main - Waiting for Bob')).toBe('Waiting for Bob')
  expect(waitText('Bob wins - what a game')).toBe('Bob wins - what a game')
})
