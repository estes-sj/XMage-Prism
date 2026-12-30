import { expect, it, vi } from 'vitest'

vi.hoisted(() => vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }))
const { afterGame, changed, isOver, nextGame, useRuns } = await import('./runs')
type Run = import('./runs').Run

const run = (kind: Run['kind'], results: Run['results'] = []): Run => ({ kind, results, deck: '', deckName: '', life: 0, gameId: 'g' })

it('a gauntlet carries life over, plays a draw again and ends with a loss', () => {
  let r = afterGame(run('gauntlet'), 'won', 31)
  expect([r.life, nextGame(r), isOver(r), r.gameId]).toEqual([31, 2, false, null])
  r = afterGame(r, 'draw', 0)
  expect([r.life, nextGame(r), isOver(r)]).toEqual([31, 2, false])
  expect(isOver(afterGame(r, 'lost', 0))).toBe(true)
  expect(isOver(run('gauntlet', ['won', 'won', 'won', 'won', 'won']))).toBe(true)
})

it('sealed plays its three games whatever happens', () => {
  expect(isOver(run('sealed', ['lost', 'lost']))).toBe(false)
  expect(isOver(run('sealed', ['lost', 'won', 'lost']))).toBe(true)
  expect(isOver(run('draft', ['won', 'draw', 'won']))).toBe(false)
  expect(useRuns.getState()).toEqual({})
})

it('counts changed cards whatever their printing', () => {
  expect(changed('4 [M10:146] Lightning Bolt\n20 Mountain', '4 [2XM:1] Lightning Bolt\n20 Mountain')).toBe(0)
  expect(changed('4 Lightning Bolt\n20 Mountain', '2 Lightning Bolt\n3 Shock\n19 Mountain\nSB: 1 [X:1] Krenko')).toBe(4)
})

it('counts a game given up from the lobby as lost', async () => {
  const { useStore } = await import('../state/store')
  useRuns.setState({ sealed: run('sealed', ['won']) })
  useStore.setState({ conceded: 'g' })
  expect(useRuns.getState().sealed).toMatchObject({ results: ['won', 'lost'], gameId: null })
})
