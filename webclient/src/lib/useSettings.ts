import { create } from 'zustand'
import type { Settings } from '../protocol/messages'

/** How the page looks and feels, remembered in this browser. The engine's own settings are separate. */
export interface UiSettings {
  /** scales the largest battlefield card, 1 = 130px wide */
  battlefieldScale: number
  /** your share of the table's height, 0.25 to 0.75, set by dragging the line between the boards; 0 shares it by what each board needs */
  boardSplit: number
  /** scales the hand */
  handScale: number
  /** peek: cards run off the bottom edge; open: peek, and the whole hand rises larger under the pointer; whole: shrunk to show whole; large: whole in a taller hand area */
  handView: HandView
  /** show arrows for combat and for what a stack item targets */
  arrows: boolean
  /** give every seat its own colour on its frame, arrows, stack rows and in the last actions */
  seatColors: boolean
  /** after combat damage, list who hit whom beside the table */
  combatSummary: boolean
  /** let lands and other permanents share the creature rows when there is room, so cards can be larger */
  rowSharing: boolean
  /** every board as two rows: lands grouped by name at the back, the other permanents in front, cards as large as they fit */
  boardRows: boolean
  /** artifacts that are not creatures sit in the lands' row */
  artifactRow: boolean
  /** a mana payment taps the lands that pay it by itself */
  autoTapLands: boolean
  /** how the flat board places the players: one opponent large, a grid, the opponents in a strip, or round a table */
  boardLayout: BoardLayout
  /** in the Focus layout, bring the board of the opponent whose turn it is (or whom you attack) to the front */
  followActive: boolean
  /** the game log with icons, card links and times, or as the engine writes it */
  logStyle: 'visual' | 'text'
  /** the log and chat folded to one line, so the stack has the side column */
  logFolded: boolean
  /** the same while the board is one of the rooms, where it starts folded */
  roomLogFolded: boolean
  /**
   * battlefield cards as whole cards, as compact landscape tiles of their art with the name, P/T and counters on it,
   * or whole cards until an opponent's board beside other opponents gets too crowded for them
   */
  cardLook: CardLook
  /** an id from ARENAS, the picture behind the battlefield */
  arena: string
  /** games stand in their room, the same for everyone there; off: before a flat background of your own */
  showRooms: boolean
  /** on the flat board, a room in High detail shifts a little with the mouse */
  roomFollows: boolean
  /** animals and other small things live in the rooms */
  roomLife: boolean
  /** an id from AVATAR_IDS, or '' to be given one from the name */
  avatar: string
  /** play sounds at all */
  sound: boolean
  /** modern sounds made in the browser, or the original client's recordings */
  soundPack: 'modern' | 'classic'
  /** 0 to 1: everything, then the table's sounds, the buttons, and the spoken lines */
  volume: number
  sfxVolume: number
  uiVolume: number
  voiceVolume: number
  /** songs in the lobby, and how loud all songs are */
  musicInLobby: boolean
  musicVolume: number
  /** the songs of the table's room, in games; off at first on phones and tablets, where a song is a few megabytes of data */
  roomSongs: boolean
  /** the quiet sound of the room the board stands in, in High detail: its fire, wind or water */
  roomVolume: number
  /** when a sound says it is your move: once you are idle, at every question, when you gain priority, or never */
  priorityCue: 'idle' | 'every' | 'priority' | 'never'
  /** a system notification when it is your move and the page is in the background */
  notify: boolean
  /** a short vibration when it is your move or you are attacked, on phones that can */
  vibrate: boolean
  /** an id from THEMES, the colours of the frames and the menu backgrounds */
  theme: string
  /** draw a token that copies a card with that card's picture, when it has no token art */
  copyArt: boolean
  /** show the dice and coins cards roll as toys on the table for a few seconds */
  /** the dice and coins cards roll, shown on the table (named anew when it became on by default) */
  rollToys: boolean
  /** answer Done for you on an opponent's turn, except where a choice is needed */
  autoPass: boolean
  /** draw the game as the flat 2D board or as a 3D table */
  view: '2d' | '3d'
  /** the order of the cards in the hand: as drawn, or sorted */
  handSort: HandSort
  /** the order of a long list of cards to pick from, such as a library search */
  listSort: HandSort
  /** animate casts, arrivals, counters and combat (the system's reduced motion setting turns them off too) */
  animations: boolean
  /** with animations on: only the movement that explains the game, no shaking, flashes, embers or idle motion */
  calm: boolean
  /** with full animations: real light, trails and sparks, drawn by the graphics card (glow.ts) */
  highDetail: boolean
  /** the player chose with or without High detail, so it is not offered any more */
  detailAsked: boolean
  /** show how many pictures a second the light layer draws */
  showFps: boolean
  /** the cards on the 3D table take the color of a room's light; otherwise a plain white light falls on them */
  cardTint: boolean
  /** the 3D camera stays where it is: only the view buttons and the move at the start of a game change it */
  cameraLock: boolean
  /** a light flies from the player who had priority to your answer bar */
  priorityLight: boolean
  /** how fast the animations play: 0.5, 1 or 1.5 */
  animSpeed: number
  /** the table shakes on a board wipe, a big hit to you and a player knocked out (with animations on) */
  screenShake: boolean
  /** hexproof shimmers and indestructible gleams, faintly and all the time; on the flat board fliers also float */
  restKeywords: boolean
  /** a small shaped mark in the corner of a card you can use, pay with, target or have chosen */
  choiceMarks: boolean
  /** an id from SEAT_ART for the back of your cards and the mat under them, '' for the usual ones; everyone at the table sees them */
  sleeve: string
  mat: string
  /** an id from FRAMES: the ring round your portrait, earned on the record */
  frame: string
  /** embers, ripples and leaves on the playmats */
  livingMats: boolean
  /** snow in December and lanterns in October */
  seasonal: boolean
  /** names of cards drawn as foils, and whether your commanders always are */
  foils: string[]
  foilCommander: boolean
  /** old white-bordered cards are drawn with a black border */
  blackBorders: boolean
  /** how large text is: 1, 1.15 or 1.3 times */
  textSize: number
  /** brighter text and lines on darker panels */
  contrast: boolean
  /** letters of the game moved to other keys (lib/keys.ts) */
  keys: Record<string, string>
  /** swear words in the chat show as asterisks */
  cleanChat: boolean
  /** a tip while a game loads, with a few seconds to read it */
  tips: boolean
}

export type BoardLayout = 'focus' | 'grid' | 'arena' | 'table' | 'compact'

export type CardLook = 'full' | 'compact' | 'auto'

export type HandView = 'peek' | 'open' | 'whole' | 'large'
export type HandSort = 'dealt' | 'cost' | 'type' | 'name'

/** a mouse and a wide window: artifacts sit with the lands there and the creatures keep their rows to themselves */
const DESKTOP = typeof matchMedia === 'undefined' || matchMedia('(pointer: fine) and (min-width: 1001px)').matches

export const DEFAULT_UI: UiSettings = { battlefieldScale: 1, boardSplit: 0, handScale: 1, handView: 'whole', arrows: true, seatColors: true, combatSummary: true, rowSharing: !DESKTOP, boardRows: true, artifactRow: DESKTOP, autoTapLands: false, cardLook: 'auto', boardLayout: 'arena', followActive: true, logStyle: 'visual', logFolded: false, roomLogFolded: true, arena: 'felt', showRooms: true, roomFollows: true, roomLife: true, avatar: '', sound: true, soundPack: 'modern', volume: 0.8, sfxVolume: 1, uiVolume: 0.6, voiceVolume: 1, musicInLobby: false, roomSongs: DESKTOP, musicVolume: 0.15, roomVolume: 0.3, priorityCue: 'idle', notify: false, vibrate: true, theme: 'gold', copyArt: true, rollToys: true, autoPass: false, view: '2d', handSort: 'dealt', listSort: 'dealt', animations: true, calm: false, highDetail: false, detailAsked: false, showFps: false, cardTint: false, cameraLock: true, priorityLight: false, animSpeed: 1, screenShake: true, restKeywords: true, choiceMarks: true, sleeve: '', mat: '', frame: '', livingMats: true, seasonal: true, foils: [], foilCommander: false, blackBorders: true, textSize: 1, contrast: false, keys: {}, cleanChat: true, tips: true }

export const DEFAULT_ENGINE: Settings = {
  autoPayMana: true,
  autoPayOnlyWhenOneChoice: true,
  passAfterCast: true,
  passAfterActivation: true,
  autoOrderTriggers: true,
  autoTargetLevel: 1,
  confirmEmptyManaPool: true,
  useFirstManaAbility: false,
  allowRequestShowHand: true,
  stops: {
    yourTurn: { upkeep: false, draw: false, main1: true, beforeCombat: false, endOfCombat: false, main2: true, endOfTurn: false },
    opponentTurn: { upkeep: false, draw: false, main1: true, beforeCombat: false, endOfCombat: false, main2: true, endOfTurn: false },
    declareAttackers: true,
    blockersWithAnyPermanents: true,
    blockersWithZeroPermanents: false,
    allMainPhases: true,
    allEndPhases: true,
    newStackObjects: true,
  },
}

const KEY = 'xmage.settings.v1'

function read<T extends object>(part: 'ui' | 'engine', fallback: T): T {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return fallback
    const saved = (JSON.parse(raw) as Record<string, unknown>)[part]
    return saved && typeof saved === 'object' ? { ...fallback, ...(saved as object) } : fallback
  } catch {
    return fallback
  }
}

function write(ui: UiSettings, engine: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ui, engine }))
  } catch {
    // blocked storage: the settings just last for this visit
  }
}

interface SettingsStore {
  ui: UiSettings
  engine: Settings
  setUi: (patch: Partial<UiSettings>) => void
  setEngine: (engine: Settings) => void
}

/** a choice saved before art tiles could switch by themselves: tiles stay tiles, whole cards now switch when crowded */
export function migrateUi<T extends { cardLook: CardLook; cardStyle?: string; cardRollToys?: boolean; lobbyMusic?: boolean; gameMusic?: boolean; artifactsWithLands?: boolean; shareRows?: boolean; artifactRow?: boolean; rowSharing?: boolean }>(ui: T): T {
  if (ui.cardStyle === 'compact') ui.cardLook = 'compact'
  delete ui.cardStyle
  // was off by default; on by default now, for those who never chose
  delete ui.cardRollToys
  // was on by default; off by default now, for everyone who has not asked for it
  delete ui.lobbyMusic
  // the music made in the browser, which the songs replaced
  delete ui.gameMusic
  // desktops got new defaults for both rows: whoever had changed one keeps that choice
  if (ui.artifactsWithLands === true) ui.artifactRow = true
  if (ui.shareRows === false) ui.rowSharing = false
  delete ui.artifactsWithLands
  delete ui.shareRows
  return ui
}

export const useSettings = create<SettingsStore>((set, get) => ({
  ui: migrateUi(read('ui', DEFAULT_UI)),
  engine: read('engine', DEFAULT_ENGINE),
  setUi(patch) {
    const ui = { ...get().ui, ...('highDetail' in patch && { detailAsked: true }), ...patch }
    set({ ui })
    write(ui, get().engine)
  },
  setEngine(engine) {
    set({ engine })
    write(get().ui, engine)
  },
}))
