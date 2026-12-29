import { useStore } from '../state/store'
import { canNotify } from './alerts'
import { keyFor } from './keys'
import { TOUCH } from './touch'
import { SHORT_QUERY, UPRIGHT_QUERY } from './useShortScreen'
import { useSettings, type UiSettings } from './useSettings'
import { why3dUnavailable } from './webgl'

/** how long a tip stays at least: enough to read MAX_TIP letters */
export const TIP_MS = 5000
export const MAX_TIP = 120

/** Who reads the tip, and on what. */
export interface Reader {
  /** a name without an account on this server, one with an account, or somebody playing on another XMage server */
  who: 'guest' | 'registered' | 'remote'
  touch: boolean
  phone: boolean
  can3d: boolean
  canNotify: boolean
  canFullScreen: boolean
  ui: UiSettings
}
type When = (r: Reader) => boolean

const mouse: When = (r) => !r.touch
const touch: When = (r) => r.touch
const phone: When = (r) => r.touch && r.phone
const here: When = (r) => r.who !== 'remote'
const guest: When = (r) => r.who === 'guest'
const registered: When = (r) => r.who === 'registered'
const table3d: When = (r) => r.can3d && !r.touch

/** A letter in braces is a key of lib/keys.ts, shown where the player put it. No condition: true for everybody. */
export const TIPS: [text: string, when?: When][] = [
  // keys
  ['Press Space or Enter to pass priority, or to say Done.', mouse],
  ['Press {u} to undo your last action, such as a land you just tapped for mana.', mouse],
  ['Hold {z} to see the card under the pointer large.', mouse],
  ['Press {n} to skip to the next turn, and {x} to stop skipping.', mouse],
  ['Press {t} to skip ahead to your own turn.', mouse],
  ['Press {s} to pass until the stack is resolved.', mouse],
  ['Press {p} to skip to the end step before your turn, a good time for your instants.', mouse],
  ['Press {m} for the next main phase, or {e} for the end step.', mouse],
  ['Hold {a} and press a card to show everyone at the table which one you mean.', mouse],
  ['Press {r} to mark a moment. A flag shows it on the timeline of the replay.', mouse],
  ['Press {g} for your graveyard and {k} for your exile. Add Shift for your opponent’s.', mouse],
  ['Press {l} to switch between the game log and the chat.', mouse],
  ['Press ? in a game to see every key. Press a letter in that list to move it to another key.', mouse],
  ['When a question opens, the number on an answer is its key.', mouse],
  ['Attack as a group: hold Ctrl and click your creatures, then drag one onto a player.', (r) => mouse(r) && r.ui.view === '2d'],

  // the table with a mouse
  ['Drag the line between the two sides of the table to give one more room. Double-click it to go back.', (r) => mouse(r) && !r.phone && r.ui.view === '2d'],
  ['The dot under a step shows if the game stops there. Click it to change that, Shift-click for opponents’ turns.', (r) => mouse(r) && !r.phone],
  ['Point at a pile of cards to spread it out, count it and pick from it.', (r) => mouse(r) && r.ui.view === '2d'],
  ['A question is in the way? Drag its window by the title, or press Look at the table.', mouse],
  ['A graveyard opens as a tab beside the log. Drag the tab out to give it a window of its own.', (r) => mouse(r) && !r.phone],
  ['The camera button at the top right of a game saves a picture of the table.', (r) => mouse(r) && !r.phone],
  ['Try the 3D table: press 3D at the top of a game, and 2D to come back.', (r) => table3d(r) && r.ui.view === '2d'],
  ['At the 3D table, H goes back to your seat, V looks from above and F looks at the next opponent.', (r) => table3d(r) && r.ui.view === '3d'],
  ['Click things in the 3D room: the fire, a candle, the water. Most of them answer.', (r) => table3d(r) && r.ui.view === '3d' && r.ui.highDetail && r.ui.animations],
  ['The 3D table has toys: dice, a coin, a counter and notes that everyone in the game can see.', (r) => table3d(r) && r.ui.view === '3d'],

  // the table with a finger
  ['Hold a finger on any card to see it large. It stays open so you can scroll its text; tap to close it.', touch],
  ['Hold a card in your hand, slide along to read the others, and push one up to play it.', phone],
  ['Swipe left or right on an opponent’s board to see the next opponent.', phone],
  ['With three or more players, pinch the table to see every board at once.', phone],
  ['Slide a question down by the line at its top to see the table, and up again to answer.', phone],
  ['The Game menu has a full screen switch.', (r) => touch(r) && r.canFullScreen],
  ['Point at a card for the whole table: it is in the Game menu.', touch],

  // any table
  ['Tired of the same yes or no question? Press Always beside it, and it is answered for the rest of the game.'],
  ['Cards you can play glow green, cards you can target glow red, and mana sources glow amber.'],
  ['Press a card in your hand that you cannot play, and it says why.', here],
  ['View my deck list in the Game menu counts what is left in your library.', here],
  ['Went too far? The Game menu can ask the other players to go back a turn.'],
  ['Turn on Hold priority in the Game menu to respond to your own spell.'],
  ['With two or more opponents, a line at the start of your turn says what changed since your last one.'],
  ['While you declare blocks, a line says what the combat will do, and a mark shows which creatures die.'],
  ['In a game with people, press the bubble on your portrait to say one of six short phrases.', here],

  // how it looks and sounds
  ['Choose a playmat in Settings, Look. Everyone at the table sees it.', (r) => here(r) && !r.ui.mat],
  ['Give your cards new sleeves in Settings, Look. Everyone at the table sees them.', (r) => here(r) && !r.ui.sleeve],
  ['Make your commanders foil in Settings, Look, and light runs over them.', (r) => !r.ui.foilCommander],
  ['Any card can be a foil: tick it in the deck editor, where you pick its printing.'],
  ['Change the theme and the arena behind the table in Settings, Look.', (r) => r.ui.theme === 'gold' && r.ui.arena === 'felt'],
  ['Pick your avatar in Settings, Look.', (r) => !r.ui.avatar],
  ['Settings, Board has several layouts for the table. Pick another and the cards fly to their new places.', (r) => !r.phone],
  ['Text too small? Settings, Comfort makes it larger.', (r) => r.ui.textSize === 1],
  ['Too much movement? Choose Calm in Settings, Comfort.', (r) => r.ui.animations && !r.ui.calm],
  ['There are songs for games and for the lobby. Turn them on in Settings, Sound & motion.', (r) => !r.ui.musicInLobby || !r.ui.roomSongs],
  ['Settings, Sound & motion can notify you when it is your move and the page is in the background.', (r) => r.canNotify && !r.ui.notify],
  ['Settings, Game can tap your lands for you when you pay a cost.', (r) => !r.ui.autoTapLands],
  ['Auto-pass their turn in Settings, Basics says Done for you, except where you have a choice to make.', (r) => !r.ui.autoPass],

  // decks
  ['Paste a Moxfield or Archidekt link into Import, and the deck comes over with its printings.'],
  ['No deck yet? The Decks page has ready-made ones to play at once or save as your own.'],
  ['The deck editor can draw a test hand: look under Tools.'],
  ['Try a change in the deck editor shows your deck before and after, until you keep it or put it back.'],
  ['Every deck has a Maybe list for cards you are thinking about. It never enters a game.'],
  ['Ctrl+Z works in the deck editor and takes back up to 100 changes.', mouse],
  ['Save up to 50 decks, and sort them into folders with Move… on the Decks page.'],

  // more to play
  ['The gauntlet: five computers in a row, each stronger than the last, and your life carries over.', here],
  ['Sealed: open six packs, build forty cards and play three computers that did the same.', here],
  ['Draft with friends: up to five people sit down, and computers take the other seats.', here],
  ['Puzzles give you a set board and one turn to win, with as many tries as you like.', here],
  ['Finished matches are kept for a week under Replays. Press the star to keep one longer.', here],
  ['Save clip in a replay records ten seconds of the game as a video.', (r) => here(r) && mouse(r)],

  // accounts
  ['As a guest, your decks are saved in this browser only. Create an account to use them anywhere.', guest],
  ['Create an account from the menu under your avatar. Your name and your decks come along.', guest],
  ['An account keeps a record of your wins, your best moments and fifteen milestones.', guest],
  ['With an account you can add friends, see their tables and invite them to yours.', guest],
  ['Your saved decks are in your account: sign in on another device and they are there.', registered],
  ['Add friends by name in the lobby to see when they are here and invite them to your table.', registered],
  ['Each milestone on your record opens a frame for your portrait. Pick one in Settings, Look.', (r) => registered(r) && !r.ui.frame],
  ['Lost a phone? Sign out everywhere else is in your account window.', registered],
  ['Keep your recovery code safe: it is the way back in if you forget your password.', registered],
]

export const tipsFor = (r: Reader) => TIPS.filter(([, when]) => !when || when(r)).map(([text]) => text)

/** One of the tips not seen yet; once all were seen, any but the last one again. */
export function pickTip(tips: string[], seen: string[], random = Math.random): { tip: string; seen: string[] } {
  const fresh = tips.filter((t) => !seen.includes(t))
  const from = fresh.length ? fresh : tips.filter((t) => t !== seen.at(-1))
  const tip = from[Math.floor(random() * from.length)]
  return { tip, seen: fresh.length ? [...seen, tip] : [tip] }
}

const SEEN_KEY = 'xmage.tipsSeen'

/** The tip for the game that loads now, with the player's own keys in it. */
export function nextTip(): string {
  const { registered: account, remote } = useStore.getState()
  const matches = (query: string) => matchMedia(query).matches
  const tips = tipsFor({
    who: remote ? 'remote' : account ? 'registered' : 'guest',
    touch: TOUCH,
    phone: matches(SHORT_QUERY) || matches(UPRIGHT_QUERY),
    can3d: !why3dUnavailable(),
    canNotify,
    canFullScreen: document.fullscreenEnabled,
    ui: useSettings.getState().ui,
  })
  let seen: string[] = []
  try {
    const saved = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]') as unknown
    if (Array.isArray(saved)) seen = saved as string[]
  } catch {
    // blocked or damaged storage: any tip will do
  }
  const next = pickTip(tips, seen)
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(next.seen))
  } catch {
    // blocked storage: a tip may come twice
  }
  return next.tip.replace(/\{(\w)\}/g, (_, letter: string) => keyFor(letter).toUpperCase())
}
