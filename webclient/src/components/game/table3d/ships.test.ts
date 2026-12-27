import { expect, test } from 'vitest'
import { goesUnder, type Pass, passNow, shotsOf, wayOf } from './ships'

test('no ship comes near the glass, some pass below the deck, and the windows are often empty', () => {
  let empty = 0
  const below = new Set<boolean>()
  for (let t = 0; t < 1200; t += 0.25) {
    const pass = passNow(t)
    if (!pass) { empty++; continue }
    for (const who of [0, 1]) {
      const p = wayOf(pass.kind, who, pass.e, pass.n)
      below.add(goesUnder(pass.n))
      // over the deck's own round there is only the way below it
      if (Math.hypot(p.x, p.z) < 15) expect(p.y, `${pass.kind} at ${t}`).toBeLessThan(-11)
    }
  }
  expect(below.size).toBe(2)
  expect(empty / 4800).toBeGreaterThan(0.35)
})

test('only fights have shots, and both sides fire in a duel', () => {
  for (const kind of ['freighter', 'courier'] as Pass[]) expect(shotsOf(kind, 1)).toEqual([])
  expect(new Set(shotsOf('duel', 4).map((s) => s.from))).toEqual(new Set([0, 1]))
  expect(new Set(shotsOf('chase', 4).map((s) => s.from))).toEqual(new Set([1]))
})

test('a great hit calls a chase, and nothing appears in the middle of its way afterward', () => {
  expect(passNow(100, 100)).toMatchObject({ kind: 'chase', e: 0 })
  expect(passNow(114, 100)).toBeNull()
})
