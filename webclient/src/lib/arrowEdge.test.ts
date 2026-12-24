import { expect, it } from 'vitest'
import { edgeOf } from './arrowEdge'

const box = { x: 0, y: 0, w: 100, h: 140 }

it('an arrow leaves a card at the edge it points through', () => {
  expect(edgeOf(box, { x: 500, y: 70 }, 0)).toEqual({ x: 100, y: 70 })
  expect(edgeOf(box, { x: 50, y: -400 }, 0)).toEqual({ x: 50, y: 0 })
})

it('a portrait is left at its rim, and a point inside is never overshot', () => {
  const at = edgeOf({ x: 0, y: 0, w: 100, h: 100, round: true }, { x: 350, y: 350 }, 0)
  expect(Math.hypot(at.x - 50, at.y - 50)).toBeCloseTo(50)
  expect(edgeOf(box, { x: 55, y: 70 })).toEqual({ x: 55, y: 70 })
})
