import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { ARENA_GROUPS } from './looks'

it('has a small picture for every tile a background is picked from', () => {
  const missing = ARENA_GROUPS.flatMap((g) => g.list).filter((a) => a.id !== 'felt' && !existsSync(`public/arenas/small/${a.id}.webp`))
  expect(missing.map((a) => a.id)).toEqual([])
})
