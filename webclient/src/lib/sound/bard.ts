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
    { file: '/music/bard-bet.mp3', title: 'I Can Carry That Barrel', eighth: 0.152, bars: 102, size: 8, nod: 4 },
    { file: '/music/bard-boots.mp3', title: 'Dance of the Left Boots', eighth: 0.148, bars: 78, size: 12, nod: 6 },
    { file: '/music/bard-cat.mp3', title: 'Who Let the Cat Judge?', eighth: 0.194, bars: 102, size: 6, nod: 3 },
    { file: '/music/bard-chimney.mp3', title: 'Smoke from Three Chimneys', eighth: 0.33, bars: 62, size: 6, nod: 3 },
    { file: '/music/bard-debt.mp3', title: 'Pay Me in Apples', eighth: 0.2, bars: 94, size: 8, nod: 4 },
    { file: '/music/bard-herring.mp3', title: 'Herring for the Bishop', eighth: 0.165, bars: 94, size: 8, nod: 4 },
    { file: '/music/bard-last.mp3', title: 'One More Before the Rain', eighth: 0.215, bars: 94, size: 8, nod: 4 },
    { file: '/music/bard-mill.mp3', title: 'The Miller’s Other Daughter', eighth: 0.225, bars: 94, size: 6, nod: 3 },
  ],
  graveyard: [
    { file: '/music/graveyard-1.mp3', title: 'The Names Worn Smooth', eighth: 0.335, bars: 80, size: 6 },
    { file: '/music/graveyard-2.mp3', title: 'No Hand on the Lantern', eighth: 0.41, bars: 42, size: 8 },
    { file: '/music/graveyard-3.mp3', title: 'The Lamplighter’s Shortcut', eighth: 0.205, bars: 103, size: 6 },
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
  ],
  lavahall: [
    { file: '/music/lavahall-1.mp3', title: 'Where the Mountain Works', eighth: 0.275, bars: 80, size: 8 },
    { file: '/music/lavahall-2.mp3', title: 'The Slag Cools', eighth: 0.42, bars: 42, size: 8 },
    { file: '/music/lavahall-3.mp3', title: 'Sparks Go Up', eighth: 0.28, bars: 79, size: 6 },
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
    { file: '/music/lavahall-18.mp3', title: 'The Anvil Dreams of Rain', eighth: 0.33, bars: 62, size: 6 },
    { file: '/music/lavahall-19.mp3', title: 'Chili for Forty Smiths', eighth: 0.17, bars: 94, size: 8 },
  ],
  hoard: [
    { file: '/music/hoard-1.mp3', title: 'Every Coin Has Its Place', eighth: 0.285, bars: 72, size: 8 },
    { file: '/music/hoard-2.mp3', title: 'Asleep, Mostly', eighth: 0.43, bars: 56, size: 6 },
    { file: '/music/hoard-3.mp3', title: 'Someone Has Moved the Crown', eighth: 0.225, bars: 75, size: 8 },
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
    { file: '/music/grove-10.mp3', title: 'The Fox Pays in Compliments', eighth: 0.18, bars: 102, size: 8 },
    { file: '/music/grove-11.mp3', title: 'Sleep, Said the Moss', eighth: 0.39, bars: 62, size: 6 },
    { file: '/music/grove-12.mp3', title: 'Beetles Rolling the Moon', eighth: 0.2, bars: 102, size: 7 },
    { file: '/music/grove-13.mp3', title: 'A Door in the Roots', eighth: 0.23, bars: 102, size: 6 },
    { file: '/music/grove-14.mp3', title: 'Four Seasons of One Leaf', eighth: 0.31, bars: 70, size: 8 },
    { file: '/music/grove-15.mp3', title: 'Mushrooms, in Order of Politeness', eighth: 0.205, bars: 86, size: 8 },
    { file: '/music/grove-16.mp3', title: 'The River Forgets Its Lines', eighth: 0.19, bars: 70, size: 12 },
    { file: '/music/grove-17.mp3', title: 'Woodpecker, Telegraph Office', eighth: 0.148, bars: 102, size: 8 },
    { file: '/music/grove-18.mp3', title: 'Two Owls Compare Notebooks', eighth: 0.26, bars: 70, size: 8 },
    { file: '/music/grove-19.mp3', title: 'Acorn Court Is in Session', eighth: 0.18, bars: 94, size: 8 },
  ],
  icehall: [
    { file: '/music/icehall-1.mp3', title: 'Blue Glass', eighth: 0.36, bars: 68, size: 6 },
    { file: '/music/icehall-2.mp3', title: 'Breath on the Window', eighth: 0.42, bars: 42, size: 8 },
    { file: '/music/icehall-3.mp3', title: 'The Skaters Nobody Saw', eighth: 0.225, bars: 87, size: 6 },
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
  ],
  skytemple: [
    { file: '/music/skytemple-1.mp3', title: 'Stairs of Air', eighth: 0.32, bars: 66, size: 8 },
    { file: '/music/skytemple-2.mp3', title: 'What the Cloud Keeps', eighth: 0.44, bars: 54, size: 6 },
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
    { file: '/music/library-10.mp3', title: 'Canon for Two Ladders', eighth: 0.225, bars: 90, size: 8 },
    { file: '/music/library-11.mp3', title: 'Overdue by Two Centuries', eighth: 0.255, bars: 94, size: 7 },
    { file: '/music/library-12.mp3', title: 'The Index Is Alphabetical, the Books Are Not', eighth: 0.19, bars: 106, size: 6 },
    { file: '/music/library-14.mp3', title: 'The Bookworm’s Grand Tour', eighth: 0.175, bars: 102, size: 8 },
    { file: '/music/library-15.mp3', title: 'The Globe Has a Country Too Many', eighth: 0.22, bars: 78, size: 9 },
    { file: '/music/library-16.mp3', title: 'Two Professors, One Armchair', eighth: 0.2, bars: 86, size: 8 },
    { file: '/music/library-17.mp3', title: 'Rain Reads Over Your Shoulder', eighth: 0.24, bars: 66, size: 8 },
    { file: '/music/library-18.mp3', title: 'The Dictionary Goes Dancing', eighth: 0.175, bars: 86, size: 8 },
    { file: '/music/library-19.mp3', title: 'Bookmarks of the Drowned Poet', eighth: 0.33, bars: 54, size: 9 },
  ],
  sunken: [
    { file: '/music/sunken-1.mp3', title: 'The Bell Below the Tide', eighth: 0.375, bars: 57, size: 8 },
    { file: '/music/sunken-2.mp3', title: 'Light Through Forty Feet', eighth: 0.44, bars: 54, size: 6 },
    { file: '/music/sunken-3.mp3', title: 'The Drowned Kings Walk', eighth: 0.36, bars: 54, size: 8 },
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
  ],
  desert: [
    { file: '/music/desert-1.mp3', title: 'The Well at Noon', eighth: 0.25, bars: 94, size: 7 },
    { file: '/music/desert-2.mp3', title: 'Footprints, Then None', eighth: 0.4, bars: 46, size: 8 },
    { file: '/music/desert-3.mp3', title: 'A Caravan at the Edge of Hearing', eighth: 0.24, bars: 70, size: 8 },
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
  ],
  blackspire: [
    { file: '/music/blackspire-1.mp3', title: 'A Window Facing the Lava', eighth: 0.35, bars: 62, size: 8 },
    { file: '/music/blackspire-2.mp3', title: 'The Guard Who Hums', eighth: 0.43, bars: 54, size: 6 },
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
  ],
  winterhold: [
    { file: '/music/winterhold-1.mp3', title: 'The Long Table', eighth: 0.365, bars: 56, size: 8 },
    { file: '/music/winterhold-2.mp3', title: 'Snow Against the Door', eighth: 0.425, bars: 56, size: 6 },
    { file: '/music/winterhold-3.mp3', title: 'Sledges Before Dawn', eighth: 0.215, bars: 79, size: 8 },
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
  ],
  sanctum: [
    { file: '/music/sanctum-1.mp3', title: 'The Orrery', eighth: 0.33, bars: 74, size: 6 },
    { file: '/music/sanctum-2.mp3', title: 'Ink Drying', eighth: 0.345, bars: 42, size: 10 },
    { file: '/music/sanctum-3.mp3', title: 'Seven Drawers, One Key', eighth: 0.225, bars: 43, size: 14 },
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
    { file: '/music/colosseum-13.mp3', title: 'The Trainer Limps, the Song Does Not', eighth: 0.2, bars: 78, size: 10 },
    { file: '/music/colosseum-14.mp3', title: 'Oil on Bronze', eighth: 0.36, bars: 62, size: 8 },
    { file: '/music/colosseum-15.mp3', title: 'Free Olives with Every Defeat', eighth: 0.186, bars: 110, size: 6 },
    { file: '/music/colosseum-16.mp3', title: 'Statue of a Man Who Ran Away', eighth: 0.25, bars: 78, size: 8 },
    { file: '/music/colosseum-17.mp3', title: 'Drums Under the Sand', eighth: 0.168, bars: 94, size: 8 },
    { file: '/music/colosseum-18.mp3', title: 'The Seamstress of the Purple Banners', eighth: 0.33, bars: 62, size: 6 },
    { file: '/music/colosseum-19.mp3', title: 'The Betting Slip Says Otherwise', eighth: 0.17, bars: 102, size: 7 },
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
    { file: '/music/galleon-12.mp3', title: 'Letters in the Ballast', eighth: 0.4, bars: 62, size: 6 },
    { file: '/music/galleon-13.mp3', title: 'Barnacle Reel', eighth: 0.147, bars: 106, size: 8 },
    { file: '/music/galleon-14.mp3', title: 'The Captain’s Good Coat', eighth: 0.26, bars: 78, size: 8 },
    { file: '/music/galleon-15.mp3', title: 'Moonlit Smugglers, Very Quiet, Mostly', eighth: 0.22, bars: 78, size: 8 },
    { file: '/music/galleon-11.mp3', title: 'The Cook Steers When It Is Foggy', eighth: 0.205, bars: 78, size: 8 },
    { file: '/music/galleon-16.mp3', title: 'St. Nobody’s Fire', eighth: 0.3, bars: 78, size: 7 },
    { file: '/music/galleon-17.mp3', title: 'Argument of the Rigging', eighth: 0.18, bars: 94, size: 7 },
    { file: '/music/galleon-18.mp3', title: 'Below Decks, Dominoes', eighth: 0.195, bars: 94, size: 8 },
    { file: '/music/galleon-19.mp3', title: 'Figurehead, Freshly Painted', eighth: 0.17, bars: 94, size: 9 },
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
    { file: '/music/shrine-9.mp3', title: 'What the Gardener Left Out', eighth: 0.5, bars: 54, size: 6 },
    { file: '/music/shrine-16.mp3', title: 'Festival of Slightly Burnt Dumplings', eighth: 0.155, bars: 102, size: 8 },
    { file: '/music/shrine-17.mp3', title: 'The Fan Closes', eighth: 0.268, bars: 78, size: 6 },
    { file: '/music/shrine-18.mp3', title: 'Fireflies in the Tea House', eighth: 0.26, bars: 78, size: 7 },
    { file: '/music/shrine-19.mp3', title: 'The Tortoise Has Seen This Garden Before', eighth: 0.28, bars: 70, size: 9 },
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
