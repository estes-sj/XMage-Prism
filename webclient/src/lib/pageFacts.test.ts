import { expect, test } from 'vitest'
import { changed } from './pageFacts'
import { DEFAULT_ENGINE, DEFAULT_UI } from './useSettings'

test('only what differs from the defaults is told, and never the picks of your own', () => {
  expect(changed(DEFAULT_UI, DEFAULT_ENGINE)).toEqual({})
  const stops = { ...DEFAULT_ENGINE.stops, yourTurn: { ...DEFAULT_ENGINE.stops.yourTurn, upkeep: true } }
  expect(changed({ ...DEFAULT_UI, calm: true, volume: 0.333, foils: ['Sol Ring'], avatar: 'ann', detailAsked: true }, { ...DEFAULT_ENGINE, stops })).toEqual({
    calm: 'true',
    volume: '0.35',
    foils: 'own',
    avatar: 'own',
    'stops.yourTurn.upkeep': 'true',
  })
})
