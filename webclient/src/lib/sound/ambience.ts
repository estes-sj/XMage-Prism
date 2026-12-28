import { tableArenaNow, tableRoom } from '../tableArena'
import { useEffect } from 'react'
import { useStore } from '../../state/store'
import { isRoom } from '../looks'
import { onWake } from '../../components/game/arena/stir'
import { playAnswer } from './answers'
import { FINALES, HUSH, lastFight as finale, lasts, pauseSongs, skipSong, songAt, songClock, songPaused, songTitle, songUrl } from './bard'
import { lastFight } from '../combatForecast'
import { musicBus, roomBus } from '../sounds'
import { loadMusicUrl } from '../useDocs'
import { useSettings } from '../useSettings'

/*
 * The quiet sound of a room, made in the browser: a few seconds of fire, wind, water or a deep murmur per layer, which
 * are played over and over. The layers have different lengths, so together they do not repeat where one hears it.
 */
type Layer = 'fire' | 'wind' | 'water' | 'leaves' | 'deep' | 'lava'

export const ROOM_SOUND: Record<string, Partial<Record<Layer, number>>> = {
  manor: { fire: 0.7, wind: 0.25 },
  foundry: { deep: 0.5, fire: 0.3 },
  grove: { leaves: 0.6, water: 0.3 },
  icehall: { wind: 0.8 },
  lavahall: { lava: 0.7, deep: 0.4 },
  skytemple: { wind: 0.6 },
  library: { fire: 0.4, wind: 0.15 },
  sunken: { deep: 0.8 },
  graveyard: { wind: 0.6, leaves: 0.2 },
  desert: { wind: 0.6 },
  blackspire: { lava: 0.6, deep: 0.5, wind: 0.2 },
  winterhold: { fire: 0.5, wind: 0.4 },
  hoard: { deep: 0.7, fire: 0.25 },
  tavern: { fire: 0.8 },
  sanctum: { deep: 0.4, wind: 0.35 },
  galleon: { water: 0.6, wind: 0.4 },
  shrine: { water: 0.35, wind: 0.25 },
  colosseum: { wind: 0.3 },
  stardeck: { deep: 0.6 },
  skyline: { wind: 0.45, water: 0.2 },
}
/** full volume of the slider: barely there, as a room is background */
const LOUDEST = 0.22
/** and under a song, so that a deep hum or a lava lake does not cover it */
const UNDER_SONG = 0.4
const SECONDS: Record<Layer, number> = { fire: 9, wind: 13, water: 7, leaves: 11, deep: 12, lava: 10 }

/** One layer, `rate` samples a second. Its end runs into its beginning, so it can be played in a loop. */
export function layer(kind: Layer, rate: number, random = Math.random): Float32Array {
  const n = SECONDS[kind] * rate
  // a third of a second more, which is laid under the beginning
  const over = Math.round(rate / 3)
  const d = new Float32Array(n + over)
  const TAU = Math.PI * 2
  const noise = () => random() * 2 - 1
  /** noise with only what is below `hz(t)` */
  const low = (hz: (t: number) => number, gain: (t: number) => number) => {
    let y = 0
    let z = 0
    for (let i = 0; i < d.length; i++) {
      const t = i / rate
      const k = 1 - Math.exp((-TAU * hz(t)) / rate)
      y += k * (noise() - y)
      z += k * (y - z)
      d[i] += z * gain(t)
    }
  }
  /** a short sound at a random time, again and again */
  const drops = (perSecond: number, one: (at: number) => void) => {
    for (let k = 0; k < perSecond * SECONDS[kind]; k++) one(Math.floor(random() * n))
  }
  const ring = (at: number, hz: number, fall: number, gain: number, bend = 0) => {
    for (let i = 0; i < rate * Math.min(0.4, 6 / fall) && at + i < d.length; i++) {
      const t = i / rate
      d[at + i] += Math.sin(TAU * (hz + bend * t) * t) * Math.exp(-t * fall) * Math.min(1, t * 400) * gain
    }
  }
  // whole turns in the loop, so a slow swell has no seam either
  const swell = (turns: number, by: number) => (t: number) => 1 - by + by * Math.sin((TAU * turns * t) / SECONDS[kind])
  if (kind === 'fire' || kind === 'lava') {
    low(() => (kind === 'fire' ? 190 : 90), (t) => 2.6 * swell(3, 0.25)(t))
    if (kind === 'fire') drops(13, (at) => {
      const g = 0.02 + 0.09 * random() ** 4
      const fall = 300 + random() * 900
      for (let i = 0; i < rate * 0.02 && at + i < d.length; i++) d[at + i] += noise() * g * Math.exp((-i / rate) * fall)
    })
    else drops(1.6, (at) => ring(at, 55 + random() * 50, 9, 0.25, 90))
  } else if (kind === 'wind') low((t) => 330 + 210 * Math.sin((TAU * 2 * t) / 13) + 90 * Math.sin((TAU * 5 * t) / 13), (t) => 1.5 * swell(3, 0.4)(t))
  else if (kind === 'leaves') low((t) => 2600 + 900 * Math.sin((TAU * 3 * t) / 11), (t) => 0.22 * swell(4, 0.45)(t))
  else if (kind === 'water') {
    low(() => 900, () => 0.25)
    drops(9, (at) => ring(at, 500 + random() * 900, 22 + random() * 20, 0.05 * random(), 1200))
  } else low((t) => 85 + 25 * Math.sin((TAU * 2 * t) / 12), (t) => 4 * swell(2, 0.3)(t))
  for (let i = 0; i < over; i++) {
    const u = i / over
    d[i] = d[i] * Math.sqrt(u) + d[n + i] * Math.sqrt(1 - u)
  }
  const one = d.slice(0, n)
  // random peaks may add up: never above full volume
  const peak = one.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
  return peak > 0.9 ? one.map((v) => (v * 0.9) / peak) : one
}

/** The room heard now, and how to change it: null fades it out. */
function player() {
  let now: string | null = null
  let out: GainNode | null = null
  let playing: AudioBufferSourceNode[] = []
  const buffers = new Map<Layer, AudioBuffer>()
  return (want: string | null, song = false) => {
    if (want === now) return void out?.gain.setTargetAtTime(song ? LOUDEST * UNDER_SONG : LOUDEST, out.context.currentTime, 2.5)
    const bus = roomBus()
    if (want && !bus) return // no sound yet: asked again soon
    now = want
    if (out) {
      const [gone, old] = [out, playing]
      gone.gain.setTargetAtTime(0, gone.context.currentTime, 0.5)
      setTimeout(() => (old.forEach((s) => s.stop()), gone.disconnect()), 3000)
      out = null
      playing = []
    }
    if (!want || !bus) return
    const { ctx } = bus
    out = ctx.createGain()
    out.gain.value = 0
    out.gain.setTargetAtTime(LOUDEST, ctx.currentTime, 2.5)
    out.connect(bus.out)
    for (const [kind, gain] of Object.entries(ROOM_SOUND[want] ?? {}) as [Layer, number][]) {
      let b = buffers.get(kind)
      if (!b) {
        b = ctx.createBuffer(1, SECONDS[kind] * 22050, 22050)
        b.copyToChannel(layer(kind, 22050) as Float32Array<ArrayBuffer>, 0)
        buffers.set(kind, b)
      }
      const s = ctx.createBufferSource()
      s.buffer = b
      s.loop = true
      const g = ctx.createGain()
      g.gain.value = gain
      s.connect(g).connect(out)
      s.start(0, Math.random() * SECONDS[kind])
      playing.push(s)
    }
  }
}

const play = player()

/** how loud a song is at full Music volume: something faint behind the game, also for who saved a volume when the songs were louder */
const SONG_LEVEL = 0.52
/** the last fight comes to the front */
const FIGHT_LEVEL = 0.7

/** The song of a room, over its quiet sound; says whether one is heard. It is fetched and set some seconds ahead, so its first note is heard; else it starts wherever the clock is by now, which the bard's hands follow too. */
function minstrel() {
  // only the song that plays now: decoded, one takes some 60 MB
  let had: { file: string; sound: AudioBuffer | null } | null = null
  let on: { room: string; file: string; /** when its last bar is over */ ends: number; source: AudioBufferSourceNode; out: GainNode } | null = null
  return (room: string | null): boolean => {
    const now = songClock()
    const next = room ? songAt(now + HUSH, room) : null
    const song = (room && songAt(now, room)) || (next && { tune: next.tune, at: next.at - HUSH })
    if (on && (on.room !== room || on.file !== song?.tune.file)) {
      // left the room, or the last fight begins: the music stops; the end of a song rings out by itself
      if (on.room !== room || now < on.ends) {
        const { source, out } = on
        // before the last fight it fades slowly, into a silence
        const slow = on.room === room
        out.gain.setTargetAtTime(0, out.context.currentTime, slow ? 1.1 : 0.3)
        setTimeout(() => source.stop(), slow ? 5000 : 1500)
      }
      on = null
    }
    if (had && had.file !== song?.tune.file) had = null
    const bus = song && !on && musicBus()
    if (!room || !song || !bus) return !!on
    const { ctx } = bus
    const { file } = song.tune
    if (!had) {
      const mine = (had = { file, sound: null as AudioBuffer | null })
      fetch(songUrl(song.tune, songsAt))
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((b) => ctx.decodeAudioData(b))
        .then((b) => void (mine.sound = b))
        // without music the room still has its own sound
        .catch(() => {})
      return false
    }
    if (!had.sound) return false
    const source = ctx.createBufferSource()
    source.buffer = had.sound
    const out = ctx.createGain()
    out.gain.value = 0
    out.gain.setTargetAtTime(FINALES[room]?.includes(song.tune) ? FIGHT_LEVEL : SONG_LEVEL, ctx.currentTime, 0.25)
    source.connect(out).connect(bus.out)
    source.start(ctx.currentTime + Math.max(0, -song.at), Math.max(0, song.at))
    on = { room, file, ends: now + lasts(song.tune) - song.at, source, out }
    return true
  }
}
const sing = minstrel()

/** The room whose sound is on in this game, or null. */
function heardRoom(): string | null {
  const { ui } = useSettings.getState()
  const room = tableArenaNow()
  return ui.sound && ui.highDetail && isRoom(room) && useStore.getState().game?.state ? room : null
}

/** where the songs are; empty until the server says so, and on one without songs */
let songsAt = ''

/** whether the page shows the lobby or the deck editor, not a demo or the page with all the songs */
let lobby = false

/** the room whose songs suit a flat background */
export const SONGS_FOR: Record<string, string> = { felt: 'tavern', duel: 'colosseum', coffee: 'tavern', carbon: 'foundry', abstract: 'sunken', nebula: 'stardeck', galaxy: 'stardeck', island: 'galleon', pixel: 'skyline' }

/** the game whose songs have begun, and the time on the songs' clock of their first note */
let begun = ''
let first = 0
/** seconds of quiet between the opening of a game and its first song */
const QUIET = 4

/** The songs of a game begin with a first note, some seconds after its opening is over. */
function begin() {
  const { game } = useStore.getState()
  if (!game?.state || game.gameId === begun || document.hidden) return
  // the opening is drawn with the table, which may still be loading
  if (!document.querySelector('.game') || document.querySelector('.game-intro:not([data-done])')) return
  begun = game.gameId
  const room = songRoom()
  if (!room) return
  const paused = songPaused()
  skipSong(room, QUIET)
  first = songClock() + QUIET
  pauseSongs(paused)
}

/** The room whose songs are on, or null, as while a game opens. A game without High detail plays those of the room its table has, a demo or a replay those that suit its background, the lobby those of the tavern. */
export function songRoom(): string | null {
  const { ui } = useSettings.getState()
  const { game, demo, status, username } = useStore.getState()
  if (!songsAt || !ui.sound || !ui.musicVolume) return null
  if (!game) return lobby && ui.musicInLobby && status === 'open' && username ? 'tavern' : null
  if (!ui.roomSongs || !game.state || game.gameId !== begun) return null
  const here = tableArenaNow()
  return heardRoom() ?? (demo || game.replay ? (SONGS_FOR[here] ?? here) : tableRoom(game.gameId, game.arena))
}

/** "Now playing: …" for the room whose songs are on, or nothing. */
export function roomSong(): string {
  const room = songRoom()
  return room && songClock() >= first ? songTitle(songClock(), room) : ''
}

function look() {
  begin()
  const [here, songs] = document.hidden ? [null, null] : [heardRoom(), songRoom()]
  const { game } = useStore.getState()
  finale(game?.state && !game.over ? lastFight(game.state.players) : null, songs ?? '')
  play(useSettings.getState().ui.roomVolume > 0 ? here : null, sing(songPaused() ? null : songs))
}

export function togglePause() {
  pauseSongs(!songPaused())
  look()
}

/** On to the next song. The server counts which one was cut off, without the name of who did it. */
export function skip() {
  const room = songRoom()
  if (!room) return
  sing(null)
  const cut = skipSong(room)
  look()
  const { demo, remote, rpc } = useStore.getState()
  if (cut && !demo && !remote) void rpc('songSkipped', { song: cut.file.slice('/music/'.length, -'.mp3'.length) }).catch(() => undefined)
}

/** Plays the sound and the songs of the room a game stands in, while the page is in front; `inLobby`: the lobby may have its songs. */
export function useAmbience(inLobby: boolean) {
  useEffect(() => void (lobby = inLobby), [inLobby])
  useEffect(() => {
    void loadMusicUrl().then((url) => (songsAt = url))
    // a slow look also starts it after the first click
    const timer = setInterval(look, 700)
    document.addEventListener('visibilitychange', look)
    const deaf = onWake(() => {
      const room = document.hidden ? null : heardRoom()
      if (room) playAnswer(room)
    })
    return () => {
      deaf()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', look)
      play(null)
      sing(null)
    }
  }, [])
}
