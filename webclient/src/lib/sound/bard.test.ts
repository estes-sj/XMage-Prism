import { expect, test } from 'vitest'
import { lasts, lute, playingNow, pluck, plucks, songAt, TUNES } from './bard'

test('every bar of the tunes is full, and there is a chord for each', () => {
  for (const t of TUNES) {
    expect(() => plucks(t)).not.toThrow()
    expect(t.melody.split('|').length).toBe(t.chords.split(' ').length)
  }
})

test('he plays, rests, and plays the other tune', () => {
  const first = lasts(TUNES[0])
  expect(songAt(1)).toEqual({ tune: 0, at: 1 })
  expect(songAt(first + 10)).toBeNull()
  expect(playingNow(first + 10)[0]).toBe(0)
  expect(songAt(first + 46)?.tune).toBe(1)
  expect(playingNow(first + 60)[0]).toBe(1)
})

test('the strings are in tune', () => {
  const rate = 22050
  for (const [midi, hz] of [[69, 440], [50, 146.83], [77, 698.46]]) {
    const a = pluck(midi, rate)
    // how like itself it is some turns later, between two samples as well
    const like = (lag: number) => {
      const [n, part] = [Math.floor(lag), lag % 1]
      let sum = 0
      for (let i = 6000; i < 12000; i++) sum += a[i] * (a[i + n] * (1 - part) + a[i + n + 1] * part)
      return sum
    }
    const turns = 20
    const cents = Array.from({ length: 81 }, (_, i) => i - 40)
    const best = cents.reduce((m, c) => (like((turns * rate) / (hz * 2 ** (c / 1200))) > like((turns * rate) / (hz * 2 ** (m / 1200))) ? c : m))
    expect(Math.abs(best), `note ${midi} is ${best} cents off`).toBeLessThan(10)
  }
})

test('a tune is never above full volume, and rings out', () => {
  const a = lute(TUNES[1], 11025)
  expect(Math.max(...a.map(Math.abs).slice(0, 90000))).toBeLessThan(0.901)
  expect(Math.max(...a.slice(-200).map(Math.abs))).toBeLessThan(0.05)
})
