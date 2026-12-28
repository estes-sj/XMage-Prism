import { seeded } from '../../components/game/intro/kit'

/*
 * The music of the rooms, recorded with a small band (design/music makes it), with a rest after each song. In the tavern
 * the bard plays it. What is heard follows from the clock alone, so his hands, his head and the sound keep the same time.
 */
type Tune = { file: string; title: string; /** seconds for an eighth */ eighth: number; bars: number; /** eighths in a bar; the bard needs an even number */ size: number; /** eighths between two of the bard's nods */ nod?: number }

/** Where a song is played from; `base` is the server's MUSIC_URL, as 800 MB of recordings are too much for the repository. */
export const songUrl = (t: Tune, base: string) => t.file.replace('/music', base)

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
    { file: '/music/bard-bet.mp3', title: 'I Can Carry That Barrel', eighth: 0.152, bars: 102, size: 8, nod: 4 },
    { file: '/music/bard-boots.mp3', title: 'Dance of the Left Boots', eighth: 0.148, bars: 78, size: 12, nod: 6 },
    { file: '/music/bard-cat.mp3', title: 'Who Let the Cat Judge?', eighth: 0.194, bars: 102, size: 6, nod: 3 },
    { file: '/music/bard-chimney.mp3', title: 'Smoke from Three Chimneys', eighth: 0.33, bars: 62, size: 6, nod: 3 },
    { file: '/music/bard-debt.mp3', title: 'Pay Me in Apples', eighth: 0.2, bars: 94, size: 8, nod: 4 },
    { file: '/music/bard-herring.mp3', title: 'Herring for the Bishop', eighth: 0.165, bars: 94, size: 8, nod: 4 },
    { file: '/music/bard-last.mp3', title: 'One More Before the Rain', eighth: 0.215, bars: 94, size: 8, nod: 4 },
    { file: '/music/bard-mill.mp3', title: 'The Miller’s Other Daughter', eighth: 0.225, bars: 94, size: 6, nod: 3 },
    { file: '/music/bard-moon.mp3', title: 'The Moon Owes Me a Shilling', eighth: 0.24, bars: 70, size: 10, nod: 5 },
    { file: '/music/bard-chorus.mp3', title: 'The Whole Room Knows the Chorus', eighth: 0.185, bars: 86, size: 8, nod: 4 },
    { file: '/music/bard-road.mp3', title: 'Half a Mile from Anywhere', eighth: 0.29, bars: 62, size: 8, nod: 4 },
  ],
  graveyard: [
    { file: '/music/graveyard-27.mp3', title: 'The Bell-Ringer Is Late, So They Dance', eighth: 0.1934, bars: 94, size: 6 },
    { file: '/music/graveyard-26.mp3', title: 'The Stones Hum after Midnight', eighth: 0.318, bars: 74, size: 6 },
    { file: '/music/graveyard-29.mp3', title: 'The Gravedigger Sings to the New Ones', eighth: 0.2846, bars: 78, size: 6 },
    { file: '/music/graveyard-4.mp3', title: 'The Worms Hold a Parliament', eighth: 0.24, bars: 138, size: 5 },
    { file: '/music/graveyard-5.mp3', title: 'Lullaby for the Gravedigger', eighth: 0.42, bars: 58, size: 6 },
    { file: '/music/graveyard-6.mp3', title: 'Polka of the Recently Deceased', eighth: 0.178, bars: 102, size: 8 },
    { file: '/music/graveyard-9.mp3', title: 'Two Crows, One Joke', eighth: 0.21, bars: 86, size: 7 },
    { file: '/music/graveyard-8.mp3', title: 'All the Clocks That Stopped', eighth: 0.27, bars: 74, size: 9 },
    { file: '/music/graveyard-10.mp3', title: 'Variations on a Creaking Gate', eighth: 0.24, bars: 102, size: 6 },
    { file: '/music/graveyard-11.mp3', title: 'The Widow Dances with Her Hat', eighth: 0.23, bars: 94, size: 8 },
    { file: '/music/graveyard-12.mp3', title: 'Snow Has No Address', eighth: 0.4, bars: 58, size: 6 },
    { file: '/music/graveyard-13.mp3', title: 'Bones, Neatly Folded', eighth: 0.165, bars: 106, size: 8 },
    { file: '/music/graveyard-14.mp3', title: 'He Was a Ferryman, Mostly', eighth: 0.29, bars: 78, size: 9 },
    { file: '/music/graveyard-15.mp3', title: 'Moonrise over the Ink Merchants', eighth: 0.34, bars: 66, size: 8 },
    { file: '/music/graveyard-16.mp3', title: 'The Gravestone Misspelled Him', eighth: 0.21, bars: 86, size: 8 },
    { file: '/music/graveyard-18.mp3', title: 'Seventeen Black Umbrellas', eighth: 0.236, bars: 86, size: 6 },
    { file: '/music/graveyard-19.mp3', title: 'The Undertaker’s Holiday Photographs', eighth: 0.2, bars: 86, size: 8 },
    { file: '/music/graveyard-7.mp3', title: 'Ivy', eighth: 0.34, bars: 66, size: 8 },
    { file: '/music/graveyard-17.mp3', title: 'Candle, Bread, a Little Salt', eighth: 0.38, bars: 62, size: 8 },
    { file: '/music/graveyard-20.mp3', title: 'Unfinished, by the Late Composer', eighth: 0.36, bars: 62, size: 6 },
    { file: '/music/graveyard-21.mp3', title: 'The Sexton Whistles So They Know It Is Him', eighth: 0.215, bars: 86, size: 8 },
    { file: '/music/graveyard-22.mp3', title: 'Mausoleum with a View', eighth: 0.34, bars: 78, size: 6 },
    { file: '/music/graveyard-23.mp3', title: 'Rummage Sale at the Crypt', eighth: 0.172, bars: 102, size: 7 },
    { file: '/music/graveyard-24.mp3', title: 'Fog Lamp for Lost Relations', eighth: 0.28, bars: 70, size: 9 },
    { file: '/music/graveyard-28.mp3', title: 'Midnight, by the Bones', eighth: 0.1746, bars: 138, size: 6 },
  ],
  lavahall: [
    { file: '/music/lavahall-27.mp3', title: 'Nine Hundred Steps, All of Them Down', eighth: 0.2482, bars: 74, size: 8 },
    { file: '/music/lavahall-26.mp3', title: 'What the Mountain Counts In', eighth: 0.2719, bars: 82, size: 6 },
    { file: '/music/lavahall-28.mp3', title: 'The Mountain Clears Its Throat', eighth: 0.1653, bars: 74, size: 12 },
    { file: '/music/lavahall-4.mp3', title: 'The Salamander’s Wedding', eighth: 0.168, bars: 98, size: 8 },
    { file: '/music/lavahall-5.mp3', title: 'Basalt', eighth: 0.44, bars: 58, size: 6 },
    { file: '/music/lavahall-6.mp3', title: 'Hammers of the Under-Smiths', eighth: 0.2, bars: 102, size: 8 },
    { file: '/music/lavahall-7.mp3', title: 'Embers Tell Stories', eighth: 0.29, bars: 74, size: 9 },
    { file: '/music/lavahall-8.mp3', title: 'The Bridge of One Stone', eighth: 0.22, bars: 154, size: 5 },
    { file: '/music/lavahall-9.mp3', title: 'Steam Whistles for the Cook', eighth: 0.187, bars: 110, size: 6 },
    { file: '/music/lavahall-10.mp3', title: 'The Bellows-Boy Whistles', eighth: 0.17, bars: 106, size: 8 },
    { file: '/music/lavahall-11.mp3', title: 'Obsidian Remembers the Sea', eighth: 0.37, bars: 66, size: 8 },
    { file: '/music/lavahall-12.mp3', title: 'Seven Ways to Say Hot', eighth: 0.19, bars: 94, size: 7 },
    { file: '/music/lavahall-13.mp3', title: 'Mother of Furnaces', eighth: 0.3, bars: 66, size: 8 },
    { file: '/music/lavahall-14.mp3', title: 'A Dwarf Attempts a Waltz', eighth: 0.24, bars: 102, size: 6 },
    { file: '/music/lavahall-15.mp3', title: 'Quench', eighth: 0.21, bars: 70, size: 12 },
    { file: '/music/lavahall-17.mp3', title: 'Pepper Harvest', eighth: 0.165, bars: 94, size: 8 },
    { file: '/music/lavahall-29.mp3', title: 'Conga Line of the Fire Newts', eighth: 0.1586, bars: 82, size: 8 },
    { file: '/music/lavahall-19.mp3', title: 'Chili for Forty Smiths', eighth: 0.17, bars: 94, size: 8 },
    { file: '/music/lavahall-16.mp3', title: 'The Slow Red River', eighth: 0.36, bars: 62, size: 8 },
    { file: '/music/lavahall-20.mp3', title: 'The Glass Is Still Soft', eighth: 0.28, bars: 78, size: 7 },
    { file: '/music/lavahall-21.mp3', title: 'The Forge Goblin’s Birthday', eighth: 0.165, bars: 102, size: 8 },
    { file: '/music/lavahall-22.mp3', title: 'Ash Falls Like the First Snow', eighth: 0.36, bars: 70, size: 7 },
    { file: '/music/lavahall-23.mp3', title: 'Eleven Smiths, Ten Hammers', eighth: 0.168, bars: 78, size: 11 },
    { file: '/music/lavahall-24.mp3', title: 'Warm Stones under the Blanket', eighth: 0.31, bars: 78, size: 6 },
    { file: '/music/lavahall-25.mp3', title: 'The Volcano Clears Its Throat', eighth: 0.27, bars: 78, size: 8 },
  ],
  hoard: [
    { file: '/music/hoard-1.mp3', title: 'Every Coin Has Its Place', eighth: 0.285, bars: 72, size: 8 },
    { file: '/music/hoard-28.mp3', title: 'Do Not Count the Breaths', eighth: 0.2236, bars: 74, size: 8 },
    { file: '/music/hoard-26.mp3', title: 'The Gold Breathes In', eighth: 0.3054, bars: 54, size: 8 },
    { file: '/music/hoard-4.mp3', title: 'Inventory', eighth: 0.205, bars: 94, size: 8 },
    { file: '/music/hoard-5.mp3', title: 'Warm Gold', eighth: 0.4, bars: 58, size: 8 },
    { file: '/music/hoard-6.mp3', title: 'The Thief Is Very Small', eighth: 0.19, bars: 110, size: 6 },
    { file: '/music/hoard-7.mp3', title: 'Tribute from Seven Villages', eighth: 0.26, bars: 94, size: 7 },
    { file: '/music/hoard-8.mp3', title: 'A Knight, Lightly Toasted', eighth: 0.225, bars: 94, size: 8 },
    { file: '/music/hoard-9.mp3', title: 'Pearls Do Not Keep Still', eighth: 0.25, bars: 62, size: 12 },
    { file: '/music/hoard-10.mp3', title: 'Rondo for a Rolling Crown', eighth: 0.205, bars: 98, size: 6 },
    { file: '/music/hoard-11.mp3', title: 'The Treasure Was Someone’s Kitchen', eighth: 0.26, bars: 86, size: 8 },
    { file: '/music/hoard-12.mp3', title: 'Dreaming of Larger Caves', eighth: 0.33, bars: 66, size: 9 },
    { file: '/music/hoard-13.mp3', title: 'Counterfeit', eighth: 0.215, bars: 98, size: 8 },
    { file: '/music/hoard-14.mp3', title: 'The Smallest Coin', eighth: 0.31, bars: 66, size: 8 },
    { file: '/music/hoard-16.mp3', title: 'Seven Crowns, One Head', eighth: 0.2, bars: 102, size: 6 },
    { file: '/music/hoard-17.mp3', title: 'The Dragon Learned the Lute', eighth: 0.215, bars: 86, size: 7 },
    { file: '/music/hoard-18.mp3', title: 'A Small Fire, for Reading', eighth: 0.36, bars: 62, size: 8 },
    { file: '/music/hoard-19.mp3', title: 'The Accountant Is Not Afraid of Her', eighth: 0.195, bars: 86, size: 8 },
    { file: '/music/hoard-20.mp3', title: 'A Song from Before the Mountains', eighth: 0.39, bars: 62, size: 8 },
    { file: '/music/hoard-21.mp3', title: 'The Mimic Is Trying Its Best', eighth: 0.195, bars: 94, size: 8 },
    { file: '/music/hoard-27.mp3', title: 'One Coin, Just One, Who Would Notice', eighth: 0.2219, bars: 94, size: 8 },
    { file: '/music/hoard-23.mp3', title: 'Spoons of Eleven Kingdoms', eighth: 0.158, bars: 102, size: 9 },
    { file: '/music/hoard-29.mp3', title: 'Burglars, on Tiptoe, with a Tuba', eighth: 0.1937, bars: 78, size: 8 },
    { file: '/music/hoard-25.mp3', title: 'Asleep on Everything She Owns', eighth: 0.43, bars: 62, size: 8 },
    { file: '/music/hoard-15.mp3', title: 'Do Not Wake', eighth: 0.27, bars: 70, size: 8 },
  ],
  manor: [
    { file: '/music/manor-1.mp3', title: 'The Clock Upstairs', eighth: 0.29, bars: 72, size: 8 },
    { file: '/music/manor-26.mp3', title: 'The Whole Family Comes Down to Dinner', eighth: 0.217, bars: 106, size: 6 },
    { file: '/music/manor-27.mp3', title: 'A Tango for the Widower and the Draught', eighth: 0.2551, bars: 94, size: 8 },
    { file: '/music/manor-4.mp3', title: 'The Butler’s Tango', eighth: 0.24, bars: 78, size: 8 },
    { file: '/music/manor-28.mp3', title: 'Lullaby in an Empty Nursery', eighth: 0.2643, bars: 90, size: 6 },
    { file: '/music/manor-6.mp3', title: 'Hide and Seek with the Late Aunt', eighth: 0.2, bars: 102, size: 6 },
    { file: '/music/manor-7.mp3', title: 'Four Ancestors at Cards', eighth: 0.25, bars: 82, size: 8 },
    { file: '/music/manor-8.mp3', title: 'The Key Under the Third Step', eighth: 0.33, bars: 66, size: 7 },
    { file: '/music/manor-9.mp3', title: 'Breakfast Is Served to Nobody', eighth: 0.2, bars: 78, size: 8 },
    { file: '/music/manor-10.mp3', title: 'The Suit of Armor Sneezes', eighth: 0.2, bars: 94, size: 8 },
    { file: '/music/manor-11.mp3', title: 'Letters in the Piano', eighth: 0.34, bars: 70, size: 6 },
    { file: '/music/manor-12.mp3', title: 'Moth-Eaten Mazurka', eighth: 0.225, bars: 94, size: 6 },
    { file: '/music/manor-13.mp3', title: 'The Dumbwaiter Goes to Floors That Are Not There', eighth: 0.24, bars: 78, size: 10 },
    { file: '/music/manor-15.mp3', title: 'A Chandelier Holds Its Breath', eighth: 0.35, bars: 62, size: 6 },
    { file: '/music/manor-16.mp3', title: 'Croquet with the Vicar’s Ghost', eighth: 0.178, bars: 86, size: 8 },
    { file: '/music/manor-17.mp3', title: 'The Portrait’s Eyes Need Glasses', eighth: 0.26, bars: 78, size: 7 },
    { file: '/music/manor-18.mp3', title: 'The Wallpaper Is Blooming Again', eighth: 0.217, bars: 94, size: 6 },
    { file: '/music/manor-19.mp3', title: 'Something Is Playing Billiards', eighth: 0.24, bars: 94, size: 8 },
    { file: '/music/manor-14.mp3', title: 'Good Night, Portraits', eighth: 0.36, bars: 58, size: 8 },
    { file: '/music/manor-29.mp3', title: 'Tango with the Portrait on the Stairs', eighth: 0.1999, bars: 82, size: 8 },
    { file: '/music/manor-21.mp3', title: 'The Governess Teaches the Ghosts to Count', eighth: 0.22, bars: 86, size: 8 },
    { file: '/music/manor-22.mp3', title: 'A Draft from the Sealed Room', eighth: 0.34, bars: 62, size: 9 },
    { file: '/music/manor-23.mp3', title: 'The Maid Dances with the Broom, the Broom Leads', eighth: 0.2, bars: 102, size: 6 },
    { file: '/music/manor-24.mp3', title: 'Fog Takes the Guest Room', eighth: 0.39, bars: 70, size: 6 },
    { file: '/music/manor-25.mp3', title: 'The Clockmaker Has Been Dead for Years; It Runs', eighth: 0.19, bars: 78, size: 10 },
  ],
  foundry: [
    { file: '/music/foundry-27.mp3', title: 'Haul, Said the Chain', eighth: 0.1497, bars: 70, size: 12 },
    { file: '/music/foundry-26.mp3', title: 'Night Shift at the Great Hammer', eighth: 0.181, bars: 66, size: 10 },
    { file: '/music/foundry-3.mp3', title: 'The Bellows Breathe', eighth: 0.315, bars: 66, size: 8 },
    { file: '/music/foundry-4.mp3', title: 'The Machine Learns to Dance', eighth: 0.205, bars: 80, size: 8 },
    { file: '/music/foundry-5.mp3', title: 'Rivets', eighth: 0.203, bars: 86, size: 7 },
    { file: '/music/foundry-6.mp3', title: 'The Foreman’s Pocket Watch', eighth: 0.24, bars: 86, size: 8 },
    { file: '/music/foundry-7.mp3', title: 'Furnace Hymn', eighth: 0.36, bars: 74, size: 6 },
    { file: '/music/foundry-8.mp3', title: 'Sparrows in the Rafters', eighth: 0.2, bars: 102, size: 6 },
    { file: '/music/foundry-9.mp3', title: 'Slow Gears, Deep Oil', eighth: 0.31, bars: 62, size: 10 },
    { file: '/music/foundry-10.mp3', title: 'The Apprentice Oils Everything', eighth: 0.18, bars: 102, size: 8 },
    { file: '/music/foundry-11.mp3', title: 'Night Shift Hymnal', eighth: 0.36, bars: 70, size: 8 },
    { file: '/music/foundry-12.mp3', title: 'Escapement', eighth: 0.17, bars: 94, size: 11 },
    { file: '/music/foundry-13.mp3', title: 'Lunch on the Cooling Slab', eighth: 0.25, bars: 102, size: 6 },
    { file: '/music/foundry-14.mp3', title: 'What the Steam Was For', eighth: 0.33, bars: 70, size: 9 },
    { file: '/music/foundry-15.mp3', title: 'Whistle at Six, Whistle at Six', eighth: 0.18, bars: 86, size: 8 },
    { file: '/music/foundry-16.mp3', title: 'A Bridge, Seen as a Drawing', eighth: 0.3, bars: 78, size: 8 },
    { file: '/music/foundry-17.mp3', title: 'Cogs in Three, Belt in Two', eighth: 0.17, bars: 86, size: 12 },
    { file: '/music/foundry-18.mp3', title: 'The Clerk Counts the Bolts Again', eighth: 0.203, bars: 86, size: 7 },
    { file: '/music/foundry-19.mp3', title: 'Copper Remembers the Mountain', eighth: 0.37, bars: 62, size: 6 },
    { file: '/music/foundry-20.mp3', title: 'Overtime Boogie', eighth: 0.17, bars: 94, size: 8 },
    { file: '/music/foundry-28.mp3', title: 'The Night Shift Does Not Clock Out', eighth: 0.181, bars: 86, size: 7 },
    { file: '/music/foundry-22.mp3', title: 'A Kettle among Cauldrons', eighth: 0.175, bars: 94, size: 8 },
    { file: '/music/foundry-23.mp3', title: 'Union Meeting of the Hammers', eighth: 0.18, bars: 78, size: 10 },
    { file: '/music/foundry-29.mp3', title: 'Song for the Long Pour', eighth: 0.2398, bars: 78, size: 8 },
    { file: '/music/foundry-25.mp3', title: 'Quality Control Has a Little Mallet', eighth: 0.195, bars: 94, size: 9 },
  ],
  grove: [
    { file: '/music/grove-28.mp3', title: 'Nine Steps and Then You Are Theirs', eighth: 0.1737, bars: 90, size: 9 },
    { file: '/music/grove-26.mp3', title: 'What the Herb-Wife Asked For', eighth: 0.2323, bars: 86, size: 8 },
    { file: '/music/grove-29.mp3', title: 'What the Old Oak Said, Written Down in Moss', eighth: 0.3152, bars: 78, size: 8 },
    { file: '/music/grove-4.mp3', title: 'Mushrooms Keep Their Own Hours', eighth: 0.215, bars: 81, size: 9 },
    { file: '/music/grove-5.mp3', title: 'The Heron Has Not Moved', eighth: 0.4, bars: 54, size: 8 },
    { file: '/music/grove-6.mp3', title: 'Badger’s Moving Day', eighth: 0.195, bars: 82, size: 8 },
    { file: '/music/grove-7.mp3', title: 'Fireflies, Counting', eighth: 0.22, bars: 78, size: 10 },
    { file: '/music/grove-8.mp3', title: 'The Oak Remembers a Wedding', eighth: 0.29, bars: 78, size: 6 },
    { file: '/music/grove-9.mp3', title: 'Hedgehog in the Tambourine', eighth: 0.182, bars: 110, size: 6 },
    { file: '/music/grove-10.mp3', title: 'The Fox Pays in Compliments', eighth: 0.18, bars: 102, size: 8 },
    { file: '/music/grove-27.mp3', title: 'Round the Oak, and Do Not Stop on the North Side', eighth: 0.1588, bars: 82, size: 12 },
    { file: '/music/grove-12.mp3', title: 'Beetles Rolling the Moon', eighth: 0.2, bars: 102, size: 7 },
    { file: '/music/grove-13.mp3', title: 'A Door in the Roots', eighth: 0.23, bars: 102, size: 6 },
    { file: '/music/grove-14.mp3', title: 'Four Seasons of One Leaf', eighth: 0.31, bars: 70, size: 8 },
    { file: '/music/grove-15.mp3', title: 'Mushrooms, in Order of Politeness', eighth: 0.205, bars: 86, size: 8 },
    { file: '/music/grove-16.mp3', title: 'The River Forgets Its Lines', eighth: 0.19, bars: 70, size: 12 },
    { file: '/music/grove-17.mp3', title: 'Woodpecker, Telegraph Office', eighth: 0.148, bars: 102, size: 8 },
    { file: '/music/grove-18.mp3', title: 'Two Owls Compare Notebooks', eighth: 0.26, bars: 70, size: 8 },
    { file: '/music/grove-19.mp3', title: 'Acorn Court Is in Session', eighth: 0.18, bars: 94, size: 8 },
    { file: '/music/grove-20.mp3', title: 'Dew, and the First Snail', eighth: 0.36, bars: 62, size: 8 },
    { file: '/music/grove-21.mp3', title: 'The Bees Hold an Audition', eighth: 0.17, bars: 102, size: 8 },
    { file: '/music/grove-22.mp3', title: 'An Antler, Left as Payment', eighth: 0.33, bars: 70, size: 7 },
    { file: '/music/grove-23.mp3', title: 'Squirrel Bureaucracy', eighth: 0.163, bars: 94, size: 9 },
    { file: '/music/grove-24.mp3', title: 'Rain Finds Every Leaf', eighth: 0.235, bars: 74, size: 8 },
    { file: '/music/grove-25.mp3', title: 'The Tree That Was Once a Fiddle', eighth: 0.2, bars: 102, size: 6 },
  ],
  icehall: [
    { file: '/music/icehall-26.mp3', title: 'Northern Lights over Two Sleeping Kings', eighth: 0.3366, bars: 82, size: 6 },
    { file: '/music/icehall-27.mp3', title: 'The Hunt Crosses the Ice before Dawn', eighth: 0.1862, bars: 118, size: 6 },
    { file: '/music/icehall-28.mp3', title: 'A Waltz on Black Ice', eighth: 0.2129, bars: 126, size: 6 },
    { file: '/music/icehall-4.mp3', title: 'The Glass Hare', eighth: 0.2, bars: 102, size: 6 },
    { file: '/music/icehall-5.mp3', title: 'Seven Lamps Under the Ice', eighth: 0.27, bars: 78, size: 7 },
    { file: '/music/icehall-6.mp3', title: 'The Queen Counts Her Icicles', eighth: 0.235, bars: 98, size: 6 },
    { file: '/music/icehall-7.mp3', title: 'The Snow Clerk Counts the Flakes', eighth: 0.18, bars: 90, size: 8 },
    { file: '/music/icehall-8.mp3', title: 'Icebreaker', eighth: 0.3, bars: 70, size: 8 },
    { file: '/music/icehall-9.mp3', title: 'A Waltz for Two Thermometers', eighth: 0.24, bars: 86, size: 6 },
    { file: '/music/icehall-11.mp3', title: 'Bells for a Horse That Was Never Caught', eighth: 0.188, bars: 106, size: 6 },
    { file: '/music/icehall-12.mp3', title: 'The Ferryman of the Frozen Lake', eighth: 0.34, bars: 62, size: 6 },
    { file: '/music/icehall-13.mp3', title: 'Skaters in a Snow Globe', eighth: 0.19, bars: 110, size: 6 },
    { file: '/music/icehall-14.mp3', title: 'Etiquette for Snowmen', eighth: 0.235, bars: 78, size: 8 },
    { file: '/music/icehall-15.mp3', title: 'An Aurora, Folded Neatly', eighth: 0.29, bars: 54, size: 10 },
    { file: '/music/icehall-10.mp3', title: 'The Frost Giant Tries to Whisper', eighth: 0.34, bars: 70, size: 7 },
    { file: '/music/icehall-16.mp3', title: 'Seventeen Kinds of White', eighth: 0.42, bars: 62, size: 6 },
    { file: '/music/icehall-17.mp3', title: 'The Frozen Orchestra Thaws from the Left', eighth: 0.21, bars: 86, size: 8 },
    { file: '/music/icehall-18.mp3', title: 'Sleigh Taxi', eighth: 0.178, bars: 86, size: 8 },
    { file: '/music/icehall-19.mp3', title: 'Frost Fern on the Inside of the Glass', eighth: 0.26, bars: 70, size: 9 },
    { file: '/music/icehall-20.mp3', title: 'The Locksmith of the Winter Palace', eighth: 0.185, bars: 94, size: 8 },
    { file: '/music/icehall-21.mp3', title: 'Porridge at the End of the World', eighth: 0.21, bars: 94, size: 8 },
    { file: '/music/icehall-22.mp3', title: 'A Mammoth, Asleep since Tuesday', eighth: 0.36, bars: 54, size: 10 },
    { file: '/music/icehall-23.mp3', title: 'Snowball Diplomacy', eighth: 0.15, bars: 110, size: 8 },
    { file: '/music/icehall-29.mp3', title: 'The Palace Footmen Race on Trays', eighth: 0.1462, bars: 90, size: 8 },
    { file: '/music/icehall-25.mp3', title: 'Spring Is a Rumor Spread by Ducks', eighth: 0.2, bars: 86, size: 10 },
  ],
  skytemple: [
    { file: '/music/skytemple-26.mp3', title: 'The Choir the Wind Keeps', eighth: 0.261, bars: 82, size: 6 },
    { file: '/music/skytemple-27.mp3', title: 'Racing the Cranes to the Last Pillar', eighth: 0.1886, bars: 78, size: 8 },
    { file: '/music/skytemple-3.mp3', title: 'Bells for the Lower World', eighth: 0.33, bars: 62, size: 8 },
    { file: '/music/skytemple-4.mp3', title: 'Kites for the Dead', eighth: 0.215, bars: 86, size: 9 },
    { file: '/music/skytemple-6.mp3', title: 'Swifts', eighth: 0.15, bars: 102, size: 8 },
    { file: '/music/skytemple-7.mp3', title: 'The Oldest Monk Laughs', eighth: 0.24, bars: 86, size: 8 },
    { file: '/music/skytemple-8.mp3', title: 'First Light Pays the Debts', eighth: 0.33, bars: 82, size: 6 },
    { file: '/music/skytemple-9.mp3', title: 'Tea at Nine Thousand Steps', eighth: 0.27, bars: 66, size: 10 },
    { file: '/music/skytemple-5.mp3', title: 'The Bridge Is Made of Questions', eighth: 0.38, bars: 66, size: 8 },
    { file: '/music/skytemple-10.mp3', title: 'Prayer Flags, Slightly Out of Tune', eighth: 0.24, bars: 78, size: 9 },
    { file: '/music/skytemple-11.mp3', title: 'The Novice Rings the Wrong Bell', eighth: 0.2, bars: 90, size: 8 },
    { file: '/music/skytemple-12.mp3', title: 'A Map of the Winds', eighth: 0.35, bars: 62, size: 10 },
    { file: '/music/skytemple-14.mp3', title: 'What the Old Kite Knows', eighth: 0.33, bars: 62, size: 8 },
    { file: '/music/skytemple-15.mp3', title: 'The Stair That Goes On After the Top', eighth: 0.2, bars: 86, size: 8 },
    { file: '/music/skytemple-13.mp3', title: 'Forty Drums, One Heart', eighth: 0.185, bars: 90, size: 8 },
    { file: '/music/skytemple-16.mp3', title: 'Cloud Shepherds', eighth: 0.4, bars: 62, size: 6 },
    { file: '/music/skytemple-17.mp3', title: 'Sweeping the Sky Court', eighth: 0.17, bars: 86, size: 10 },
    { file: '/music/skytemple-18.mp3', title: 'Bell Without a Rope', eighth: 0.33, bars: 62, size: 7 },
    { file: '/music/skytemple-19.mp3', title: 'The Wind Borrows a Flute', eighth: 0.22, bars: 78, size: 10 },
    { file: '/music/skytemple-20.mp3', title: 'Goats of the Upper Air', eighth: 0.172, bars: 94, size: 8 },
    { file: '/music/skytemple-21.mp3', title: 'The Cloud Has a Landing Fee', eighth: 0.205, bars: 86, size: 9 },
    { file: '/music/skytemple-22.mp3', title: 'Echo, Please Hold', eighth: 0.3, bars: 70, size: 8 },
    { file: '/music/skytemple-23.mp3', title: 'The Rope Bridge Sings in Seven', eighth: 0.18, bars: 102, size: 7 },
    { file: '/music/skytemple-29.mp3', title: 'The Tea Is Poured for the Wind First', eighth: 0.2942, bars: 78, size: 8 },
    { file: '/music/skytemple-28.mp3', title: 'The Bell below the Clouds', eighth: 0.2649, bars: 82, size: 6 },
  ],
  library: [
    { file: '/music/library-1.mp3', title: 'Marginalia', eighth: 0.355, bars: 56, size: 8 },
    { file: '/music/library-29.mp3', title: 'The Mice Hold Their Reading Circle', eighth: 0.1505, bars: 90, size: 8 },
    { file: '/music/library-26.mp3', title: 'The Moon Reads the Globe Aloud', eighth: 0.2927, bars: 100, size: 6 },
    { file: '/music/library-4.mp3', title: 'The Cat on the Atlas', eighth: 0.25, bars: 66, size: 8 },
    { file: '/music/library-5.mp3', title: 'Letters Never Sent', eighth: 0.41, bars: 58, size: 6 },
    { file: '/music/library-6.mp3', title: 'The Shelf That Rearranges Itself', eighth: 0.214, bars: 82, size: 7 },
    { file: '/music/library-7.mp3', title: 'Dust in the Four O’Clock Light', eighth: 0.34, bars: 58, size: 9 },
    { file: '/music/library-8.mp3', title: 'A Footnote Runs Away', eighth: 0.158, bars: 126, size: 6 },
    { file: '/music/library-9.mp3', title: 'The Night Librarian', eighth: 0.29, bars: 70, size: 8 },
    { file: '/music/library-10.mp3', title: 'Canon for Two Ladders', eighth: 0.225, bars: 90, size: 8 },
    { file: '/music/library-11.mp3', title: 'Overdue by Two Centuries', eighth: 0.255, bars: 94, size: 7 },
    { file: '/music/library-12.mp3', title: 'The Index Is Alphabetical, the Books Are Not', eighth: 0.19, bars: 106, size: 6 },
    { file: '/music/library-14.mp3', title: 'The Bookworm’s Grand Tour', eighth: 0.175, bars: 102, size: 8 },
    { file: '/music/library-15.mp3', title: 'The Globe Has a Country Too Many', eighth: 0.22, bars: 78, size: 9 },
    { file: '/music/library-16.mp3', title: 'Two Professors, One Armchair', eighth: 0.2, bars: 86, size: 8 },
    { file: '/music/library-28.mp3', title: 'The Shelf of Books Nobody Has Written Yet', eighth: 0.2211, bars: 86, size: 8 },
    { file: '/music/library-18.mp3', title: 'The Dictionary Goes Dancing', eighth: 0.175, bars: 86, size: 8 },
    { file: '/music/library-19.mp3', title: 'Bookmarks of the Drowned Poet', eighth: 0.33, bars: 54, size: 9 },
    { file: '/music/library-13.mp3', title: 'Whispering Is Also Weather', eighth: 0.375, bars: 66, size: 8 },
    { file: '/music/library-20.mp3', title: 'The Mouse Who Read Footnotes First', eighth: 0.185, bars: 86, size: 8 },
    { file: '/music/library-21.mp3', title: 'Chess Against the Stairwell', eighth: 0.255, bars: 78, size: 8 },
    { file: '/music/library-22.mp3', title: 'The Inkwell Is Deeper Than It Looks', eighth: 0.27, bars: 78, size: 8 },
    { file: '/music/library-23.mp3', title: 'Return Desk, After the Ball', eighth: 0.215, bars: 102, size: 6 },
    { file: '/music/library-27.mp3', title: 'Eight Steps down to the Oldest Shelf', eighth: 0.2825, bars: 94, size: 6 },
    { file: '/music/library-25.mp3', title: 'Everything Filed under Q', eighth: 0.188, bars: 94, size: 7 },
  ],
  sunken: [
    { file: '/music/sunken-28.mp3', title: 'Tide-Bells of the Lower City', eighth: 0.2459, bars: 82, size: 6 },
    { file: '/music/sunken-26.mp3', title: 'The Statue Breathes Once a Day', eighth: 0.2831, bars: 55, size: 10 },
    { file: '/music/sunken-27.mp3', title: 'What the Leviathan Hums', eighth: 0.2965, bars: 66, size: 8 },
    { file: '/music/sunken-4.mp3', title: 'The Market Under the Water', eighth: 0.232, bars: 86, size: 8 },
    { file: '/music/sunken-5.mp3', title: 'Octopus, Locksmith', eighth: 0.18, bars: 90, size: 8 },
    { file: '/music/sunken-7.mp3', title: 'The Tide Clock', eighth: 0.2, bars: 62, size: 12 },
    { file: '/music/sunken-8.mp3', title: 'Divers’ Wages', eighth: 0.23, bars: 102, size: 6 },
    { file: '/music/sunken-9.mp3', title: 'Jellyfish Lanterns', eighth: 0.31, bars: 66, size: 8 },
    { file: '/music/sunken-10.mp3', title: 'The Mermaid Gives Directions', eighth: 0.21, bars: 94, size: 9 },
    { file: '/music/sunken-11.mp3', title: 'Rust in Eight Colors', eighth: 0.39, bars: 62, size: 8 },
    { file: '/music/sunken-12.mp3', title: 'Shrimp Parade', eighth: 0.15, bars: 110, size: 8 },
    { file: '/music/sunken-13.mp3', title: 'Pressure', eighth: 0.31, bars: 78, size: 7 },
    { file: '/music/sunken-14.mp3', title: 'The Lighthouse Seen from Below', eighth: 0.3, bars: 58, size: 12 },
    { file: '/music/sunken-15.mp3', title: 'The Sea Horse Is Late Again', eighth: 0.18, bars: 86, size: 8 },
    { file: '/music/sunken-16.mp3', title: 'Coral Takes the Statue’s Side', eighth: 0.35, bars: 70, size: 6 },
    { file: '/music/sunken-17.mp3', title: 'Bubble Orchestra, First Rehearsal', eighth: 0.205, bars: 78, size: 10 },
    { file: '/music/sunken-18.mp3', title: 'The Anchor’s Long Way Down', eighth: 0.37, bars: 62, size: 8 },
    { file: '/music/sunken-6.mp3', title: 'Whale Road', eighth: 0.46, bars: 58, size: 6 },
    { file: '/music/sunken-19.mp3', title: 'The Clam Will Consider It', eighth: 0.24, bars: 78, size: 8 },
    { file: '/music/sunken-29.mp3', title: 'Ballet for Nine Jellyfish', eighth: 0.2199, bars: 134, size: 6 },
    { file: '/music/sunken-21.mp3', title: 'The Eel Reads Palms', eighth: 0.225, bars: 86, size: 7 },
    { file: '/music/sunken-22.mp3', title: 'Chandelier, Now a Reef', eighth: 0.36, bars: 62, size: 9 },
    { file: '/music/sunken-23.mp3', title: 'Crab Tango, Sideways of Course', eighth: 0.23, bars: 78, size: 8 },
    { file: '/music/sunken-24.mp3', title: 'A Message in the Wrong Bottle', eighth: 0.2, bars: 94, size: 8 },
    { file: '/music/sunken-25.mp3', title: 'The Bell of the Drowned Village', eighth: 0.41, bars: 62, size: 8 },
  ],
  desert: [
    { file: '/music/desert-27.mp3', title: 'Forty Camels Ahead of the Storm', eighth: 0.1917, bars: 90, size: 7 },
    { file: '/music/desert-28.mp3', title: 'The Well That Remembers Rain', eighth: 0.2718, bars: 74, size: 8 },
    { file: '/music/desert-26.mp3', title: 'The Dune That Sings at Dusk', eighth: 0.1957, bars: 86, size: 8 },
    { file: '/music/desert-4.mp3', title: 'The Salt Merchant Dances', eighth: 0.172, bars: 86, size: 9 },
    { file: '/music/desert-5.mp3', title: 'What the Dune Sings', eighth: 0.42, bars: 58, size: 6 },
    { file: '/music/desert-6.mp3', title: 'Camels Have Right of Way', eighth: 0.215, bars: 90, size: 8 },
    { file: '/music/desert-7.mp3', title: 'The Astronomer’s Tent', eighth: 0.3, bars: 58, size: 10 },
    { file: '/music/desert-8.mp3', title: 'Market Day in the City of Tents', eighth: 0.173, bars: 90, size: 8 },
    { file: '/music/desert-10.mp3', title: 'The Scorpion Is Asleep in the Good Shoe', eighth: 0.235, bars: 94, size: 7 },
    { file: '/music/desert-9.mp3', title: 'Saffron, Cumin, Gossip', eighth: 0.17, bars: 98, size: 10 },
    { file: '/music/desert-11.mp3', title: 'A Letter Carried by Dust', eighth: 0.4, bars: 58, size: 8 },
    { file: '/music/desert-12.mp3', title: 'Acrobats at the Oasis', eighth: 0.155, bars: 106, size: 8 },
    { file: '/music/desert-13.mp3', title: 'The Sultan’s Second-Best Musicians', eighth: 0.205, bars: 86, size: 8 },
    { file: '/music/desert-14.mp3', title: 'The Well at the End of the Map', eighth: 0.37, bars: 62, size: 8 },
    { file: '/music/desert-15.mp3', title: 'Brass Pots Falling Downstairs, Beautifully', eighth: 0.15, bars: 102, size: 9 },
    { file: '/music/desert-16.mp3', title: 'Sixty Donkeys at the Customs House', eighth: 0.19, bars: 86, size: 8 },
    { file: '/music/desert-17.mp3', title: 'Shadow Selling Shade', eighth: 0.225, bars: 86, size: 8 },
    { file: '/music/desert-18.mp3', title: 'Nomad Lullaby for a Bad-Tempered Camel', eighth: 0.33, bars: 62, size: 6 },
    { file: '/music/desert-19.mp3', title: 'The Mirage Runs a Restaurant', eighth: 0.18, bars: 94, size: 7 },
    { file: '/music/desert-20.mp3', title: 'Eleven Cushions, Twelve Guests', eighth: 0.165, bars: 78, size: 11 },
    { file: '/music/desert-21.mp3', title: 'The Carpet Refuses to Fly Economy', eighth: 0.162, bars: 102, size: 8 },
    { file: '/music/desert-29.mp3', title: 'The Night Market Closes When the Moon Does', eighth: 0.1772, bars: 86, size: 8 },
    { file: '/music/desert-23.mp3', title: 'The Snake Charmer’s Understudy', eighth: 0.19, bars: 86, size: 8 },
    { file: '/music/desert-24.mp3', title: 'Taxes on the Morning Wind', eighth: 0.24, bars: 78, size: 9 },
    { file: '/music/desert-25.mp3', title: 'Everyone at the Well Is a Cousin', eighth: 0.17, bars: 118, size: 6 },
  ],
  blackspire: [
    { file: '/music/blackspire-27.mp3', title: 'Something Climbs the Outside Wall', eighth: 0.1333, bars: 86, size: 16 },
    { file: '/music/blackspire-26.mp3', title: 'Seven Gates, and All of Them Open', eighth: 0.2032, bars: 86, size: 7 },
    { file: '/music/blackspire-3.mp3', title: 'The Forty Steps', eighth: 0.345, bars: 67, size: 6 },
    { file: '/music/blackspire-4.mp3', title: 'The Hangman’s Day Off', eighth: 0.235, bars: 86, size: 6 },
    { file: '/music/blackspire-5.mp3', title: 'Banners Without Names', eighth: 0.3, bars: 78, size: 8 },
    { file: '/music/blackspire-6.mp3', title: 'The Cook of the Dark Lord', eighth: 0.17, bars: 102, size: 8 },
    { file: '/music/blackspire-7.mp3', title: 'Moths Around the Eye', eighth: 0.36, bars: 66, size: 7 },
    { file: '/music/blackspire-8.mp3', title: 'Oath of the Seven Doors', eighth: 0.26, bars: 82, size: 7 },
    { file: '/music/blackspire-9.mp3', title: 'Ash Wednesday Fair', eighth: 0.2, bars: 102, size: 6 },
    { file: '/music/blackspire-10.mp3', title: 'The Ravens Vote', eighth: 0.18, bars: 102, size: 8 },
    { file: '/music/blackspire-11.mp3', title: 'Lady of the East Stair', eighth: 0.36, bars: 66, size: 6 },
    { file: '/music/blackspire-12.mp3', title: 'Company of the Broken Wheel', eighth: 0.26, bars: 82, size: 10 },
    { file: '/music/blackspire-13.mp3', title: 'Gargoyle, Off Duty', eighth: 0.215, bars: 94, size: 8 },
    { file: '/music/blackspire-14.mp3', title: 'Red Dawn, No Birds', eighth: 0.33, bars: 70, size: 8 },
    { file: '/music/blackspire-15.mp3', title: 'The Seneschal Dusts the Throne', eighth: 0.258, bars: 78, size: 6 },
    { file: '/music/blackspire-16.mp3', title: 'Wolves Hired by the Hour', eighth: 0.175, bars: 78, size: 10 },
    { file: '/music/blackspire-17.mp3', title: 'A Lamp in the Deserted Wing', eighth: 0.39, bars: 62, size: 8 },
    { file: '/music/blackspire-18.mp3', title: 'Inventory of the Dungeon Orchestra', eighth: 0.21, bars: 86, size: 8 },
    { file: '/music/blackspire-19.mp3', title: 'Beacon to Beacon', eighth: 0.185, bars: 78, size: 12 },
    { file: '/music/blackspire-20.mp3', title: 'The Little Prince of the North Tower', eighth: 0.31, bars: 70, size: 6 },
    { file: '/music/blackspire-21.mp3', title: 'The Headsman Knits', eighth: 0.25, bars: 78, size: 9 },
    { file: '/music/blackspire-22.mp3', title: 'Bats Leave at Seven, Sharp', eighth: 0.153, bars: 102, size: 8 },
    { file: '/music/blackspire-29.mp3', title: 'The Countess Dines Alone, as Always', eighth: 0.2177, bars: 106, size: 6 },
    { file: '/music/blackspire-24.mp3', title: 'Tax Audit of the Undead Legion', eighth: 0.195, bars: 94, size: 8 },
    { file: '/music/blackspire-28.mp3', title: 'Toccata for a Tower with No Stairs', eighth: 0.1752, bars: 90, size: 8 },
  ],
  winterhold: [
    { file: '/music/winterhold-29.mp3', title: 'Beacon to Beacon, All Night Long', eighth: 0.1802, bars: 74, size: 12 },
    { file: '/music/winterhold-27.mp3', title: 'An Oath over the Long Fire', eighth: 0.2353, bars: 82, size: 8 },
    { file: '/music/winterhold-26.mp3', title: 'The Sword on the Empty Throne', eighth: 0.3204, bars: 70, size: 8 },
    { file: '/music/winterhold-4.mp3', title: 'Boots Before the Fire', eighth: 0.19, bars: 86, size: 8 },
    { file: '/music/winterhold-5.mp3', title: 'The Raven Brings No News', eighth: 0.4, bars: 58, size: 6 },
    { file: '/music/winterhold-6.mp3', title: 'Three Brothers and One Coat', eighth: 0.21, bars: 106, size: 6 },
    { file: '/music/winterhold-7.mp3', title: 'Northern Lights, Told by Hand', eighth: 0.29, bars: 70, size: 9 },
    { file: '/music/winterhold-8.mp3', title: 'The Bear Dance', eighth: 0.225, bars: 90, size: 7 },
    { file: '/music/winterhold-9.mp3', title: 'Milk for the House Spirit', eighth: 0.26, bars: 82, size: 6 },
    { file: '/music/winterhold-10.mp3', title: 'The Ale Has Frozen, Break It', eighth: 0.19, bars: 98, size: 8 },
    { file: '/music/winterhold-11.mp3', title: 'The Wolf at the Edge of the Lamp', eighth: 0.36, bars: 62, size: 7 },
    { file: '/music/winterhold-12.mp3', title: 'Skates Made of Bone', eighth: 0.2, bars: 102, size: 6 },
    { file: '/music/winterhold-13.mp3', title: 'The Shield-Maiden Mends a Sock', eighth: 0.29, bars: 78, size: 8 },
    { file: '/music/winterhold-14.mp3', title: 'Drums Under the Snow', eighth: 0.23, bars: 78, size: 10 },
    { file: '/music/winterhold-15.mp3', title: 'Knitting for a Troll', eighth: 0.2, bars: 94, size: 8 },
    { file: '/music/winterhold-16.mp3', title: 'What the Snow Fell On', eighth: 0.4, bars: 62, size: 6 },
    { file: '/music/winterhold-17.mp3', title: 'Nine Men Push the Sledge', eighth: 0.17, bars: 94, size: 9 },
    { file: '/music/winterhold-18.mp3', title: 'The Beard Contest', eighth: 0.18, bars: 102, size: 8 },
    { file: '/music/winterhold-19.mp3', title: 'Letters Tied to a Goose', eighth: 0.33, bars: 62, size: 8 },
    { file: '/music/winterhold-20.mp3', title: 'The Shield Wall Hums', eighth: 0.225, bars: 94, size: 8 },
    { file: '/music/winterhold-28.mp3', title: 'The Piper Stayed Behind on the Pass', eighth: 0.2329, bars: 78, size: 8 },
    { file: '/music/winterhold-22.mp3', title: 'Axe-Throwing, Ladies’ Final', eighth: 0.16, bars: 110, size: 8 },
    { file: '/music/winterhold-23.mp3', title: 'The Seer Drops Her Runes in the Stew', eighth: 0.225, bars: 86, size: 8 },
    { file: '/music/winterhold-24.mp3', title: 'Snowed In with the In-Laws', eighth: 0.176, bars: 94, size: 8 },
    { file: '/music/winterhold-30.mp3', title: 'Last One Awake Banks the Fire', eighth: 0.2872, bars: 86, size: 6 },
  ],
  sanctum: [
    { file: '/music/sanctum-28.mp3', title: 'The Spell with No Last Page', eighth: 0.1935, bars: 86, size: 8 },
    { file: '/music/sanctum-26.mp3', title: 'A Candle for Every Name', eighth: 0.238, bars: 78, size: 8 },
    { file: '/music/sanctum-27.mp3', title: 'The Orrery Runs Ahead of the Sky', eighth: 0.2403, bars: 82, size: 6 },
    { file: '/music/sanctum-4.mp3', title: 'The Homunculus Learns Scales', eighth: 0.2, bars: 98, size: 8 },
    { file: '/music/sanctum-5.mp3', title: 'A Map of Places That Moved', eighth: 0.33, bars: 58, size: 10 },
    { file: '/music/sanctum-6.mp3', title: 'The Wrong Potion Is Also Interesting', eighth: 0.165, bars: 110, size: 7 },
    { file: '/music/sanctum-9.mp3', title: 'Conversation with a Skull', eighth: 0.28, bars: 70, size: 8 },
    { file: '/music/sanctum-8.mp3', title: 'Perpetual, Except Tuesdays', eighth: 0.17, bars: 82, size: 12 },
    { file: '/music/sanctum-7.mp3', title: 'Nine Candles, Eight Shadows', eighth: 0.37, bars: 66, size: 6 },
    { file: '/music/sanctum-10.mp3', title: 'The Apprentice Cannot Stop It', eighth: 0.19, bars: 90, size: 9 },
    { file: '/music/sanctum-11.mp3', title: 'Salt Circle, Tea Inside', eighth: 0.3, bars: 78, size: 8 },
    { file: '/music/sanctum-13.mp3', title: 'Alembic Hornpipe', eighth: 0.165, bars: 102, size: 8 },
    { file: '/music/sanctum-15.mp3', title: 'The Broom Files a Complaint', eighth: 0.163, bars: 94, size: 8 },
    { file: '/music/sanctum-12.mp3', title: 'The Mirror Practices Being You', eighth: 0.32, bars: 70, size: 6 },
    { file: '/music/sanctum-16.mp3', title: 'Mercury Will Not Be Told', eighth: 0.26, bars: 94, size: 5 },
    { file: '/music/sanctum-17.mp3', title: 'Lecture on a Door to Elsewhere', eighth: 0.24, bars: 86, size: 6 },
    { file: '/music/sanctum-18.mp3', title: 'The Astronomer Has Dropped a Planet', eighth: 0.19, bars: 78, size: 9 },
    { file: '/music/sanctum-19.mp3', title: 'Notes in the Margin of a Curse', eighth: 0.215, bars: 86, size: 8 },
    { file: '/music/sanctum-14.mp3', title: 'Stars Kept in a Drawer', eighth: 0.39, bars: 58, size: 8 },
    { file: '/music/sanctum-29.mp3', title: 'The Cauldron Has Opinions', eighth: 0.1737, bars: 82, size: 7 },
    { file: '/music/sanctum-21.mp3', title: 'The Golem Learns to Whistle', eighth: 0.21, bars: 86, size: 8 },
    { file: '/music/sanctum-22.mp3', title: 'Seven Drafts of an Invisible Ink', eighth: 0.29, bars: 78, size: 7 },
    { file: '/music/sanctum-23.mp3', title: 'The Familiar Is on Strike', eighth: 0.172, bars: 102, size: 8 },
    { file: '/music/sanctum-24.mp3', title: 'A Portal Left Slightly Ajar', eighth: 0.33, bars: 62, size: 9 },
    { file: '/music/sanctum-25.mp3', title: 'Shelf of Failed Homunculi, Humming', eighth: 0.2, bars: 86, size: 10 },
  ],
  colosseum: [
    { file: '/music/colosseum-1.mp3', title: 'Bread First, Then Lions', eighth: 0.2, bars: 86, size: 8 },
    { file: '/music/colosseum-2.mp3', title: 'The Net and the Trident', eighth: 0.155, bars: 86, size: 9 },
    { file: '/music/colosseum-3.mp3', title: 'The Emperor Has a Headache', eighth: 0.31, bars: 70, size: 8 },
    { file: '/music/colosseum-4.mp3', title: 'Dust, Sweat and Applause', eighth: 0.2, bars: 102, size: 6 },
    { file: '/music/colosseum-5.mp3', title: 'Marcus Sells Cushions', eighth: 0.18, bars: 86, size: 8 },
    { file: '/music/colosseum-7.mp3', title: 'A Lion Named Gentle', eighth: 0.29, bars: 70, size: 6 },
    { file: '/music/colosseum-8.mp3', title: 'Triumphal March, Slightly Too Long', eighth: 0.225, bars: 86, size: 8 },
    { file: '/music/colosseum-9.mp3', title: 'The Snake Dancer’s Third Encore', eighth: 0.21, bars: 78, size: 8 },
    { file: '/music/colosseum-10.mp3', title: 'Two Chariots, One Corner', eighth: 0.142, bars: 102, size: 8 },
    { file: '/music/colosseum-6.mp3', title: 'After the Crowd, the Swallows', eighth: 0.38, bars: 62, size: 6 },
    { file: '/music/colosseum-11.mp3', title: 'The Sword Is Only Borrowed', eighth: 0.24, bars: 86, size: 7 },
    { file: '/music/colosseum-12.mp3', title: 'Water Day', eighth: 0.19, bars: 86, size: 9 },
    { file: '/music/colosseum-28.mp3', title: 'Figs, Cushions, and Bets on the Bear', eighth: 0.1595, bars: 74, size: 12 },
    { file: '/music/colosseum-14.mp3', title: 'Oil on Bronze', eighth: 0.36, bars: 62, size: 8 },
    { file: '/music/colosseum-15.mp3', title: 'Free Olives with Every Defeat', eighth: 0.186, bars: 110, size: 6 },
    { file: '/music/colosseum-16.mp3', title: 'Statue of a Man Who Ran Away', eighth: 0.25, bars: 78, size: 8 },
    { file: '/music/colosseum-17.mp3', title: 'Drums Under the Sand', eighth: 0.168, bars: 94, size: 8 },
    { file: '/music/colosseum-18.mp3', title: 'The Seamstress of the Purple Banners', eighth: 0.33, bars: 62, size: 6 },
    { file: '/music/colosseum-19.mp3', title: 'The Betting Slip Says Otherwise', eighth: 0.17, bars: 102, size: 7 },
    { file: '/music/colosseum-20.mp3', title: 'Sunset on the Cheap Seats', eighth: 0.3, bars: 62, size: 9 },
    { file: '/music/colosseum-21.mp3', title: 'The Referee Blinked', eighth: 0.152, bars: 110, size: 8 },
    { file: '/music/colosseum-27.mp3', title: 'Net, Trident, and the Long Look between Them', eighth: 0.1787, bars: 74, size: 10 },
    { file: '/music/colosseum-23.mp3', title: 'Elephants, Unimpressed', eighth: 0.21, bars: 86, size: 8 },
    { file: '/music/colosseum-24.mp3', title: 'A Garland Too Heavy for the Boy', eighth: 0.24, bars: 94, size: 6 },
    { file: '/music/colosseum-26.mp3', title: 'The Gate Goes Up on One Side Only', eighth: 0.1895, bars: 82, size: 8 },
  ],
  galleon: [
    { file: '/music/galleon-1.mp3', title: 'Nine Fingers at the Wheel', eighth: 0.18, bars: 94, size: 8 },
    { file: '/music/galleon-2.mp3', title: 'The Kraken Is Only Lonely', eighth: 0.41, bars: 66, size: 6 },
    { file: '/music/galleon-3.mp3', title: 'Haul, and Mind the Cat', eighth: 0.215, bars: 98, size: 8 },
    { file: '/music/galleon-4.mp3', title: 'Becalmed', eighth: 0.43, bars: 54, size: 8 },
    { file: '/music/galleon-5.mp3', title: 'Four Bells and a Broken Bow', eighth: 0.152, bars: 106, size: 8 },
    { file: '/music/galleon-6.mp3', title: 'Rum for the Compass', eighth: 0.23, bars: 102, size: 6 },
    { file: '/music/galleon-8.mp3', title: 'Weather Astern', eighth: 0.2, bars: 106, size: 6 },
    { file: '/music/galleon-9.mp3', title: 'The Parrot Tells It Differently', eighth: 0.18, bars: 94, size: 10 },
    { file: '/music/galleon-7.mp3', title: 'A Chart with the Corner Torn Off', eighth: 0.25, bars: 86, size: 7 },
    { file: '/music/galleon-10.mp3', title: 'Home Port by Candlelight', eighth: 0.36, bars: 70, size: 6 },
    { file: '/music/galleon-27.mp3', title: 'She Went Round the Cape Sideways', eighth: 0.1718, bars: 74, size: 12 },
    { file: '/music/galleon-13.mp3', title: 'Barnacle Reel', eighth: 0.147, bars: 106, size: 8 },
    { file: '/music/galleon-14.mp3', title: 'The Captain’s Good Coat', eighth: 0.26, bars: 78, size: 8 },
    { file: '/music/galleon-15.mp3', title: 'Moonlit Smugglers, Very Quiet, Mostly', eighth: 0.22, bars: 78, size: 8 },
    { file: '/music/galleon-11.mp3', title: 'The Cook Steers When It Is Foggy', eighth: 0.205, bars: 78, size: 8 },
    { file: '/music/galleon-28.mp3', title: 'Fair Wind and a Fiddle on the Capstan', eighth: 0.1553, bars: 94, size: 8 },
    { file: '/music/galleon-17.mp3', title: 'Argument of the Rigging', eighth: 0.18, bars: 94, size: 7 },
    { file: '/music/galleon-18.mp3', title: 'Below Decks, Dominoes', eighth: 0.195, bars: 94, size: 8 },
    { file: '/music/galleon-19.mp3', title: 'Figurehead, Freshly Painted', eighth: 0.17, bars: 94, size: 9 },
    { file: '/music/galleon-29.mp3', title: 'Third Watch, Flat Sea, Too Many Stars', eighth: 0.2865, bars: 86, size: 6 },
    { file: '/music/galleon-21.mp3', title: 'Two Left Boots, One Right Foot', eighth: 0.172, bars: 118, size: 6 },
    { file: '/music/galleon-26.mp3', title: 'Haul, and the Moon Hauls Back', eighth: 0.2071, bars: 94, size: 6 },
    { file: '/music/galleon-23.mp3', title: 'Mutiny, Postponed for Soup', eighth: 0.19, bars: 94, size: 8 },
    { file: '/music/galleon-24.mp3', title: 'The Anchor Comes Up Holding a Teapot', eighth: 0.155, bars: 78, size: 12 },
    { file: '/music/galleon-25.mp3', title: 'Last Lantern on the Jetty', eighth: 0.3, bars: 78, size: 6 },
  ],
  shrine: [
    { file: '/music/shrine-2.mp3', title: 'Lantern Seller’s Shortcut', eighth: 0.19, bars: 86, size: 8 },
    { file: '/music/shrine-4.mp3', title: 'Petals on a Wet Stone', eighth: 0.42, bars: 62, size: 6 },
    { file: '/music/shrine-5.mp3', title: 'A Fox in the Offerings', eighth: 0.198, bars: 86, size: 7 },
    { file: '/music/shrine-7.mp3', title: 'The Paper Wall Has Opinions', eighth: 0.2, bars: 86, size: 8 },
    { file: '/music/shrine-8.mp3', title: 'Rice Wine for the Thunder', eighth: 0.158, bars: 94, size: 8 },
    { file: '/music/shrine-1.mp3', title: 'The Carp Knows Your Name', eighth: 0.36, bars: 62, size: 8 },
    { file: '/music/shrine-3.mp3', title: 'Great Drum, Small Priest', eighth: 0.17, bars: 78, size: 12 },
    { file: '/music/shrine-6.mp3', title: 'The Bell Is Rung Once', eighth: 0.45, bars: 50, size: 8 },
    { file: '/music/shrine-10.mp3', title: 'Procession of the Umbrella Ghosts', eighth: 0.235, bars: 86, size: 8 },
    { file: '/music/shrine-11.mp3', title: 'Moon in the Water Bucket', eighth: 0.3, bars: 70, size: 6 },
    { file: '/music/shrine-12.mp3', title: 'The Gate Is Red Because It Is Pleased', eighth: 0.17, bars: 94, size: 8 },
    { file: '/music/shrine-13.mp3', title: 'Umbrella Repair, While You Wait, in the Rain', eighth: 0.215, bars: 78, size: 8 },
    { file: '/music/shrine-14.mp3', title: 'Three Hundred Steps Before Breakfast', eighth: 0.19, bars: 86, size: 9 },
    { file: '/music/shrine-15.mp3', title: 'A Heron Reads the Pond', eighth: 0.44, bars: 62, size: 6 },
    { file: '/music/shrine-26.mp3', title: 'Eight Great Skins under the Moon Gate', eighth: 0.203, bars: 82, size: 8 },
    { file: '/music/shrine-16.mp3', title: 'Festival of Slightly Burnt Dumplings', eighth: 0.155, bars: 102, size: 8 },
    { file: '/music/shrine-17.mp3', title: 'The Fan Closes', eighth: 0.268, bars: 78, size: 6 },
    { file: '/music/shrine-18.mp3', title: 'Fireflies in the Tea House', eighth: 0.26, bars: 78, size: 7 },
    { file: '/music/shrine-19.mp3', title: 'The Tortoise Has Seen This Garden Before', eighth: 0.28, bars: 70, size: 9 },
    { file: '/music/shrine-20.mp3', title: 'Two Drummers and a Bowl of Plums', eighth: 0.177, bars: 86, size: 8 },
    { file: '/music/shrine-29.mp3', title: 'A Hundred Paper Lanterns, One of Them a Fox', eighth: 0.1869, bars: 74, size: 8 },
    { file: '/music/shrine-22.mp3', title: 'The Spirit of the Broom Cupboard', eighth: 0.186, bars: 94, size: 7 },
    { file: '/music/shrine-23.mp3', title: 'Bamboo in a Good Mood', eighth: 0.21, bars: 102, size: 6 },
    { file: '/music/shrine-27.mp3', title: 'Rain and Sun: a Fox Wedding Goes By', eighth: 0.2157, bars: 82, size: 8 },
    { file: '/music/shrine-28.mp3', title: 'Drums for a Dry Year', eighth: 0.1917, bars: 78, size: 8 },
  ],
  stardeck: [
    { file: '/music/stardeck-1.mp3', title: 'Out Past the Last Lamp on the Chart', eighth: 0.176, bars: 86, size: 12 },
    { file: '/music/stardeck-2.mp3', title: 'The Rings Throw a Shadow of Their Own', eighth: 0.3517, bars: 62, size: 8 },
    { file: '/music/stardeck-3.mp3', title: 'Steer for the Gap in the Stones', eighth: 0.1702, bars: 102, size: 8 },
    { file: '/music/stardeck-4.mp3', title: 'Morning Watch, Nothing to Report', eighth: 0.2443, bars: 90, size: 6 },
    { file: '/music/stardeck-5.mp3', title: 'The Engine Room Keeps the Time', eighth: 0.1876, bars: 98, size: 7 },
    { file: '/music/stardeck-6.mp3', title: 'Dance of the Two Moons', eighth: 0.2349, bars: 102, size: 6 },
    { file: '/music/stardeck-7.mp3', title: 'First Meeting, Speak Slowly', eighth: 0.266, bars: 74, size: 8 },
    { file: '/music/stardeck-8.mp3', title: 'A Flag Nobody Aboard Has Seen', eighth: 0.1887, bars: 74, size: 10 },
    { file: '/music/stardeck-9.mp3', title: 'Market Day at the Lower Dock', eighth: 0.1872, bars: 90, size: 7 },
    { file: '/music/stardeck-10.mp3', title: 'Falling around a Blue World', eighth: 0.1842, bars: 74, size: 9 },
    { file: '/music/stardeck-11.mp3', title: 'The Piano in the Mess Hall', eighth: 0.2558, bars: 98, size: 6 },
    { file: '/music/stardeck-12.mp3', title: 'A Cloud the Size of Forty Suns', eighth: 0.3482, bars: 50, size: 8 },
    { file: '/music/stardeck-13.mp3', title: 'Ahead of the Shock Wave', eighth: 0.1376, bars: 90, size: 12 },
    { file: '/music/stardeck-14.mp3', title: 'Hymn for Those Who Stayed Home', eighth: 0.3374, bars: 58, size: 8 },
    { file: '/music/stardeck-15.mp3', title: 'The Planet That Hums', eighth: 0.2306, bars: 78, size: 8 },
    { file: '/music/stardeck-16.mp3', title: 'Salvage Crew, Going Cheap', eighth: 0.1855, bars: 82, size: 8 },
    { file: '/music/stardeck-17.mp3', title: 'Ion Storm, All Hands', eighth: 0.1582, bars: 74, size: 10 },
    { file: '/music/stardeck-18.mp3', title: 'The Stowaway Is Very Small', eighth: 0.1961, bars: 98, size: 6 },
    { file: '/music/stardeck-19.mp3', title: 'Dark Side of the Ring', eighth: 0.2408, bars: 74, size: 8 },
    { file: '/music/stardeck-20.mp3', title: 'Gravity Comes Back Slowly', eighth: 0.2302, bars: 74, size: 8 },
    { file: '/music/stardeck-21.mp3', title: 'The Message Took Nine Years', eighth: 0.2881, bars: 82, size: 6 },
    { file: '/music/stardeck-22.mp3', title: 'Under Sail, by Starlight Only', eighth: 0.1394, bars: 78, size: 12 },
    { file: '/music/stardeck-23.mp3', title: 'The Old Robot Winds Down', eighth: 0.2526, bars: 90, size: 6 },
    { file: '/music/stardeck-24.mp3', title: 'Council of a Hundred Worlds', eighth: 0.245, bars: 58, size: 12 },
    { file: '/music/stardeck-25.mp3', title: 'Set a Course for Morning', eighth: 0.146, bars: 78, size: 12 },
  ],
  skyline: [
    { file: '/music/skyline-1.mp3', title: 'Someone Is Still Up on the Roof', eighth: 0.2827, bars: 94, size: 8 },
    { file: '/music/skyline-2.mp3', title: 'Rain on the Stone Herons', eighth: 0.2076, bars: 70, size: 12 },
    { file: '/music/skyline-3.mp3', title: 'Nine Blocks without Touching the Street', eighth: 0.1203, bars: 86, size: 16 },
    { file: '/music/skyline-4.mp3', title: 'Last Train over the River', eighth: 0.1972, bars: 86, size: 8 },
    { file: '/music/skyline-5.mp3', title: 'The Lamp on the Water Tower', eighth: 0.2809, bars: 86, size: 6 },
    { file: '/music/skyline-6.mp3', title: 'Taxis in the Wet', eighth: 0.1527, bars: 102, size: 8 },
    { file: '/music/skyline-7.mp3', title: 'What the Gargoyle Saw', eighth: 0.2521, bars: 66, size: 8 },
    { file: '/music/skyline-8.mp3', title: 'Express Elevator, Eighty Floors', eighth: 0.1641, bars: 74, size: 12 },
    { file: '/music/skyline-9.mp3', title: 'The Greenhouse at Midnight', eighth: 0.2563, bars: 74, size: 8 },
    { file: '/music/skyline-10.mp3', title: 'Somebody Called for Help', eighth: 0.1697, bars: 102, size: 7 },
    { file: '/music/skyline-11.mp3', title: 'Slow Dance on the Fire Escape', eighth: 0.2421, bars: 54, size: 12 },
    { file: '/music/skyline-12.mp3', title: 'The Searchlights Cross', eighth: 0.2421, bars: 74, size: 8 },
    { file: '/music/skyline-13.mp3', title: 'Third Set in the Basement Bar', eighth: 0.133, bars: 78, size: 16 },
    { file: '/music/skyline-14.mp3', title: 'Steam from the Grates', eighth: 0.1883, bars: 58, size: 16 },
    { file: '/music/skyline-15.mp3', title: 'The Villain Has a Very Nice View', eighth: 0.223, bars: 70, size: 8 },
    { file: '/music/skyline-16.mp3', title: 'Snow Falls on the Billboards', eighth: 0.245, bars: 90, size: 6 },
    { file: '/music/skyline-17.mp3', title: 'Capes Mended While You Wait', eighth: 0.1584, bars: 98, size: 8 },
    { file: '/music/skyline-18.mp3', title: 'Pigeon Fugue in Three Voices', eighth: 0.2068, bars: 90, size: 8 },
    { file: '/music/skyline-19.mp3', title: 'Hold the Bridge', eighth: 0.171, bars: 70, size: 10 },
    { file: '/music/skyline-20.mp3', title: 'Letters Left under the Door', eighth: 0.2813, bars: 58, size: 8 },
    { file: '/music/skyline-21.mp3', title: 'The Night Desk at the Paper', eighth: 0.1487, bars: 70, size: 12 },
    { file: '/music/skyline-22.mp3', title: 'The Mask Comes Off at Home', eighth: 0.2844, bars: 58, size: 8 },
    { file: '/music/skyline-23.mp3', title: 'Thunder Two Streets Over', eighth: 0.1801, bars: 78, size: 9 },
    { file: '/music/skyline-24.mp3', title: 'Sunrise Comes Up the Avenue', eighth: 0.2149, bars: 66, size: 12 },
    { file: '/music/skyline-25.mp3', title: 'The City Says Good Night Back', eighth: 0.2798, bars: 90, size: 6 },
  ],
}
const REST = 45

/** The songs for the end of a game, when the next attack may be the last: `<room>-fight-…` in design/music. */
export const FINALES: Record<string, Tune[]> = {
  manor: [
    { file: '/music/manor-fight-1.mp3', title: 'Midnight, and Every Clock Agrees', eighth: 0.1801, bars: 76, size: 6 },
    { file: '/music/manor-fight-2.mp3', title: 'The Will Is Read by Whoever Is Left', eighth: 0.1626, bars: 72, size: 8 },
    { file: '/music/manor-fight-3.mp3', title: 'The House Has Locked Itself', eighth: 0.1767, bars: 72, size: 8 },
    { file: '/music/manor-fight-4.mp3', title: 'The Suits of Armor Come Downstairs', eighth: 0.2274, bars: 60, size: 8 },
    { file: '/music/manor-fight-5.mp3', title: 'Séance for an Audience of One', eighth: 0.1819, bars: 72, size: 6 },
  ],
  foundry: [
    { file: '/music/foundry-fight-1.mp3', title: 'The Safety Valve Is Not Coming Back', eighth: 0.1577, bars: 72, size: 8 },
    { file: '/music/foundry-fight-2.mp3', title: 'Seven Pistons and a Prayer', eighth: 0.1704, bars: 76, size: 7 },
    { file: '/music/foundry-fight-3.mp3', title: 'Past Red, Past White', eighth: 0.1815, bars: 72, size: 6 },
    { file: '/music/foundry-fight-4.mp3', title: 'The Great Hammer Has Been Let Off Its Chain', eighth: 0.2323, bars: 60, size: 8 },
    { file: '/music/foundry-fight-5.mp3', title: 'Shift Bell, and Nobody Goes Home', eighth: 0.1597, bars: 72, size: 8 },
  ],
  grove: [
    { file: '/music/grove-fight-1.mp3', title: 'The Roots Remember an Older War', eighth: 0.1799, bars: 72, size: 6 },
    { file: '/music/grove-fight-2.mp3', title: 'Antlers at the Edge of the Firelight', eighth: 0.1723, bars: 68, size: 10 },
    { file: '/music/grove-fight-3.mp3', title: 'The Whole Wood Leans This Way', eighth: 0.172, bars: 72, size: 7 },
    { file: '/music/grove-fight-4.mp3', title: 'The Oldest Tree Takes a Step', eighth: 0.2373, bars: 60, size: 8 },
    { file: '/music/grove-fight-5.mp3', title: 'Circle of Antlers, Closing', eighth: 0.1819, bars: 72, size: 6 },
  ],
  icehall: [
    { file: '/music/icehall-fight-1.mp3', title: 'The Ice Has Started Counting Backward', eighth: 0.1624, bars: 68, size: 8 },
    { file: '/music/icehall-fight-2.mp3', title: 'Two Kings Wake at Once', eighth: 0.1872, bars: 72, size: 6 },
    { file: '/music/icehall-fight-3.mp3', title: 'Cracks Run Faster than Feet', eighth: 0.1653, bars: 72, size: 8 },
    { file: '/music/icehall-fight-4.mp3', title: 'The Frozen Court Begins to Clap', eighth: 0.1858, bars: 72, size: 6 },
    { file: '/music/icehall-fight-5.mp3', title: 'The Icicles Fall in Order of Size', eighth: 0.1624, bars: 72, size: 8 },
  ],
  lavahall: [
    { file: '/music/lavahall-fight-1.mp3', title: 'The Floor Is Now a Suggestion', eighth: 0.1577, bars: 72, size: 8 },
    { file: '/music/lavahall-fight-2.mp3', title: 'Breathe In, Said the Mountain', eighth: 0.1947, bars: 76, size: 6 },
    { file: '/music/lavahall-fight-3.mp3', title: 'The Mountain Stands Up', eighth: 0.2323, bars: 60, size: 8 },
    { file: '/music/lavahall-fight-4.mp3', title: 'The Bridge Is Shorter Every Time You Look', eighth: 0.1643, bars: 72, size: 8 },
    { file: '/music/lavahall-fight-5.mp3', title: 'Outrun the Fire, Said the Fire', eighth: 0.1653, bars: 72, size: 8 },
  ],
  skytemple: [
    { file: '/music/skytemple-fight-1.mp3', title: 'The Wind Takes Both Names', eighth: 0.1674, bars: 68, size: 8 },
    { file: '/music/skytemple-fight-2.mp3', title: 'A Hundred Prayer Wheels, Running', eighth: 0.175, bars: 72, size: 7 },
    { file: '/music/skytemple-fight-3.mp3', title: 'Down the Bell Rope, Hand over Hand', eighth: 0.1828, bars: 72, size: 6 },
    { file: '/music/skytemple-fight-4.mp3', title: 'All Hundred Monks, One Breath', eighth: 0.1645, bars: 72, size: 8 },
    { file: '/music/skytemple-fight-5.mp3', title: 'Ten Thousand Steps, and Then the Sword', eighth: 0.1796, bars: 72, size: 6 },
  ],
  library: [
    { file: '/music/library-fight-1.mp3', title: 'The Last Page Is Being Written', eighth: 0.1556, bars: 72, size: 8 },
    { file: '/music/library-fight-2.mp3', title: 'Silence, Please, Both of You', eighth: 0.1801, bars: 76, size: 6 },
    { file: '/music/library-fight-3.mp3', title: 'Overdue by One Life', eighth: 0.1672, bars: 72, size: 8 },
    { file: '/music/library-fight-4.mp3', title: 'The Bookcases Have Closed Ranks', eighth: 0.2274, bars: 60, size: 8 },
    { file: '/music/library-fight-5.mp3', title: 'Read Aloud What Must Not Be Read Aloud', eighth: 0.1597, bars: 72, size: 8 },
  ],
  sunken: [
    { file: '/music/sunken-fight-1.mp3', title: 'The Tide Has Chosen a Side', eighth: 0.187, bars: 68, size: 6 },
    { file: '/music/sunken-fight-2.mp3', title: 'What Was Asleep Is Holding Its Breath', eighth: 0.1704, bars: 76, size: 7 },
    { file: '/music/sunken-fight-3.mp3', title: 'The Current Pulls Both Ways', eighth: 0.1731, bars: 72, size: 7 },
    { file: '/music/sunken-fight-4.mp3', title: 'The Drowned Bells Are Ringing Themselves', eighth: 0.1839, bars: 72, size: 6 },
    { file: '/music/sunken-fight-5.mp3', title: 'The Water Is up to the Second Balcony', eighth: 0.1643, bars: 72, size: 8 },
  ],
  graveyard: [
    { file: '/music/graveyard-fight-1.mp3', title: 'One Open Grave, Two Volunteers', eighth: 0.1626, bars: 72, size: 8 },
    { file: '/music/graveyard-fight-2.mp3', title: 'The Fog Has Learned to March', eighth: 0.1772, bars: 68, size: 6 },
    { file: '/music/graveyard-fight-3.mp3', title: 'Everyone You Buried, in Step', eighth: 0.2195, bars: 60, size: 9 },
    { file: '/music/graveyard-fight-4.mp3', title: 'Hands on Every Rung', eighth: 0.1767, bars: 72, size: 6 },
    { file: '/music/graveyard-fight-5.mp3', title: 'The Gate Was Open When We Came In', eighth: 0.1604, bars: 72, size: 8 },
  ],
  desert: [
    { file: '/music/desert-fight-1.mp3', title: 'The Sandstorm Knows the Way', eighth: 0.1556, bars: 72, size: 8 },
    { file: '/music/desert-fight-2.mp3', title: 'Seven Riders, Then Six', eighth: 0.1626, bars: 72, size: 7 },
    { file: '/music/desert-fight-3.mp3', title: 'Drums from Both Sides of the Dune', eighth: 0.1597, bars: 72, size: 8 },
    { file: '/music/desert-fight-4.mp3', title: 'The Mirage Has a Knife', eighth: 0.1604, bars: 72, size: 8 },
    { file: '/music/desert-fight-5.mp3', title: 'The Sphinx Gets Up', eighth: 0.2323, bars: 60, size: 8 },
  ],
  blackspire: [
    { file: '/music/blackspire-fight-1.mp3', title: 'The Tower Leans In to Watch', eighth: 0.1655, bars: 76, size: 8 },
    { file: '/music/blackspire-fight-2.mp3', title: 'Kneel, or Be Carried', eighth: 0.1971, bars: 72, size: 6 },
    { file: '/music/blackspire-fight-3.mp3', title: 'All the Bells Are Ringing Inward', eighth: 0.2323, bars: 60, size: 8 },
    { file: '/music/blackspire-fight-4.mp3', title: 'No Stairs, So We Climb the Organ', eighth: 0.1624, bars: 72, size: 8 },
    { file: '/music/blackspire-fight-5.mp3', title: 'The Bats Know a Faster Way Down', eighth: 0.1828, bars: 72, size: 6 },
  ],
  winterhold: [
    { file: '/music/winterhold-fight-1.mp3', title: 'Shields Up, the Door Is Going', eighth: 0.1847, bars: 72, size: 6 },
    { file: '/music/winterhold-fight-2.mp3', title: 'Neither of Us Will See the Thaw', eighth: 0.1624, bars: 68, size: 8 },
    { file: '/music/winterhold-fight-3.mp3', title: 'Axes on Shields, Slowly Then Not', eighth: 0.1887, bars: 72, size: 6 },
    { file: '/music/winterhold-fight-4.mp3', title: 'Wolves on the Long Ice', eighth: 0.1633, bars: 72, size: 8 },
    { file: '/music/winterhold-fight-5.mp3', title: 'The King under the Glacier Opens His Hand', eighth: 0.2373, bars: 60, size: 8 },
  ],
  tavern: [
    { file: '/music/bard-fight-1.mp3', title: 'Nobody Leaves until It Is Settled', eighth: 0.18, bars: 76, size: 6, nod: 3 },
    { file: '/music/bard-fight-2.mp3', title: 'The Whole Tavern Holds Its Beer', eighth: 0.165, bars: 72, size: 8, nod: 4 },
    { file: '/music/bard-fight-3.mp3', title: 'Out the Window, over the Roofs', eighth: 0.165, bars: 72, size: 8, nod: 4 },
    { file: '/music/bard-fight-4.mp3', title: 'Fists on the Table, All of Them', eighth: 0.168, bars: 72, size: 8, nod: 4 },
    { file: '/music/bard-fight-5.mp3', title: 'One More Verse and the Roof Comes Off', eighth: 0.162, bars: 72, size: 8, nod: 4 },
  ],
  galleon: [
    { file: '/music/galleon-fight-1.mp3', title: 'Broadside at Arm’s Length', eighth: 0.1774, bars: 72, size: 6 },
    { file: '/music/galleon-fight-2.mp3', title: 'The Kraken Would Like a Word', eighth: 0.1607, bars: 76, size: 8 },
    { file: '/music/galleon-fight-3.mp3', title: 'Every Fist on the Deck', eighth: 0.1664, bars: 72, size: 8 },
    { file: '/music/galleon-fight-4.mp3', title: 'Cut the Anchor, Mind the Leg', eighth: 0.1799, bars: 72, size: 6 },
    { file: '/music/galleon-fight-5.mp3', title: 'What the Fog Was Towing', eighth: 0.2323, bars: 60, size: 8 },
  ],
  shrine: [
    { file: '/music/shrine-fight-1.mp3', title: 'The Moon Gate Closes at Dawn', eighth: 0.1653, bars: 72, size: 8 },
    { file: '/music/shrine-fight-2.mp3', title: 'Petals, Then Steel', eighth: 0.1823, bars: 72, size: 6 },
    { file: '/music/shrine-fight-3.mp3', title: 'The Great Drum Has Been Uncovered', eighth: 0.1839, bars: 72, size: 6 },
    { file: '/music/shrine-fight-4.mp3', title: 'Rooftop to Rooftop, Lantern to Lantern', eighth: 0.1828, bars: 72, size: 6 },
    { file: '/music/shrine-fight-5.mp3', title: 'The Stone Lions Leave Their Posts', eighth: 0.2323, bars: 60, size: 8 },
  ],
  colosseum: [
    { file: '/music/colosseum-fight-1.mp3', title: 'The Crowd Has Stopped Eating', eighth: 0.1558, bars: 76, size: 8 },
    { file: '/music/colosseum-fight-2.mp3', title: 'Two Shadows on the Sand', eighth: 0.1723, bars: 68, size: 9 },
    { file: '/music/colosseum-fight-3.mp3', title: 'Thirty Thousand Voices, One Word', eighth: 0.1645, bars: 72, size: 8 },
    { file: '/music/colosseum-fight-4.mp3', title: 'Four Horses, One Wheel Left', eighth: 0.1604, bars: 72, size: 8 },
    { file: '/music/colosseum-fight-5.mp3', title: 'The Emperor Has Stood Up', eighth: 0.2373, bars: 60, size: 8 },
  ],
  sanctum: [
    { file: '/music/sanctum-fight-1.mp3', title: 'The Circle Was Drawn for One', eighth: 0.1604, bars: 72, size: 7 },
    { file: '/music/sanctum-fight-2.mp3', title: 'Both Spells Are Already in the Air', eighth: 0.187, bars: 68, size: 6 },
    { file: '/music/sanctum-fight-3.mp3', title: 'The Seal Turns One Last Time', eighth: 0.2323, bars: 60, size: 8 },
    { file: '/music/sanctum-fight-4.mp3', title: 'Nine Candles Lit, Then Ten, Then Eleven', eighth: 0.1643, bars: 72, size: 8 },
    { file: '/music/sanctum-fight-5.mp3', title: 'The Spell Is Looking for Its Owner', eighth: 0.175, bars: 72, size: 7 },
  ],
  hoard: [
    { file: '/music/hoard-fight-1.mp3', title: 'She Has Opened the Other Eye', eighth: 0.1675, bars: 72, size: 8 },
    { file: '/music/hoard-fight-2.mp3', title: 'One Coin Left on the Scale', eighth: 0.1801, bars: 76, size: 6 },
    { file: '/music/hoard-fight-3.mp3', title: 'Each Footstep Rings Like Coin', eighth: 0.2323, bars: 60, size: 8 },
    { file: '/music/hoard-fight-4.mp3', title: 'Up the Mountain of Other People’s Money', eighth: 0.1767, bars: 72, size: 6 },
    { file: '/music/hoard-fight-5.mp3', title: 'She Lets You Reach the Tunnel First', eighth: 0.1633, bars: 72, size: 8 },
  ],
  stardeck: [
    { file: '/music/stardeck-fight-1.mp3', title: 'The Hull Has Begun to Sing', eighth: 0.1626, bars: 72, size: 8 },
    { file: '/music/stardeck-fight-2.mp3', title: 'Both Ships Turn at the Same Moment', eighth: 0.1772, bars: 68, size: 6 },
    { file: '/music/stardeck-fight-3.mp3', title: 'Between the Engines of the Big One', eighth: 0.1633, bars: 72, size: 8 },
    { file: '/music/stardeck-fight-4.mp3', title: 'Every Station Answers at Once', eighth: 0.1597, bars: 72, size: 8 },
    { file: '/music/stardeck-fight-5.mp3', title: 'Fall In toward the Sun', eighth: 0.1672, bars: 72, size: 8 },
  ],
  skyline: [
    { file: '/music/skyline-fight-1.mp3', title: 'Every Window Goes Dark at Once', eighth: 0.1558, bars: 76, size: 8 },
    { file: '/music/skyline-fight-2.mp3', title: 'Two Capes on the Same Ledge', eighth: 0.1653, bars: 72, size: 8 },
    { file: '/music/skyline-fight-3.mp3', title: 'Floor by Floor, All the Way Up', eighth: 0.1643, bars: 72, size: 8 },
    { file: '/music/skyline-fight-4.mp3', title: 'Something Tall Is Walking down Fifth', eighth: 0.2373, bars: 60, size: 8 },
    { file: '/music/skyline-fight-5.mp3', title: 'The Whole Block Is at the Windows', eighth: 0.1626, bars: 72, size: 8 },
  ],
}
/** how far the songs' clock runs ahead of the page's, in seconds, and where it stands while they are paused */
let ahead = 0
let stopped: number | null = null
/** The time the songs go by. */
export const songClock = () => stopped ?? performance.now() / 1000 + ahead
export const songPaused = () => stopped !== null
export function pauseSongs(on: boolean) {
  if (on) stopped ??= songClock()
  else if (stopped !== null) {
    ahead = stopped - performance.now() / 1000
    stopped = null
  }
}

/** Goes on to a room's next song, also from a pause; returns the one that was cut off, or null in a rest. `lead`: seconds before its first note, to load it. */
export function skipSong(room: string, lead = 2): Tune | null {
  pauseSongs(false)
  const now = songClock()
  const song = songAt(now, room)
  let next = song ? now + lasts(song.tune) - song.at + 0.01 : now
  while (!songAt(next, room)) next += 0.5
  ahead += Math.max(0, next - songAt(next, room)!.at - lead - now)
  return song?.tune ?? null
}

/** the breath between two of them, in seconds */
const BREATH = 3
/** before the first of them the room's song fades away, and a silence follows; a song is also loaded this long ahead */
export const HUSH = 6
/** when the last fight began, or null: then they are played instead of the room's songs */
let since: number | null = null

/**
 * Whether the last fight is on: true starts its music, false lets the song that plays come to its end, null (the game is
 * over, or no game) stops it at once.
 */
export function lastFight(on: boolean | null, room: string, seconds = songClock()) {
  if (on) since ??= seconds
  else if (on === null || !songAt(seconds, room)) since = null
}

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
  const end = since !== null && FINALES[room]
  const songs = end || SONGS[room]
  if (!songs) return null
  const rest = end ? BREATH : REST
  const now = end ? seconds - since! - HUSH : seconds
  if (now < 0) return null
  const all = songs.reduce((s, t) => s + lasts(t) + rest, 0)
  let s = now % all
  for (const tune of order(songs, Math.floor(now / all), seed)) {
    if (s < lasts(tune)) return { tune, at: s }
    s -= lasts(tune) + rest
    if (s < 0) return null
  }
  return null
}

/** The name of the song a room plays, or in the rest after it of the one that just ended. */
export function songTitle(seconds: number, room: string, seed = SEED): string {
  const now = songAt(seconds, room, seed)
  if (now) return `${stopped === null ? 'Now playing' : 'Paused'}: ${now.tune.title}`
  const before = songAt(seconds - (since === null ? REST : BREATH), room, seed)
  return before ? `Just played: ${before.tune.title}` : ''
}

/** For the picture: how much the bard plays (0 to 1), his nods so far, and the eighths so far, six to a bar. */
export function playingNow(seconds = songClock(), seed = SEED): [number, number, number] {
  const now = songAt(seconds, 'tavern', seed)
  if (!now || stopped !== null) return [0, 0, 0]
  const { tune: t, at } = now
  const soft = Math.min(1, at / 1.5, (lasts(t) - at) / 1.5)
  const eighths = at / t.eighth
  const bar = Math.floor(eighths / t.size)
  // his left hand moves after every six, his right one goes up and down in two: a longer bar plays its last beat again
  let beat = eighths - bar * t.size
  while (beat >= 6) beat -= 2
  return [Math.max(0, soft), eighths / (t.nod ?? t.size), bar * 6 + beat]
}
