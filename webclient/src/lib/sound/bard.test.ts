/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs'
import { afterEach, expect, test } from 'vitest'
import { isRoom } from '../looks'
import { FINALES, lastFight, lasts, pauseSongs, playingNow, skipSong, songAt, songClock, songTitle, SONGS } from './bard'

const TUNES = SONGS.tavern
const ROUND = TUNES.reduce((s, t) => s + lasts(t) + 45, 0)

/** The songs of the first rounds, in the order they are heard. */
function heard(seed: number, rounds: number) {
  const files: string[] = []
  let s = 1
  while (files.length < rounds * TUNES.length) {
    const now = songAt(s, 'tavern', seed)!
    files.push(now.tune.file)
    s += lasts(now.tune) + 45
  }
  return files
}

test('he plays, rests, and plays another song', () => {
  const first = songAt(1, 'tavern', 5)!
  expect(first.at).toBe(1)
  const end = lasts(first.tune)
  expect(songAt(end + 10, 'tavern', 5)).toBeNull()
  expect(playingNow(end + 10, 5)[0]).toBe(0)
  expect(songAt(end + 46, 'tavern', 5)?.tune).not.toBe(first.tune)
  expect(playingNow(end + 60, 5)[0]).toBe(1)
})

test('every round has each song once, and none twice in a row', () => {
  for (let seed = 1; seed < 200; seed++) {
    const files = heard(seed, 6)
    for (let r = 0; r < 6; r++) expect(new Set(files.slice(r * TUNES.length, (r + 1) * TUNES.length)).size).toBe(TUNES.length)
    files.forEach((f, i) => i && expect(f).not.toBe(files[i - 1]))
  }
})

test('any song may be the first, about as often', () => {
  const firsts = Array.from({ length: 10000 }, (_, k) => songAt(1, 'tavern', 1 + k * 7654321)!.tune.file)
  for (const t of TUNES) expect(firsts.filter((f) => f === t.file).length).toBeGreaterThan(6000 / TUNES.length)
})

test('the picture and the sound are at the same place in the same song', () => {
  for (let s = 0; s < ROUND * 2; s += 7.3) {
    const now = songAt(s)
    const [soft, nods] = playingNow(s)
    if (now) expect(nods).toBeCloseTo(now.at / now.tune.eighth / now.tune.nod!)
    else expect(soft).toBe(0)
  }
})

test('his left hand moves at each bar and his right one keeps the eighths, in any meter', () => {
  for (const t of TUNES) {
    let start = 0
    while (songAt(start, 'tavern', 1)?.tune !== t) start += 0.5
    start -= songAt(start, 'tavern', 1)!.at
    for (let e = 0.25; e < t.size * 5; e += 0.5) {
      const z = playingNow(start + e * t.eighth, 1)[2]
      expect(Math.floor(z / 6)).toBe(Math.floor(e / t.size))
      expect(Math.cos(z * Math.PI)).toBeCloseTo(Math.cos(e * Math.PI), 4)
    }
  }
})

test('the song has a name while it plays and in the rest after it', () => {
  const { tune } = songAt(1, 'hoard', 5)!
  expect(songTitle(1, 'hoard', 5)).toBe(`Now playing: ${tune.title}`)
  expect(songTitle(lasts(tune) + 1, 'hoard', 5)).toBe(`Just played: ${tune.title}`)
  expect(songTitle(lasts(tune) + 44, 'hoard', 5)).toBe(`Just played: ${tune.title}`)
  expect(songTitle(1, 'nowhere')).toBe('')
})

afterEach(() => lastFight(null, 'tavern'))

test('every room has two songs or more for the last fight, and the bard can play his', () => {
  expect(Object.keys(FINALES).sort()).toEqual(Object.keys(SONGS).sort())
  for (const songs of Object.values(FINALES)) expect(songs.length).toBeGreaterThan(1)
  for (const t of FINALES.tavern) expect([t.size % 2, t.nod! > 0]).toEqual([0, true])
})

test('the last fight changes the music after a hush, and its songs take turns with hardly a rest', () => {
  lastFight(true, 'hoard', 100)
  lastFight(true, 'hoard', 105)
  expect(songAt(101, 'hoard')).toBeNull()
  const first = songAt(106.5, 'hoard')!
  expect(first.at).toBeCloseTo(0.5)
  expect(FINALES.hoard).toContain(first.tune)
  const second = songAt(106 + lasts(first.tune) + 3.5, 'hoard')!
  expect(FINALES.hoard).toContain(second.tune)
  expect(second.tune).not.toBe(first.tune)
})

test('when the danger passes, its song is played to the end; a finished game stops it', () => {
  lastFight(true, 'hoard', 100)
  const { tune } = songAt(110, 'hoard')!
  lastFight(false, 'hoard', 110)
  expect(songAt(111, 'hoard')!.tune).toBe(tune)
  lastFight(false, 'hoard', 106 + lasts(tune) + 1)
  expect(FINALES.hoard).not.toContain(songAt(1, 'hoard')!.tune)
  lastFight(true, 'hoard', 200)
  lastFight(null, 'hoard', 210)
  expect(FINALES.hoard).not.toContain(songAt(1, 'hoard')!.tune)
})

test('a pause holds the song where it is, and the bard rests', () => {
  pauseSongs(true)
  const held = songClock()
  expect(playingNow()).toEqual([0, 0, 0])
  expect(songClock()).toBe(held)
  pauseSongs(false)
  expect(songClock() - held).toBeLessThan(0.5)
})

test('a skip goes on to the start of the next song: from a song, a rest, a pause and in the last fight', () => {
  const next = (room: string) => songAt(songClock() + 2.1, room)!
  skipSong('hoard')
  for (const paused of [false, true, false]) {
    // two seconds before a song: a rest, so nothing is cut off
    expect(songAt(songClock(), 'hoard')).toBeNull()
    const { tune, at } = next('hoard')
    expect(at).toBeLessThan(0.5)
    expect(skipSong('hoard')).toBeNull()
    expect(next('hoard').tune).toBe(tune)
    const clock = performance.now
    performance.now = () => clock.call(performance) + 9000
    pauseSongs(paused)
    expect(skipSong('hoard')).toBe(tune)
    expect(next('hoard').tune).not.toBe(tune)
    performance.now = clock
    pauseSongs(false)
    skipSong('hoard')
  }
  lastFight(true, 'hoard')
  skipSong('hoard')
  expect(FINALES.hoard).toContain(next('hoard').tune)
})

test('the first song of a game starts with its first note, after the quiet that was asked for', () => {
  skipSong('hoard', 4)
  expect(songAt(songClock() + 3.8, 'hoard')).toBeNull()
  expect(songAt(songClock() + 4.1, 'hoard')!.at).toBeLessThan(0.5)
})

test('a room without songs is silent', () => expect(songAt(1, 'nowhere')).toBeNull())

test('a room plays each of its songs before one comes again', () => {
  const songs = SONGS.hoard
  const round = songs.reduce((n, t) => n + lasts(t) + 45, 0)
  for (let seed = 1; seed < 20; seed++) {
    const heard = new Set<string>()
    for (let s = 1; s < round; s += 10) heard.add(songAt(s, 'hoard', seed)?.tune.file ?? '')
    heard.delete('')
    expect(heard.size).toBe(songs.length)
  }
})

test('every song of a room is as long as its recording', () => {
  for (const [room, songs] of [...Object.entries(SONGS), ...Object.entries(FINALES)]) {
    expect(isRoom(room), room).toBe(true)
    for (const t of songs) {
      // the newest songs are not in the repository
      if (!existsSync(`public${t.file}`)) continue
      // the first frame, after the tag, tells how many kbit a second there are; a song rings a few seconds after its last bar
      const mp3 = readFileSync(`public${t.file}`)
      const frame = 10 + ((mp3[6] << 21) | (mp3[7] << 14) | (mp3[8] << 7) | mp3[9])
      const kbit = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320][mp3[frame + 2] >> 4]
      const seconds = mp3.length / (kbit * 125)
      expect(seconds, t.file).toBeGreaterThan(lasts(t) + 2)
      expect(seconds, t.file).toBeLessThan(lasts(t) + 8)
    }
  }
}, 60_000) // reads every recording, which takes long on a busy machine
