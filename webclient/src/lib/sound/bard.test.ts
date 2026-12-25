/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { lasts, playingNow, songAt, TUNES } from './bard'

test('he plays, rests, and plays the other tune', () => {
  const first = lasts(TUNES[0])
  expect(songAt(1)).toEqual({ tune: 0, at: 1 })
  expect(songAt(first + 10)).toBeNull()
  expect(playingNow(first + 10)[0]).toBe(0)
  expect(songAt(first + 46)?.tune).toBe(1)
  expect(playingNow(first + 60)[0]).toBe(1)
})

test('his hands stop with the recording', () => {
  for (const t of TUNES) {
    // 128 kbit a second; a tune rings a few seconds after its last bar, and before his next one
    const seconds = readFileSync(`public${t.file}`).length / 16000
    expect(seconds).toBeGreaterThan(lasts(t) + 2)
    expect(seconds).toBeLessThan(lasts(t) + 8)
  }
})
