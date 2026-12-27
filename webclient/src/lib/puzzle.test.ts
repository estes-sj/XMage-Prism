import { expect, it, vi } from 'vitest'

vi.hoisted(() => vi.stubGlobal('localStorage', { getItem: () => '["a",3]', setItem: () => undefined }))
const { boardSet, judge, noteSolved, setNow, usePuzzle } = await import('./puzzle')

it('fails with the turn or the game, is solved by winning, and marks each puzzle once', () => {
  expect(judge({ over: false, won: false, myTurn: true, begun: true })).toBe('playing')
  expect(judge({ over: false, won: false, myTurn: false, begun: true })).toBe('failed')
  // the board is down, the news of your turn is still on its way
  expect(judge({ over: false, won: false, myTurn: false, begun: false })).toBe('playing')
  expect(judge({ over: true, won: true, myTurn: true, begun: true })).toBe('solved')
  expect(judge({ over: true, won: false, myTurn: true, begun: true })).toBe('failed')
  expect(usePuzzle.getState().solved).toEqual(['a'])
  noteSolved('b')
  noteSolved('b')
  expect(usePuzzle.getState().solved).toEqual(['a', 'b'])
})

it('is yours to play once the board is down', () => {
  boardSet(true, '')
  expect(usePuzzle.getState().now).toBeNull()
  setNow({ puzzle: { id: 'a', title: '', goal: '', hint: '', learned: '' }, at: 'setting' })
  boardSet(true, '')
  expect(usePuzzle.getState().now?.at).toBe('playing')
})
