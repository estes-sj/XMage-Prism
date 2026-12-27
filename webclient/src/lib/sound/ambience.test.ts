import { expect, test } from 'vitest'
import { ARENAS, isRoom } from '../looks'
import { layer, ROOM_SOUND, SONGS_FOR } from './ambience'
import { SONGS } from './bard'

test('every room has a sound', () => {
  for (const { id } of ARENAS) expect(!!ROOM_SOUND[id], id).toBe(isRoom(id))
})

test('each layer is heard, stays below full volume and has no click where it starts again', () => {
  let seed = 1
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (const kind of new Set(Object.values(ROOM_SOUND).flatMap((r) => Object.keys(r))) as Set<Parameters<typeof layer>[0]>) {
    const d = layer(kind, 8000, random)
    const peak = d.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
    expect(peak, kind).toBeGreaterThan(0.02)
    expect(peak, kind).toBeLessThan(1)
    // the step over the seam is no larger than the steps elsewhere
    let step = 0
    for (let i = 1; i < d.length; i++) step = Math.max(step, Math.abs(d[i] - d[i - 1]))
    expect(Math.abs(d[0] - d[d.length - 1]), kind).toBeLessThanOrEqual(step + 1e-6)
  }
})

test('every background has songs: a room its own, a flat one those of a room that suits it', () => {
  for (const { id } of ARENAS) {
    expect(!!SONGS_FOR[id], id).toBe(!isRoom(id))
    expect(SONGS[SONGS_FOR[id] ?? id]?.length, id).toBeGreaterThan(0)
  }
})
