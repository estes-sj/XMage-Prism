import { seeded } from '../../components/game/intro/kit'

/*
 * The music of the rooms, recorded with a small band (design/music makes it), with a rest after each song. In the tavern
 * the bard plays it. What is heard follows from the clock alone, so his hands, his head and the sound keep the same time.
 */
type Tune = { file: string; title: string; /** seconds for an eighth */ eighth: number; bars: number; /** eighths in a bar, an even number */ size: number; /** eighths between two of the bard's nods */ nod?: number }

/** The songs of each room. The numbers are those of design/music. */
export const SONGS: Record<string, Tune[]> = {
  tavern: [
    { file: '/music/bard-jig.mp3', title: 'The Last Barrel', eighth: 0.19, bars: 88, size: 6, nod: 3 },
    { file: '/music/bard-ballad.mp3', title: 'Snow on the Old Road', eighth: 0.36, bars: 76, size: 6, nod: 6 },
    { file: '/music/bard-ferry.mp3', title: 'Lanterns on the Ferry', eighth: 0.205, bars: 112, size: 6, nod: 6 },
    { file: '/music/bard-goat.mp3', title: 'The Goat at the Gate', eighth: 0.158, bars: 112, size: 8, nod: 4 },
    { file: '/music/bard-chair.mp3', title: 'The Empty Chair at Supper', eighth: 0.4, bars: 52, size: 8, nod: 4 },
  ],
  graveyard: [
    { file: '/music/graveyard-1.mp3', title: 'The Names Worn Smooth', eighth: 0.335, bars: 80, size: 6 },
    { file: '/music/graveyard-2.mp3', title: 'No Hand on the Lantern', eighth: 0.41, bars: 42, size: 8 },
  ],
  lavahall: [
    { file: '/music/lavahall-1.mp3', title: 'Where the Mountain Works', eighth: 0.275, bars: 80, size: 8 },
    { file: '/music/lavahall-2.mp3', title: 'The Slag Cools', eighth: 0.42, bars: 42, size: 8 },
  ],
  hoard: [
    { file: '/music/hoard-1.mp3', title: 'Every Coin Has Its Place', eighth: 0.285, bars: 72, size: 8 },
    { file: '/music/hoard-2.mp3', title: 'Asleep, Mostly', eighth: 0.43, bars: 56, size: 6 },
  ],
}
const REST = 45
/** another order at every visit */
const SEED = 1 + Math.floor(Math.random() * 1e9)
/** seconds a tune plays, without its last ring */
export const lasts = (t: Tune) => t.bars * t.size * t.eighth

/** The order of a round: every song once, and never the one that ended the round before. */
function order(songs: Tune[], round: number, seed: number): Tune[] {
  const shuffled = (n: number) => {
    // the first numbers of near seeds are alike
    const random = seeded(((seed + n * 7919) % 2147483646) + 1)
    random()
    const o = [...songs]
    for (let i = o.length - 1; i > 0; i--) {
      const k = Math.floor(random() * (i + 1))
      ;[o[i], o[k]] = [o[k], o[i]]
    }
    return o
  }
  // two songs take turns
  if (songs.length < 3) return shuffled(0)
  const now = shuffled(round)
  // changing places at the start leaves the end as it is, so one round back is far enough to look
  if (round > 0 && now[0] === shuffled(round - 1).at(-1)) [now[0], now[1]] = [now[1], now[0]]
  return now
}

/** What a room plays at a moment, in seconds: the song and how far into it, or null for a rest. */
export function songAt(seconds: number, room = 'tavern', seed = SEED): { tune: Tune; at: number } | null {
  const songs = SONGS[room]
  if (!songs) return null
  const all = songs.reduce((s, t) => s + lasts(t) + REST, 0)
  let s = seconds % all
  for (const tune of order(songs, Math.floor(seconds / all), seed)) {
    if (s < lasts(tune)) return { tune, at: s }
    s -= lasts(tune) + REST
    if (s < 0) return null
  }
  return null
}

/** For the picture: how much the bard plays (0 to 1), his nods so far, and the eighths so far, six to a bar. */
export function playingNow(seconds = performance.now() / 1000, seed = SEED): [number, number, number] {
  const now = songAt(seconds, 'tavern', seed)
  if (!now) return [0, 0, 0]
  const { tune: t, at } = now
  const soft = Math.min(1, at / 1.5, (lasts(t) - at) / 1.5)
  const eighths = at / t.eighth
  const bar = Math.floor(eighths / t.size)
  // his left hand moves after every six, his right one goes up and down in two: a longer bar plays its last beat again
  let beat = eighths - bar * t.size
  while (beat >= 6) beat -= 2
  return [Math.max(0, soft), eighths / (t.nod ?? t.size), bar * 6 + beat]
}
