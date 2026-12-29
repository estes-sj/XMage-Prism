import { beforeEach, expect, it, vi } from 'vitest'

const kept = new Map<string, string>()
vi.hoisted(() => vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }))
const { dropOwn, setOwner } = await import('./ownStorage')
const { setRun, useRuns } = await import('./runs')
const { noteSolved, usePuzzle } = await import('./puzzle')

const run = { kind: 'gauntlet' as const, results: ['won' as const], deck: '', deckName: 'Goblins', life: 13, gameId: null }
const life = () => useRuns.getState().gauntlet?.life

beforeEach(() => {
  kept.clear()
  vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v), removeItem: (k: string) => kept.delete(k) })
  setOwner('')
})

it('one account does not see the gauntlet and the puzzles of another', () => {
  setOwner('Sam')
  setRun('gauntlet', run)
  noteSolved('p1')
  setOwner('Kim')
  expect([life(), usePuzzle.getState().solved]).toEqual([undefined, []])
  setOwner('')
  expect(life()).toBeUndefined()
  setOwner('sam')
  expect([life(), usePuzzle.getState().solved]).toEqual([13, ['p1']])
  dropOwn()
  setOwner('Sam')
  expect(life()).toBeUndefined()
})

it('a guest who makes an account takes the progress along, one who signs in to another does not', () => {
  setRun('gauntlet', run)
  setOwner('Kim')
  expect(life()).toBeUndefined()
  setOwner('')
  setOwner('Sam', true)
  expect(life()).toBe(13)
  setOwner('')
  expect(life()).toBeUndefined()
})

it('progress from before accounts were apart goes to the first account, once', () => {
  kept.clear()
  kept.set('xmage.runs.v1', JSON.stringify({ gauntlet: run }))
  setOwner('Sam')
  expect(life()).toBe(13)
  setOwner('Kim')
  expect(life()).toBeUndefined()
})
