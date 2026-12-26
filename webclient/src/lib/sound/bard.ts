import { seeded } from '../../components/game/intro/kit'

/*
 * The music of the rooms, recorded with a small band (design/music makes it), with a rest after each song. In the tavern
 * the bard plays it. What is heard follows from the clock alone, so his hands, his head and the sound keep the same time.
 */
type Tune = { file: string; title: string; /** seconds for an eighth */ eighth: number; bars: number; /** eighths in a bar; the bard needs an even number */ size: number; /** eighths between two of the bard's nods */ nod?: number }

/** The songs of each room. The numbers are those of design/music. */
export const SONGS: Record<string, Tune[]> = {
  tavern: [
    { file: '/music/bard-jig.mp3', title: 'The Last Barrel', eighth: 0.19, bars: 88, size: 6, nod: 3 },
    { file: '/music/bard-ballad.mp3', title: 'Snow on the Old Road', eighth: 0.36, bars: 76, size: 6, nod: 6 },
    { file: '/music/bard-ferry.mp3', title: 'Lanterns on the Ferry', eighth: 0.205, bars: 112, size: 6, nod: 6 },
    { file: '/music/bard-goat.mp3', title: 'The Goat at the Gate', eighth: 0.158, bars: 112, size: 8, nod: 4 },
    { file: '/music/bard-chair.mp3', title: 'The Empty Chair at Supper', eighth: 0.4, bars: 52, size: 8, nod: 4 },
    { file: '/music/bard-cook.mp3', title: 'Nobody Pays the Cook', eighth: 0.158, bars: 103, size: 8, nod: 4 },
    { file: '/music/bard-donkey.mp3', title: 'The Donkey Knows the Way', eighth: 0.262, bars: 69, size: 8, nod: 4 },
    { file: '/music/bard-rope.mp3', title: 'Salt in the Rope', eighth: 0.245, bars: 97, size: 6, nod: 6 },
    { file: '/music/bard-dice.mp3', title: 'The Widow’s Dice', eighth: 0.2, bars: 64, size: 10, nod: 10 },
    { file: '/music/bard-fire.mp3', title: 'Put the Fire to Bed', eighth: 0.35, bars: 49, size: 8, nod: 4 },
    { file: '/music/bard-fingers.mp3', title: 'Ten Fingers and a Thumb', eighth: 0.186, bars: 73, size: 8, nod: 4 },
    { file: '/music/bard-hat.mp3', title: 'The King Who Lost His Hat', eighth: 0.212, bars: 71, size: 8, nod: 4 },
    { file: '/music/bard-around.mp3', title: 'Once Around the Table', eighth: 0.225, bars: 91, size: 6, nod: 6 },
    { file: '/music/bard-magpie.mp3', title: 'The Magpie Has a Spoon', eighth: 0.152, bars: 60, size: 14, nod: 7 },
    { file: '/music/bard-barley.mp3', title: 'Barefoot in the Barley', eighth: 0.205, bars: 73, size: 8, nod: 8 },
  ],
  graveyard: [
    { file: '/music/graveyard-1.mp3', title: 'The Names Worn Smooth', eighth: 0.335, bars: 80, size: 6 },
    { file: '/music/graveyard-2.mp3', title: 'No Hand on the Lantern', eighth: 0.41, bars: 42, size: 8 },
    { file: '/music/graveyard-3.mp3', title: 'The Lamplighter’s Shortcut', eighth: 0.205, bars: 103, size: 6 },
  ],
  lavahall: [
    { file: '/music/lavahall-1.mp3', title: 'Where the Mountain Works', eighth: 0.275, bars: 80, size: 8 },
    { file: '/music/lavahall-2.mp3', title: 'The Slag Cools', eighth: 0.42, bars: 42, size: 8 },
    { file: '/music/lavahall-3.mp3', title: 'Sparks Go Up', eighth: 0.28, bars: 79, size: 6 },
  ],
  hoard: [
    { file: '/music/hoard-1.mp3', title: 'Every Coin Has Its Place', eighth: 0.285, bars: 72, size: 8 },
    { file: '/music/hoard-2.mp3', title: 'Asleep, Mostly', eighth: 0.43, bars: 56, size: 6 },
    { file: '/music/hoard-3.mp3', title: 'Someone Has Moved the Crown', eighth: 0.225, bars: 75, size: 8 },
  ],
  manor: [
    { file: '/music/manor-1.mp3', title: 'The Clock Upstairs', eighth: 0.29, bars: 72, size: 8 },
    { file: '/music/manor-2.mp3', title: 'Dust Sheets', eighth: 0.42, bars: 56, size: 6 },
    { file: '/music/manor-3.mp3', title: 'The Portrait Turns Its Head', eighth: 0.25, bars: 87, size: 6 },
    { file: '/music/manor-4.mp3', title: 'The Butler’s Tango', eighth: 0.24, bars: 78, size: 8 },
    { file: '/music/manor-5.mp3', title: 'Rain on the Conservatory', eighth: 0.305, bars: 66, size: 6 },
    { file: '/music/manor-6.mp3', title: 'Hide and Seek with the Late Aunt', eighth: 0.2, bars: 102, size: 6 },
    { file: '/music/manor-7.mp3', title: 'Four Ancestors at Cards', eighth: 0.25, bars: 82, size: 8 },
    { file: '/music/manor-8.mp3', title: 'The Key Under the Third Step', eighth: 0.33, bars: 66, size: 7 },
  ],
  foundry: [
    { file: '/music/foundry-1.mp3', title: 'Five Teeth on the Wheel', eighth: 0.265, bars: 62, size: 10 },
    { file: '/music/foundry-2.mp3', title: 'Cooling Metal', eighth: 0.4, bars: 58, size: 6 },
    { file: '/music/foundry-3.mp3', title: 'The Bellows Breathe', eighth: 0.315, bars: 66, size: 8 },
    { file: '/music/foundry-4.mp3', title: 'The Machine Learns to Dance', eighth: 0.205, bars: 80, size: 8 },
    { file: '/music/foundry-5.mp3', title: 'Rivets', eighth: 0.203, bars: 86, size: 7 },
    { file: '/music/foundry-6.mp3', title: 'The Foreman’s Pocket Watch', eighth: 0.24, bars: 86, size: 8 },
    { file: '/music/foundry-7.mp3', title: 'Furnace Hymn', eighth: 0.36, bars: 74, size: 6 },
    { file: '/music/foundry-8.mp3', title: 'Sparrows in the Rafters', eighth: 0.2, bars: 102, size: 6 },
    { file: '/music/foundry-9.mp3', title: 'Slow Gears, Deep Oil', eighth: 0.31, bars: 62, size: 10 },
  ],
  grove: [
    { file: '/music/grove-1.mp3', title: 'Where the Deer Look Up', eighth: 0.265, bars: 100, size: 6 },
    { file: '/music/grove-2.mp3', title: 'Moss', eighth: 0.41, bars: 42, size: 8 },
    { file: '/music/grove-3.mp3', title: 'Rain Comes Through in Four Places', eighth: 0.235, bars: 71, size: 8 },
    { file: '/music/grove-4.mp3', title: 'Mushrooms Keep Their Own Hours', eighth: 0.215, bars: 81, size: 9 },
    { file: '/music/grove-5.mp3', title: 'The Heron Has Not Moved', eighth: 0.4, bars: 54, size: 8 },
    { file: '/music/grove-6.mp3', title: 'Badger’s Moving Day', eighth: 0.195, bars: 82, size: 8 },
    { file: '/music/grove-7.mp3', title: 'Fireflies, Counting', eighth: 0.22, bars: 78, size: 10 },
    { file: '/music/grove-8.mp3', title: 'The Oak Remembers a Wedding', eighth: 0.29, bars: 78, size: 6 },
    { file: '/music/grove-9.mp3', title: 'Hedgehog in the Tambourine', eighth: 0.182, bars: 110, size: 6 },
  ],
  icehall: [
    { file: '/music/icehall-1.mp3', title: 'Blue Glass', eighth: 0.36, bars: 68, size: 6 },
    { file: '/music/icehall-2.mp3', title: 'Breath on the Window', eighth: 0.42, bars: 42, size: 8 },
    { file: '/music/icehall-3.mp3', title: 'The Skaters Nobody Saw', eighth: 0.225, bars: 87, size: 6 },
    { file: '/music/icehall-4.mp3', title: 'The Glass Hare', eighth: 0.2, bars: 102, size: 6 },
    { file: '/music/icehall-5.mp3', title: 'Seven Lamps Under the Ice', eighth: 0.27, bars: 78, size: 7 },
    { file: '/music/icehall-6.mp3', title: 'The Queen Counts Her Icicles', eighth: 0.235, bars: 98, size: 6 },
  ],
  skytemple: [
    { file: '/music/skytemple-1.mp3', title: 'Stairs of Air', eighth: 0.32, bars: 66, size: 8 },
    { file: '/music/skytemple-2.mp3', title: 'What the Cloud Keeps', eighth: 0.44, bars: 54, size: 6 },
    { file: '/music/skytemple-3.mp3', title: 'Bells for the Lower World', eighth: 0.33, bars: 62, size: 8 },
  ],
  library: [
    { file: '/music/library-1.mp3', title: 'Marginalia', eighth: 0.355, bars: 56, size: 8 },
    { file: '/music/library-2.mp3', title: 'The Reader Falls Asleep', eighth: 0.405, bars: 52, size: 6 },
    { file: '/music/library-3.mp3', title: 'An Index of Lost Things', eighth: 0.225, bars: 62, size: 10 },
    { file: '/music/library-4.mp3', title: 'The Cat on the Atlas', eighth: 0.25, bars: 66, size: 8 },
    { file: '/music/library-5.mp3', title: 'Letters Never Sent', eighth: 0.41, bars: 58, size: 6 },
    { file: '/music/library-6.mp3', title: 'The Shelf That Rearranges Itself', eighth: 0.214, bars: 82, size: 7 },
    { file: '/music/library-7.mp3', title: 'Dust in the Four O’Clock Light', eighth: 0.34, bars: 58, size: 9 },
    { file: '/music/library-8.mp3', title: 'A Footnote Runs Away', eighth: 0.158, bars: 126, size: 6 },
    { file: '/music/library-9.mp3', title: 'The Night Librarian', eighth: 0.29, bars: 70, size: 8 },
  ],
  sunken: [
    { file: '/music/sunken-1.mp3', title: 'The Bell Below the Tide', eighth: 0.375, bars: 57, size: 8 },
    { file: '/music/sunken-2.mp3', title: 'Light Through Forty Feet', eighth: 0.44, bars: 54, size: 6 },
    { file: '/music/sunken-3.mp3', title: 'The Drowned Kings Walk', eighth: 0.36, bars: 54, size: 8 },
    { file: '/music/sunken-4.mp3', title: 'The Market Under the Water', eighth: 0.232, bars: 86, size: 8 },
  ],
  desert: [
    { file: '/music/desert-1.mp3', title: 'The Well at Noon', eighth: 0.25, bars: 94, size: 7 },
    { file: '/music/desert-2.mp3', title: 'Footprints, Then None', eighth: 0.4, bars: 46, size: 8 },
    { file: '/music/desert-3.mp3', title: 'A Caravan at the Edge of Hearing', eighth: 0.24, bars: 70, size: 8 },
  ],
  blackspire: [
    { file: '/music/blackspire-1.mp3', title: 'A Window Facing the Lava', eighth: 0.35, bars: 62, size: 8 },
    { file: '/music/blackspire-2.mp3', title: 'The Guard Who Hums', eighth: 0.43, bars: 54, size: 6 },
    { file: '/music/blackspire-3.mp3', title: 'The Forty Steps', eighth: 0.345, bars: 67, size: 6 },
  ],
  winterhold: [
    { file: '/music/winterhold-1.mp3', title: 'The Long Table', eighth: 0.365, bars: 56, size: 8 },
    { file: '/music/winterhold-2.mp3', title: 'Snow Against the Door', eighth: 0.425, bars: 56, size: 6 },
    { file: '/music/winterhold-3.mp3', title: 'Sledges Before Dawn', eighth: 0.215, bars: 79, size: 8 },
  ],
  sanctum: [
    { file: '/music/sanctum-1.mp3', title: 'The Orrery', eighth: 0.33, bars: 74, size: 6 },
    { file: '/music/sanctum-2.mp3', title: 'Ink Drying', eighth: 0.345, bars: 42, size: 10 },
    { file: '/music/sanctum-3.mp3', title: 'Seven Drawers, One Key', eighth: 0.225, bars: 43, size: 14 },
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

/** The name of the song a room plays, or in the rest after it of the one that just ended. */
export function songTitle(seconds: number, room: string, seed = SEED): string {
  const now = songAt(seconds, room, seed)
  if (now) return `Now playing: ${now.tune.title}`
  const before = songAt(seconds - REST, room, seed)
  return before ? `Just played: ${before.tune.title}` : ''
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
