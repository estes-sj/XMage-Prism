import { beforeEach, describe, expect, it } from 'vitest'
import { areaD, areaW } from './seats'

const memory = new Map<string, string>()
globalThis.localStorage = {
  getItem: (k: string) => memory.get(k) ?? null,
  setItem: (k: string, v: string) => void memory.set(k, v),
  removeItem: (k: string) => void memory.delete(k),
} as Storage

const { clampSpot, useArrange } = await import('./arrange')

describe('arrangement', () => {
  beforeEach(() => useArrange.setState({ gameId: '', cards: {} }))

  it('keeps moved cards per game and starts over for a new game', () => {
    const a = useArrange.getState()
    a.move('g1', 'c1', { x: 1, z: 2 })
    expect(useArrange.getState().of('g1')).toEqual({ c1: { x: 1, z: 2 } })
    expect(useArrange.getState().of('g2')).toEqual({})
    useArrange.getState().move('g2', 'c9', { x: 0, z: 0 })
    expect(useArrange.getState().of('g1')).toEqual({})
    expect(JSON.parse(memory.get('xmage.arrange.v1')!)).toEqual({ gameId: 'g2', cards: { c9: { x: 0, z: 0 } } })
  })

  it('resets to the automatic layout', () => {
    useArrange.getState().move('g1', 'c1', { x: 1, z: 2 })
    useArrange.getState().reset()
    expect(useArrange.getState().of('g1')).toEqual({})
  })

  it('keeps a card inside the battlefield', () => {
    expect(clampSpot({ x: 999, z: -999 }, 2, 3)).toEqual({ x: areaW / 2 - 1, z: -(areaD / 2 - 1.5) })
    expect(clampSpot({ x: 1, z: 1 }, 2, 3)).toEqual({ x: 1, z: 1 })
  })
})
