import { guestInbox, openGuestInbox } from '../lib/guestInbox'
import { seatsNow } from '../lib/botSeats'
import { choose, confirmBox } from '../lib/ask'
import { boardSet, usePuzzle } from '../lib/puzzle'
import { dropOwn, setOwner } from '../lib/ownStorage'
import { connectionLine } from '../lib/doors'
import { setDraft, type DraftState } from '../lib/draft'
import type { Friends } from '../protocol/dto'
import { faceOf } from '../lib/deckModel'
import { create } from 'zustand'
import { GatewayClient, type ConnectionStatus } from '../net/gateway'
import { diffGame, digLine, scryLine, stormLine } from '../lib/fx/diff'
import { mergeSigns, signLine, type SignEvent } from '../lib/fx/signs'
import { motionOn, useFx } from '../lib/fx/useFx'
import { holdTab, keepSignIn, releaseTab, tokenFor } from '../lib/signIn'
import { askNewAccount, closeAccount, openAccount, type Saved } from '../lib/accountSettings'
import { useSettings } from '../lib/useSettings'
import { cleanText } from '../lib/cleanText'
import { pageFacts } from '../lib/pageFacts'
import { useUi } from '../lib/useUi'
import { noteTarget } from '../lib/chain'
import { play, playKey, signal } from '../lib/sounds'
import { tell, type Story } from '../lib/matchStory'
import { formatName } from '../lib/plainWords'
import { muteCommand, useMuted } from '../lib/reactions'
import { addMark } from '../lib/marks'
import { playedGame, resultOf } from '../lib/record'
import { deckNameOf, useDecks } from '../lib/savedDecks'
import { SAMPLE_DECKS } from '../sampleDecks'
import { DemoEngine, type Script, type Update } from '../demo/engine'
import { applyToy, type ToyCommand, type ToyPayload } from '../lib/toys'
import { CARD_ROLL_MS, MAX_CARD_ROLLS, cardRollToys, parseCardRoll } from '../lib/cardRolls'
import {
  isPromptType,
  PROTOCOL_VERSION,
  type Card,
  type CardGroup,
  type Chat,
  type DeckPreview,
  type DeckRequest,
  type UserRequest,
  type Envelope,
  type Game,
  type GameEnd,
  type GameEvent,
  type PlayedGame,
  type ReplayTimeline,
  type SeatLook,
  type Player,
  type Prompt,
  type ServerState,
  type Settings,
  type Table,
  type TableEvent,
  type Toy,
  type Toys,
} from '../protocol/messages'

export interface GameSession {
  gameId: string
  /** the table this game was started from, when known */
  tableId: string | null
  state: Game | null
  prompt: Prompt | null
  /** the prompt just answered, kept so the prompt bar holds its shape until the next prompt arrives */
  answered?: Prompt | null
  /** the last status line from the engine, e.g. "Precombat Main - Waiting for Bob" */
  info: string | null
  /** what the engine told this player when it refused their last answer ("Crovax should block this turn"), shown with
   *  the prompt it asks again until the next answer */
  hint?: string | null
  /** public game events, engine markup kept (colours, bold) */
  log: string[]
  /** when each log line arrived (ms since the epoch), the same length as `log` */
  logAt?: number[]
  /** true once the engine reports GAME_OVER */
  over: boolean
  end: GameEnd | null
  chatId: string | null
  /** true when this person watches a game they are not playing */
  watching: boolean
  /** a saved game played back from the server, the controls step through it */
  replay: boolean
  /** this person plays it and it has just started: the summoning circle plays over the first look at the table */
  intro?: boolean
  /** revealed and looked-at cards kept from the update that showed them: the engine clears them with its next update,
   *  the original keeps their windows open until closed */
  shown?: { revealed: CardGroup[]; lookedAt: CardGroup[] }
  /** what the result card tells about the game */
  story?: Story
  /** dice, counters and notes on the 3D table, shared with everyone in the game */
  toys?: Toy[]
  /** this browser's own toys showing the dice and coins cards rolled, gone after a few seconds, see lib/cardRolls */
  cardRolls?: Toy[]
  /** the room of the table, chosen by its creator or agreed on since, see lib/tableArena; an older server does not say */
  arena?: string
  /** the sleeves and mats the players at this table chose, by name */
  looks?: Record<string, SeatLook>
  /** a card, spell or player somebody points at right now */
  pointed?: { key: number; id: string; name: string }
  /** a replay as a line, and which of its states is on screen */
  timeline?: ReplayTimeline
  replayAt?: number
  /** what players just said from their seats, gone after a few seconds */
  reactions?: { key: number; name: string; code: number; text?: string }[]
}

/** Somebody from the last table asks to play it again: `next` is the table they made. */
export interface RematchOffer {
  tableId: string
  name: string
  next: string
}

/** Another player would like the table to go to another room. */
export interface RoomWish {
  gameId: string
  arena: string
  name: string
}

/** What the New table dialog sends, the same fields as the original client's dialog. Omitted ones take the server's defaults. */
/** A computer seat with its own settings: its deck is the creator's, a list, or a random deck or precon at a bracket. */
export interface SeatOptions {
  type: string
  skill: number
  /** bracket 0 is any, -1 the bracket of the creator's deck */
  deck: { source: 'same' } | { source: 'text'; text: string } | { source: 'random' | 'precon'; bracket: number; colors: string } | { source: 'sealed'; set: string }
}

/** another XMage server, signed in on through the gateway */
export interface RemoteServer {
  host: string
  port: number
}

export interface CreateTableOptions {
  name: string
  gameType: string
  deckType: string
  deckText: string
  /** short form of one computer seat, used when `seats` is not given */
  vsAi?: boolean
  /** the other seats: HUMAN, COMPUTER_MAD, COMPUTER_MONTE_CARLO or BOT:<name> (an outside bot, three per table at most), or a computer with its own skill and deck */
  seats?: (string | SeatOptions)[]
  aiDeckText?: string
  /** the gateway makes a random legal deck for each computer seat */
  aiRandom?: boolean
  skill?: number
  password?: string
  winsNeeded?: number
  timeLimit?: string
  bufferTime?: string
  attackOption?: string
  range?: string
  skillLevel?: string
  mulligan?: string
  freeMulligans?: number
  rollbacks?: boolean
  /** the puzzle whose board the server puts down once the game runs */
  puzzle?: string
  spectators?: boolean
  rated?: boolean
  quitRatio?: number
  minRating?: number
  edhPowerLevel?: number
  /** the brackets a commander table allows: 2 for 1-2, 3, 4 for 4-5 */
  brackets?: number[]
  /** the room everyone at the table plays in with High detail: 'random', 'own' for each player's own, or a room */
  arena?: string
  /** a gauntlet game: the life you kept from the last one, only at a table of computers */
  life?: number
}

/** What may differ in the next game of the same table: my deck, and the room for whoever makes it. */
export interface NextGameChange {
  deckText?: string
  arena?: string
}

/** A friend asks you to their table. */
/** answers to this player's feedback, newest last; `answers`: this player may answer everyone's */
export interface Inbox {
  answers: boolean
  messages: { feedback: string; about: string; text: string; at: number; read: boolean }[]
}

export interface FriendInvite {
  name: string
  tableId: string
  table: string
}

interface Store {
  status: ConnectionStatus
  /** true while the client is trying to get its connection back after losing it */
  reconnecting: boolean
  /** the last game given up from outside it: its end never reaches this page */
  conceded: string | null
  /** while signing in, which step it is on: 0 connecting, 1 signing in, 2 getting the lobby's lists */
  signIn: { step: number; name: string } | null
  /** which try it is on, and when the next one starts (0 while a try runs, or while the browser says it is offline) */
  retry: { attempt: number; of: number; at: number; offline: boolean } | null
  /** starts the next reconnect try now instead of waiting */
  retryNow: () => void
  /** what the lobby waits for after a click (watching, starting, a replay), shown over it until the game opens */
  opening: string | null
  /** the other XMage server this player signed in on, null on this one */
  remote: string | null
  /** true when the board shows a saved fixture and there is no server behind it */
  demo: boolean
  error: string | null
  /** a message that is not an error: a loaded board (ok, green) or a load that failed (stays until closed) */
  notice: { text: string; ok: boolean; at: number } | null
  clearNotice: () => void
  username: string
  /** logged in with a registered name's password, so decks are kept on the server */
  registered: boolean
  /** a name in the server's TOKEN_ART_NAMES list, so it may upload its own token art */
  tokenArt: boolean
  /** a recovery code to show once and then forget, after registering, resetting or changing a password */
  recoveryCode: string | null
  clearRecoveryCode: () => void
  serverState: ServerState | null
  tables: Table[]
  deckText: string
  deckPreview: DeckPreview | null
  game: GameSession | null
  chat: Chat[]
  /** the main room's chat and the people in it */
  roomChat: Chat[]
  roomChatId: string | null
  /** questions from the engine that wait for an answer: a rollback, a request to see a hand */
  requests: UserRequest[]
  /** set between the games of a match, when the engine wants the deck back */
  deckRequest: DeckRequest | null

  /** signs in on this server, or with `remote` on another XMage server through it */
  connect: (url: string, username: string, password?: string, remote?: RemoteServer | null, turnstile?: string, stay?: boolean) => Promise<boolean>
  /** reserves a name behind a password, then signs in with it */
  register: (url: string, username: string, password: string, turnstile?: string, stay?: boolean) => Promise<boolean>
  /** a signed-in guest makes their name an account; throws what the server refuses */
  createAccount: (password: string, stay: boolean) => Promise<void>
  /** a new password for this name; every other browser is signed out */
  changePassword: (password: string, newPassword: string) => Promise<void>
  signOutElsewhere: () => Promise<void>
  deleteAccount: (password: string) => Promise<void>
  resetPassword: (url: string, username: string, code: string, newPassword: string) => Promise<boolean>
  disconnect: () => void
  clearError: () => void
  setDeckText: (text: string) => void
  previewDeck: (text: string, deckType: string) => Promise<void>
  refreshLobby: () => Promise<void>
  /** one call to the gateway outside a game, for the deck editor */
  rpc: <T>(type: string, payload?: Record<string, unknown>) => Promise<T>
  /** false when the player was asked to take the computer for a bot that is not free, and said no; `going` runs once the table is really asked for */
  createTable: (options: CreateTableOptions, going?: () => void) => Promise<boolean>
  /** the last table made here, for Play again */
  lastTable: CreateTableOptions | null
  /** makes that table again; one with open seats waits for its players in the lobby */
  playAgain: (change?: NextGameChange) => Promise<void>
  /** the last table again with the same people: the first to ask makes it, the others take their seats */
  rematch: (tableId: string, change?: NextGameChange) => Promise<void>
  rematchOffer: RematchOffer | null
  roomAsk: RoomWish | null
  /** asks the others at the table for another room; says what comes of it */
  askRoom: (arena: string) => Promise<string>
  answerRoom: (yes: boolean) => Promise<void>
  /** a registered player's friends; null until asked for */
  friends: Friends | null
  friendInvite: FriendInvite | null
  /** an account's inbox; null until asked for */
  inbox: Inbox | null
  inboxCall: (what: 'inbox' | 'inboxRead') => Promise<void>
  /** sends feedback; a guest's opens an inbox for this browser */
  sendFeedback: (feedback: { type: string; title: string; message: string; contact?: string; device?: string; images?: { data: string }[] }) => Promise<void>
  /** friends, friendAsk, friendAnswer or friendEnd: each answers with the new list */
  friendCall: (what: string, payload?: Record<string, unknown>) => Promise<void>
  /** asks the engine why a card in the hand cannot be played now, and shows it with the prompt */
  whyNot: (cardId: string) => Promise<void>
  /** the finished games of a registered player, newest last; null until asked for */
  record: PlayedGame[] | null
  /** puts the game on screen on the record, once */
  recordGame: (result: PlayedGame['result']) => Promise<void>
  /** leaves the offline game (a lesson) for where the player was before */
  endDemo: () => void
  joinTable: (tableId: string, deckText: string, password?: string) => Promise<void>
  addAi: (tableId: string, deckText: string, aiType?: string) => Promise<void>
  watchTable: (tableId: string, password?: string) => Promise<void>
  /** leaves a watched game, or the finished game screen */
  stopWatching: () => Promise<void>
  /** opens a finished game from the finished matches list */
  startReplay: (gameId: string) => Promise<void>
  /** one of next, previous or skip (ten steps), or stop to leave the replay */
  replayStep: (step: 'Next' | 'Previous' | 'Skip' | 'Stop') => Promise<void>
  /** shows this state of the replay */
  replaySeek: (to: number) => Promise<void>
  /** shows everyone at the table which card, spell or player you mean */
  pointAt: (id: string) => Promise<void>
  /** marks this moment of the game for its replay */
  markMoment: () => void
  concedeMatch: () => Promise<void>
  sendRoomChat: (message: string) => Promise<void>
  /** answers a `UserRequest` with one of its buttons, or just dismisses it when `action` is null */
  answerRequest: (request: UserRequest, action: string | null) => Promise<void>
  /** true once the server has the list */
  submitDeck: (deck: { main: DeckRequest['main']; sideboard: DeckRequest['sideboard'] }, final: boolean) => Promise<boolean>
  startMatch: (tableId: string) => Promise<void>
  leaveGame: () => void
  /** asks the server for the game again, when the table is slow to come */
  rejoinGame: () => Promise<void>
  /** asks what to do with a running game with bots; false when no new one may start */
  noBotGame: () => Promise<boolean>
  sendChat: (message: string) => Promise<void>
  applyEngineSettings: (settings: Settings) => Promise<void>
  loadFixture: (state: Game, prompt: Prompt | null, script?: Script) => void
  /** starts the demo over from its captured beginning */
  restartDemo: () => void
  /** the demo only: shows the table changed by `change`, as an update from a server would, to try the table effects; `ask` is the question that comes with it, null for none */
  demoChange: (change: (g: Game) => void, log?: string[], ask?: ((g: Game) => Prompt) | null) => void

  // answers to the engine's prompts
  answerBoolean: (value: boolean) => Promise<void>
  answerUuid: (value: string | null) => Promise<void>
  answerInteger: (value: number) => Promise<void>
  answerString: (value: string) => Promise<void>
  /** an action that is not an answer, such as skipping ahead or ordering triggers; `keepPrompt` leaves the prompt open */
  playerAction: (action: string, data?: string | number | null, keepPrompt?: boolean) => Promise<void>
  payMana: (manaType: string) => Promise<void>
  /** changes the table toys; the gateway checks it and sends the new list to everyone in the game */
  toy: (command: ToyCommand, payload: ToyPayload) => Promise<void>
}

let keepAlive: ReturnType<typeof setInterval> | undefined

/** Callback types the server sent with no mapping, read by the e2e guards. */
const dropped: string[] = []
;(globalThis as unknown as { __xmageDropped: string[] }).__xmageDropped = dropped
const DECK_KEY = 'xmage.deckText'
const PASS_KEY = 'xmage.humanPass'

/** The server's pass after a Turnstile check: reconnects and later sign-ins send it instead of a new check. */
export function humanPass(): string {
  try {
    return localStorage.getItem(PASS_KEY) ?? ''
  } catch {
    return ''
  }
}
/** keeps the pass a reply brings; a refused check means the pass is stale, so it goes */
function keepPass(pass: string | null | undefined) {
  try {
    if (pass) localStorage.setItem(PASS_KEY, pass)
  } catch {
    // not remembered: the next sign-in checks again
  }
}
/** true when only signing in by hand helps: the person check or the saved sign-in has run out */
function dropPassIfRefused(e: unknown) {
  if (e instanceof Error && /saved sign-in has ended|Enter its password/.test(e.message)) {
    keepSignIn('', null)
    return true
  }
  if (e instanceof Error && e.message.includes('check that you are a person')) {
    try {
      localStorage.removeItem(PASS_KEY)
    } catch {
      // nothing kept
    }
    return true
  }
  return false
}
/** Says how to carry on after a restart, so it stays until the player closes it. */
export const MOVED = 'You went on in another tab or browser. Sign in again to play here instead.'
export const NO_RECONNECT = 'Could not reconnect to the server. Reload the page to try again.'
export const GAME_GONE = 'The server restarted and this game is gone. Start a new game with the same players, then use Game, Load a saved board to carry on.'
/** a chat line only this player sees */
const ownLine = (message: string): Chat => ({ username: '', time: Date.now(), message, color: '', messageType: 'USER_INFO', turnInfo: '' })

const WAITING = /(^|\s-\s)Waiting for /

/** The deck kept from the last visit; a first visit gets the sample commander deck, so Play works at once. */
function readDeck(): string {
  const starter = SAMPLE_DECKS.find((d) => d.name.includes('Commander'))?.text ?? ''
  try {
    return localStorage.getItem(DECK_KEY) ?? starter
  } catch {
    return starter
  }
}

// ---- structural sharing: a card that did not change keeps its object, so memoized components skip it ----

function same<T>(a: T, b: T): boolean {
  return a === b || JSON.stringify(a) === JSON.stringify(b)
}

/** Groups by name: a new one replaces the old of that name, the others stay until their window is closed. */
export function keepGroups(prev: CardGroup[], next: CardGroup[]): CardGroup[] {
  const fresh = next.filter((g) => g.cards.length > 0)
  if (!fresh.length) return prev
  return [...prev.filter((g) => !fresh.some((f) => f.name === g.name)), ...fresh]
}

function internCards(prev: Card[] | undefined, next: Card[]): Card[] {
  if (!prev) return next
  const byId = new Map(prev.map((c) => [c.id, c]))
  let identical = prev.length === next.length
  const out = next.map((card, i) => {
    const old = byId.get(card.id)
    const kept = old && same(old, card) ? old : card
    if (identical && prev[i] !== kept) identical = false
    return kept
  })
  return identical ? prev : out
}

function internPlayer(prev: Player | undefined, next: Player): Player {
  if (!prev) return next
  const merged: Player = {
    ...next,
    battlefield: internCards(prev.battlefield, next.battlefield),
    graveyard: internCards(prev.graveyard, next.graveyard),
    exile: internCards(prev.exile, next.exile),
    command: internCards(prev.command, next.command),
  }
  const rest = (p: Player) => ({ ...p, battlefield: 0, graveyard: 0, exile: 0, command: 0 })
  const identical =
    same(rest(prev), rest(merged)) &&
    merged.battlefield === prev.battlefield &&
    merged.graveyard === prev.graveyard &&
    merged.exile === prev.exile &&
    merged.command === prev.command
  return identical ? prev : merged
}

/** every card a player could use, wherever it lies */
const usable = (game: Game): Card[] => [
  ...game.hand,
  ...game.players.flatMap((p) => [...p.battlefield, ...p.graveyard, ...p.exile, ...p.command, ...(p.topCard ? [p.topCard] : [])]),
  ...[...game.exileZones, ...game.revealed, ...game.lookedAt, ...(game.companions ?? [])].flatMap((z) => z.cards),
]

/**
 * The engine marks the cards you can use only in its question. A plain update can come right after it, with the same
 * turn and step and no marks at all: the open question's marks stay, or nothing lights up on your turn.
 */
export function keepMarks(prev: Game | null, next: Game): Game {
  if (!prev || prev.turn !== next.turn || prev.step !== next.step) return next
  const marked = (c: Card) => c.playable || c.canAttack || c.canBlock
  if (next.playable?.length || usable(next).some(marked)) return next
  const marks = new Map(usable(prev).filter(marked).map((c) => [c.id, c]))
  if (!marks.size && !prev.playable?.length) return next
  const cards = (list: Card[]) => list.map((c) => {
    const m = marks.get(c.id)
    return m ? { ...c, playable: m.playable, canAttack: m.canAttack, canBlock: m.canBlock } : c
  })
  const zones = <T extends CardGroup>(list: T[]) => list.map((z) => ({ ...z, cards: cards(z.cards) }))
  return {
    ...next,
    hand: cards(next.hand),
    players: next.players.map((p) => ({ ...p, battlefield: cards(p.battlefield), graveyard: cards(p.graveyard), exile: cards(p.exile), command: cards(p.command), ...(p.topCard ? { topCard: cards([p.topCard])[0] } : {}) })),
    exileZones: zones(next.exileZones),
    revealed: zones(next.revealed),
    lookedAt: zones(next.lookedAt),
    playable: prev.playable,
    ...(next.companions ? { companions: zones(next.companions) } : {}),
  }
}

/**
 * A top card only its owner may look at (Realmwalker) is shown in a window that may be closed. While the engine lets it be
 * played it lies on the library as well, like a revealed one.
 */
export function withTopCard(game: Game, looked: CardGroup[]): Game {
  const card = looked.filter((g) => /^top card of (your )?library/i.test(g.name)).flatMap((g) => g.cards).find((c) => game.playable?.includes(c.id))
  if (!card) return game
  return { ...game, players: game.players.map((p) => (p.you && !p.topCard ? { ...p, topCard: { ...card, playable: true } } : p)) }
}

export function internGame(prev: Game | null, next: Game): Game {
  if (!prev) return next
  const players = next.players.map((p) => internPlayer(prev.players.find((o) => o.id === p.id), p))
  const merged: Game = {
    ...next,
    players,
    hand: internCards(prev.hand, next.hand),
    stack: internCards(prev.stack, next.stack),
  }
  return merged
}

/** True when the start and end of a game play their animation, which brings its own sound instead of the pack's. */
const scored = () => motionOn() && useSettings.getState().ui.soundPack === 'modern'

export const useStore = create<Store>((set, get) => {
  // the offline demo: a small local engine answers the commands, see demo/engine.ts
  let demoEngine: DemoEngine | null = null
  let demoSource: { state: Game; prompt: Prompt | null; script?: Script } | null = null
  /** nobody was signed in when the offline game started */
  let demoAlone = false
  /** the replay state a jump goes to, until it is on screen */
let seekTo: number | null = null
let reactionKey = 0
  let gatewayUrl = ''
  // kept in memory only, so a dropped socket can sign back in without asking again
  let loginPassword = ''
  let loginRemote: RemoteServer | null = null

  // the last session, kept for the browser: signing in again with it puts the player back in their games, also from
  // a new tab when the phone's address changed (the engine otherwise only lets the same address take a name back)
  const RESTORE_KEY = 'xmage.restoreSession'
  const restoreId = (user: string, remote: RemoteServer | null): string => {
    try {
      const saved = JSON.parse(localStorage.getItem(RESTORE_KEY) ?? 'null') as { user: string; host: string; id: string } | null
      return saved && saved.user === user && saved.host === (remote?.host ?? '') ? saved.id : ''
    } catch {
      return ''
    }
  }
  const keepRestoreId = (user: string, remote: RemoteServer | null, id: string | undefined) => {
    try {
      if (id) localStorage.setItem(RESTORE_KEY, JSON.stringify({ user, host: remote?.host ?? '', id }))
      else localStorage.removeItem(RESTORE_KEY)
    } catch {
      // without it a new tab on another address cannot take the name back until the engine lets the old one go
    }
  }
  let signedOut = true

  // board updates and chat lines are applied together once the socket goes quiet for a moment: hundreds of tokens made
  // at once send a chat line and an update each, rendered one by one React stopped them as an update loop. Anything
  // else first applies the waiting ones, so the order never changes.
  const BATCHED = new Set(['GAME_UPDATE', 'GAME_UPDATE_AND_INFORM', 'GAME_INFORM_PERSONAL', 'CHATMESSAGE'])
  const updates: Envelope[] = []
  let flushTimer = 0
  const flushUpdates = () => {
    window.clearTimeout(flushTimer)
    flushTimer = 0
    for (const e of updates.splice(0)) handleEnvelope(e)
  }
  const client = new GatewayClient(
    (envelope) => {
      if (BATCHED.has(envelope.type)) {
        updates.push(envelope)
        if (!flushTimer) flushTimer = window.setTimeout(flushUpdates, 0)
        return
      }
      flushUpdates()
      handleEnvelope(envelope)
    },
    (status, code) => {
      set({ status })
      // the player signed this browser out from another one, or changed the password there
      if (code === 4001 && !signedOut) {
        get().disconnect()
        return set({ error: 'You were signed out from another browser. Sign in again to go on here.' })
      }
      // the same name signed in elsewhere: coming back by itself would take the game away from there again
      if (code === 4002 && !signedOut) {
        signedOut = true
        return set({ error: MOVED })
      }
      if (status === 'closed' && !signedOut && !get().reconnecting) void reconnect()
    },
  )

  const fail = (e: unknown) => {
    const error = e instanceof Error ? e.message : String(e)
    // signed out by another browser: that message says why the open requests ended
    set(signedOut && error === 'Connection closed' ? { opening: null } : { error, opening: null })
  }
  /** shows a wait over the lobby; the game opening clears it, a server that never answers lets it go after a while */
  let openingTimer: ReturnType<typeof setTimeout> | undefined
  const opening = (label: string) => {
    set({ opening: label })
    clearTimeout(openingTimer)
    openingTimer = setTimeout(() => get().opening && set({ opening: null, error: `${label.replace(/…$/, '')}: the server did not answer in 30 seconds. Try again from the lobby.` }), 30_000)
  }

  /**
   * The engine keeps a disconnected player's seat and puts them back into their game when the same name logs in
   * again (START_GAME, GAME_INIT and the pending prompt are sent again), so reconnecting is just logging in again.
   */
  async function reconnect() {
    const username = get().username
    set({ reconnecting: true })
    const TRIES = 8
    for (let attempt = 0; attempt < TRIES && !signedOut; attempt++) {
      const delay = Math.min(1000 * 2 ** attempt, 15000)
      set({ retry: { attempt: attempt + 1, of: TRIES, at: Date.now() + delay, offline: false } })
      await pause(delay)
      // while the browser knows it is offline, wait for it to come back instead of using up the tries
      while (typeof navigator !== 'undefined' && !navigator.onLine && !signedOut) {
        set({ retry: { attempt: attempt + 1, of: TRIES, at: 0, offline: true } })
        await pause(60_000)
      }
      if (signedOut) break
      set({ retry: { attempt: attempt + 1, of: TRIES, at: 0, offline: false } })
      try {
        await client.connect(gatewayUrl)
        const { connected, registered, accountSettings, restoreId: newRestoreId, signInToken } = await client.call<{ connected: boolean; registered?: boolean; accountSettings?: Saved | null; restoreId?: string; signInToken?: string | null }>('connect', {
          username,
          password: loginPassword,
          signInToken: loginPassword || loginRemote ? '' : tokenFor(username),
          pass: humanPass(),
          protocol: PROTOCOL_VERSION,
          settings: useSettings.getState().engine,
          page: pageFacts(),
          restoreSessionId: restoreId(username, loginRemote),
          ...(loginRemote ? { remote: loginRemote } : {}),
        })
        if (connected) {
          keepRestoreId(username, loginRemote, newRestoreId)
          if (signInToken) keepSignIn(username, signInToken)
          holdTab()
          set({ reconnecting: false, retry: null, error: null })
          if (registered && !loginRemote) syncSettings(username, accountSettings ?? null)
          void get().refreshLobby()
          void joinRoomChat()
          void dropLostGame()
          return
        }
      } catch (e) {
        // the pass ran out or the address changed: only a new check at the sign-in helps
        if (dropPassIfRefused(e)) {
          get().disconnect()
          set({ error: 'Sign in again to get back to your game.' })
          return
        }
        // still unreachable, try again
      }
    }
    set({ reconnecting: false, retry: null })
    if (!signedOut) set({ error: NO_RECONNECT })
  }
  /** a wait between reconnect tries; Try now and the browser coming back online end it early */
  let wake: (() => void) | null = null
  const pause = (ms: number) =>
    new Promise<void>((resolve) => {
      const timer = setTimeout(() => (wake = null, resolve()), ms)
      wake = () => (clearTimeout(timer), (wake = null), resolve())
    })
  if (typeof window !== 'undefined') window.addEventListener('online', () => wake?.())
  // a phone that was switched off wakes up here: try at once, also after the tries ran out
  if (typeof document !== 'undefined')
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return
      wake?.()
      if (get().status === 'closed' && !signedOut && !get().reconnecting) void reconnect()
    })

  /** After a server restart the game on screen is gone: the server would never send it again, leave it. */
  async function dropLostGame() {
    const game = get().game
    if (!game || game.over || game.watching || game.replay || get().demo) return
    try {
      await client.call('boardSnapshots', { gameId: game.gameId }) // fails only when the game is not running
    } catch (e) {
      if (!/not running/i.test(e instanceof Error ? e.message : String(e))) return
      if (get().game?.gameId !== game.gameId) return
      set({ game: null, chat: [], error: GAME_GONE })
    }
  }

  const updateGame = (patch: (g: GameSession) => Partial<GameSession>) =>
    set((s) => (s.game ? { game: { ...s.game, ...patch(s.game) } } : {}))

  // a computer's turn arrives as a burst of updates a few milliseconds apart, and drawn one by one the board flickers:
  // updates that ask nothing of the player are drawn at most every PACE_MS, all of them in order, and any other message
  // first draws what waits, so a prompt is never late
  const PACE_MS = 140
  let paced: ((g: GameSession) => Partial<GameSession>)[] = []
  let pacedTimer: ReturnType<typeof setTimeout> | null = null
  let lastDrawn = 0
  function flushPaced() {
    if (pacedTimer) clearTimeout(pacedTimer)
    pacedTimer = null
    if (!paced.length) return
    const patches = paced
    paced = []
    lastDrawn = Date.now()
    updateGame((g) => {
      let now = g
      let out: Partial<GameSession> = {}
      for (const patch of patches) {
        const next = patch(now)
        now = { ...now, ...next }
        out = { ...out, ...next }
      }
      return out
    })
  }
  function pace(patch: (g: GameSession) => Partial<GameSession>) {
    paced.push(patch)
    if (pacedTimer) return
    const wait = lastDrawn + PACE_MS - Date.now()
    if (wait <= 0) flushPaced()
    else pacedTimer = setTimeout(flushPaced, wait)
  }
  const PACED = new Set(['GAME_UPDATE', 'GAME_UPDATE_AND_INFORM', 'GAME_INFORM_PERSONAL', 'CHATMESSAGE'])

  /** A die or coin a card rolled, shown as toys when the player asked for it in the settings. */
  function showCardRoll(line: string) {
    const game = get().game
    if (!game?.state || game.replay) return
    const roll = parseCardRoll(line)
    if (!roll) return
    playKey(roll.sides === 2 ? 'coin_flip' : 'dice_roll')
    if (!useSettings.getState().ui.rollToys) return
    const added = cardRollToys(roll, game.state.players, Date.now())
    if (!added.length) return
    const ids = new Set(added.map((t) => t.id))
    const mine = (g: GameSession) => g.gameId === game.gameId
    updateGame((g) => (mine(g) ? { cardRolls: [...(g.cardRolls ?? []), ...added].slice(-MAX_CARD_ROLLS) } : {}))
    // drawn first at rolls 0, then raised so the 3D die tumbles to the engine's result
    setTimeout(() => updateGame((g) => (mine(g) ? { cardRolls: g.cardRolls?.map((t) => (ids.has(t.id) ? { ...t, rolls: 1 } : t)) } : {})), 60)
    setTimeout(() => updateGame((g) => (mine(g) ? { cardRolls: g.cardRolls?.filter((t) => !ids.has(t.id)) } : {})), CARD_ROLL_MS)
  }

  const signs: SignEvent[] = []
  /** words from a player's portrait; new ones take the place of what they said before */
  const bubble = (said: { name: string; code: number; text?: string }) => {
    const key = ++reactionKey
    updateGame((g) => ({ reactions: [...(g.reactions ?? []).filter((o) => o.name !== said.name), { key, ...said }] }))
    setTimeout(() => updateGame((g) => ({ reactions: g.reactions?.filter((o) => o.key !== key) })), 4200)
  }
  /** the turn and source of the last look at a library, by a scry or otherwise */
  let looked: { turn: number; source: string | null } | null = null
  /** what a game log line plays besides the log: a card's die or coin, a library shuffled, a scry or surveil, a storm */
  function gameLine(line: string) {
    showCardRoll(line)
    const g = get().game
    if (!g?.state || g.replay) return
    const scry = scryLine(line, g.state.players)
    if (scry) useFx.getState().push([scry])
    // a dig writes a line for each card it puts back: one look, by the source both name
    const source = /\(source: .+\)$/.exec(line.replace(/<[^>]*>/g, ''))?.[0] ?? null
    const dig = scry ? null : digLine(line, g.state.players, looked?.turn === g.state.turn ? looked.source : null)
    if (dig) useFx.getState().push([dig])
    if (scry || dig) looked = { turn: g.state.turn, source }
    const storm = stormLine(line)
    if (storm) useFx.getState().push([storm])
    const sign = signLine(line, g.state.players, g.state.turn)
    // one line per creature tapped or attacker held off: they are one moment
    if (sign && signs.push(sign) === 1) setTimeout(() => useFx.getState().push(mergeSigns(signs.splice(0))), 60)
    if (!/'s library is shuffled/.test(line)) return
    playKey('shuffle')
    const text = line.replace(/<[^>]*>/g, '')
    const p = g.state.players.find((o) => text.includes(`${o.name}'s library is shuffled`))
    if (p) useFx.getState().push([{ kind: 'shuffle', playerId: p.id }])
  }

  function handleEnvelope(env: Envelope) {
    if (!PACED.has(env.type)) flushPaced()
    if (env.unmapped) {
      // the e2e guards fail a test when the server sent something the client cannot show
      dropped.push(env.type)
      return
    }
    switch (env.type) {
      case 'hello': {
        const server = (env.payload as { protocolVersion?: number }).protocolVersion
        if (server !== undefined && server !== PROTOCOL_VERSION) {
          signedOut = true
          client.close()
          fail(new Error(`The server speaks protocol ${server}, this page expects ${PROTOCOL_VERSION}. Reload to get a matching client.`))
        }
        return
      }
      case 'remoteLost':
        // the other XMage server dropped us: a new socket signs in there again, as after a lost connection here
        client.close()
        return
      case 'START_GAME': {
        const e = env.payload as TableEvent
        // a real game starts over a lesson
        if (get().demo) {
          get().endDemo()
          location.hash = ''
        }
        set({
          opening: null,
          game: { gameId: e.gameId, tableId: e.tableId, state: null, prompt: null, info: null, log: [], over: false, end: null, chatId: null, watching: false, replay: false, intro: true },
          chat: [],
        })
        // the summoning circle has its own score
        if (!scored()) play('OnGameStart')
        void joinGame(e.gameId)
        return
      }
      case 'WATCHGAME': {
        const e = env.payload as TableEvent
        const gameId = env.objectId ?? e.gameId
        set({
          opening: null,
          game: { gameId, tableId: e.tableId, state: null, prompt: null, info: null, log: [], over: false, end: null, chatId: null, watching: true, replay: false },
          chat: [],
        })
        void joinGame(gameId, true)
        return
      }
      case 'REPLAY_GAME': {
        const gameId = (env.payload as TableEvent).gameId
        set({
          game: { gameId, tableId: null, state: null, prompt: null, info: null, log: [], over: false, end: null, chatId: null, watching: true, replay: true },
          chat: [],
          opening: null,
        })
        void client.call('replayStart', { gameId }).catch(fail)
        return
      }
      case 'REPLAY_INIT':
        // a jump starts the replay over: its first state is not shown, the wanted one follows
        if (seekTo !== null && seekTo > 0) {
          void client.call('replaySkip', { gameId: get().game?.gameId, moves: seekTo - 1 }).catch(fail)
          return
        }
        updateGame((g) => ({ state: internGame(g.state, (env.payload as GameEvent).game as Game), replayAt: 0 }))
        seekTo = null
        if (!get().game?.timeline)
          void client
            .call<{ timeline: ReplayTimeline }>('replayTimeline', { gameId: get().game?.gameId })
            // another server has none: the buttons work without it
            .then(({ timeline }) => updateGame((g) => (g.replay ? { timeline } : {})), () => undefined)
        return
      case 'REPLAY_UPDATE':
        updateGame((g) => ({ state: internGame(g.state, (env.payload as GameEvent).game as Game), replayAt: seekTo ?? (g.replayAt ?? 0) + 1 }))
        seekTo = null
        return
      case 'REPLAY_DONE':
        updateGame(() => ({ over: true, info: (env.payload as GameEvent).message ?? 'The replay is over' }))
        return
      case 'JOINED_TABLE':
        play('OnPlayerJoined')
        void get().refreshLobby()
        return
      case 'USER_REQUEST_DIALOG':
        signal('asked')
        set((s) => ({ requests: [...s.requests, env.payload as UserRequest] }))
        return
      case 'SHOW_USERMESSAGE': {
        const c = env.payload as Chat
        set((s) => ({ requests: [...s.requests, { title: c.turnInfo ?? 'Message', message: c.message, relatedUserId: '', relatedUserName: '', gameId: '', tableId: '', roomId: '', buttons: [] }] }))
        return
      }
      case 'SIDEBOARD':
      case 'CONSTRUCT':
        signal('asked')
        set({ deckRequest: env.payload as DeckRequest })
        return
      case 'boardLoaded': {
        const b = env.payload as { gameId: string; ok: boolean; message: string }
        if (get().game?.gameId !== b.gameId) return
        if (usePuzzle.getState().now) {
          // the mulligans and passes before it say nothing about the puzzle
          updateGame(() => ({ log: [], logAt: [] }))
          return boardSet(b.ok, b.message)
        }
        const text = b.ok ? `${b.message}. The board catches up with the next action if anything looks out of date.` : b.message
        set({ notice: { text, ok: b.ok, at: Date.now() } })
        return
      }
      case 'toys': {
        const t = env.payload as Toys
        updateGame((g) => (g.gameId === t.gameId ? { toys: t.toys } : {}))
        return
      }
      case 'arena': {
        const a = env.payload as { gameId: string; arena: string }
        updateGame((g) => (g.gameId === a.gameId ? { arena: a.arena } : {}))
        // it moved: a wish that was still open is settled
        if (get().roomAsk?.gameId === a.gameId) set({ roomAsk: null })
        return
      }
      case 'roomAsk':
        if (useMuted.getState().names.includes((env.payload as RoomWish).name)) return
        signal('asked')
        set({ roomAsk: env.payload as RoomWish })
        return
      case 'roomRefused': {
        const no = env.payload as RoomWish & { from: string }
        if (get().roomAsk?.gameId === no.gameId) set({ roomAsk: null })
        if (no.from === get().username) set({ notice: { text: `${no.name} would like to stay in this room.`, ok: true, at: Date.now() } })
        return
      }
      case 'looks': {
        const l = env.payload as { gameId: string; looks: Record<string, SeatLook> }
        updateGame((g) => (g.gameId === l.gameId ? { looks: l.looks } : {}))
        return
      }
      case 'draft':
        setDraft((env.payload as { mine?: DraftState }).mine)
        return
      case 'reaction': {
        const said = env.payload as { gameId: string; name: string; code: number }
        if (get().game?.gameId !== said.gameId || useMuted.getState().names.includes(said.name)) return
        bubble({ name: said.name, code: said.code })
        playKey('whisper')
        return
      }
      case 'point': {
        const p = env.payload as { gameId: string; name: string; id: string }
        if (get().game?.gameId !== p.gameId || useMuted.getState().names.includes(p.name)) return
        updateGame(() => ({ pointed: { key: ++reactionKey, id: p.id, name: p.name } }))
        playKey('ping')
        return
      }
      case 'friends':
        set({ friends: (env.payload as { friends: Friends }).friends })
        return
      case 'inbox':
        signal('doorbell')
        set({ inbox: env.payload as Inbox })
        return
      case 'friendInvite':
        if (!useMuted.getState().names.includes((env.payload as FriendInvite).name)) {
          signal('doorbell')
          const invite = env.payload as FriendInvite
          set({ friendInvite: useSettings.getState().ui.cleanChat ? { ...invite, table: cleanText(invite.table) } : invite })
        }
        return
      case 'botMissing':
        fail(new Error((env.payload as { message: string }).message))
        void get().refreshLobby()
        return
      case 'rematch':
        signal('asked')
        set({ rematchOffer: env.payload as RematchOffer })
        return
      case 'CHATMESSAGE':
      case 'SERVER_MESSAGE': {
        const message = env.payload as Chat
        if (env.objectId && env.objectId === get().roomChatId) set((s) => ({ roomChat: [...s.roomChat.slice(-299), message] }))
        // what happens in the game (casts, draws, turns) is the game log, as in the original's game panel, not chat
        else if (message.messageType === 'GAME' && get().game) {
          const at = Date.now()
          pace((g) => ({ log: [...g.log.slice(-299), message.message ?? ''], logAt: [...(g.logAt ?? []).slice(-299), at] }))
          gameLine(message.message ?? '')
        }
        else {
          set((s) => ({ chat: [...s.chat.slice(-199), message] }))
          // somebody at the table lost the connection, or is back
          const door = connectionLine(message)
          const gone = door && door.name !== get().username && get().game?.state?.players.find((p) => p.name === door.name)
          if (door && gone) {
            const { back } = door
            signal(back ? 'backAgain' : 'away')
            useFx.getState().push([{ kind: 'sign', what: back ? 'back' : 'away', ids: [], playerId: gone.id, text: back ? `${gone.name} is back` : `${gone.name} lost the connection` }])
          }
          // somebody else at the table or watching it wrote a line
          if (message.messageType === 'TALK' && get().game && message.username !== get().username && !useMuted.getState().names.includes(message.username)) {
            signal('chatLine')
            bubble({ name: message.username, code: -1, text: (message.message ?? '').replace(/<[^>]*>/g, '').slice(0, 90) })
          }
        }
        return
      }
      case 'END_GAME_INFO':
        // so has the end of the game, for a player
        const aside = !!get().game?.watching || !!get().game?.replay
        const result = resultOf(env.payload as GameEnd)
        // whoever only looks on did not lose, and nobody did in a draw
        if ((!scored() || aside) && result !== 'draw') play(result === 'won' || aside ? 'OnPlayerWon' : 'OnPlayerLost')
        updateGame(() => ({ end: env.payload as GameEnd, over: true, prompt: null, answered: null }))
        void get().recordGame(resultOf(env.payload as GameEnd))
        return
      case 'GAME_ERROR':
        fail(new Error(((env.payload as GameEvent).message ?? '').replace(/<[^>]*>/g, '')))
        return
    }
    if (!env.type.startsWith('GAME_')) return
    const event = env.payload as GameEvent
    ;(PACED.has(env.type) ? pace : updateGame)((g) => {
      const marked = event.game && (isPromptType(env.type) ? event.game : keepMarks(g.prompt?.event.game ?? null, event.game))
      const state = marked ? internGame(g.state, withTopCard(marked, [...marked.lookedAt, ...(g.shown?.lookedAt ?? [])])) : g.state
      // the engine logs some changes after making them ("Ann sacrificed Bear"): this update's own line counts too
      const told = env.type === 'GAME_UPDATE_AND_INFORM' && event.message ? [...g.log, event.message] : g.log
      const events = g.replay ? [] : diffGame(g.state, state, told)
      useFx.getState().push(events)
      // the pack's attack and block sounds, which the original client played as creatures were declared
      if (events.some((e) => e.kind === 'attack')) play('OnAttack')
      if (events.some((e) => e.kind === 'block')) play('OnBlock')
      if (g.state && state) {
        // the modern pack gives every cast its own voice, with the table events
        if (state.stack.length > g.state.stack.length) useSettings.getState().ui.soundPack === 'classic' && play('OnStackNew')
        else if (state.hand.length > g.state.hand.length) play('OnDraw')
      }
      const next: Partial<GameSession> = { state, story: tell(g.story, g.state, state) }
      if (state && (state.revealed.length || state.lookedAt.length)) {
        const prev = g.shown ?? { revealed: [], lookedAt: [] }
        next.shown = { revealed: keepGroups(prev.revealed, state.revealed), lookedAt: keepGroups(prev.lookedAt, state.lookedAt) }
      }
      if (isPromptType(env.type)) {
        next.prompt = { type: env.type, event: { ...event, game: state as Game } }
      } else if (env.type === 'GAME_OVER') {
        next.over = true
        next.prompt = null
        next.answered = null
        next.info = event.message ?? g.info
      } else if (env.type === 'GAME_UPDATE_AND_INFORM') {
        const text = event.message ?? ''
        if (WAITING.test(text.replace(/<[^>]*>/g, ''))) {
          // "Precombat Main - Waiting for Bob" is a status line, not something that happened
          next.info = text
        } else if (text) {
          next.info = text
          next.log = [...g.log.slice(-299), text]
          next.logAt = [...(g.logAt ?? []).slice(-299), Date.now()]
        }
      } else if (env.type === 'GAME_INFORM_PERSONAL') {
        // status for this player only ("Waiting for ..."), not part of the game record
        next.info = event.message ?? g.info
        // anything else is the engine explaining why it asks again: the prompt bar shows it, or the same question
        // comes back with no reason given
        const text = event.message ?? ''
        if (text && !WAITING.test(text.replace(/<[^>]*>/g, ''))) next.hint = text
      }
      return next
    })
  }

  /** The account's settings in this browser. The skips went with the sign-in as this browser had them, so other ones follow. */
  function syncSettings(name: string, saved: Saved | null) {
    openAccount({
      name,
      save: (changes) => client.call('accountSettingsPut', { changes }),
      skips: (settings) => void client.call('setSettings', { settings }).catch(() => undefined),
    }, saved)
  }

  /** The sleeve and mat this player chose, for the others at a table; another XMage server has no word for them. */
  function sendLook() {
    const { sleeve, mat, frame } = useSettings.getState().ui
    if (get().status === 'open' && !get().remote && get().username && !get().demo) void client.call('look', { sleeve, mat, frame }).catch(() => undefined)
  }
  useSettings.subscribe((s, before) => {
    if (s.ui.sleeve !== before.ui.sleeve || s.ui.mat !== before.ui.mat || s.ui.frame !== before.ui.frame) sendLook()
  })

  async function joinRoomChat() {
    try {
      const { chatId } = await client.call<{ chatId: string | null }>('chatFindByRoom')
      if (!chatId) return
      set({ roomChatId: chatId, roomChat: [] })
      await client.call('chatJoin', { chatId })
    } catch {
      // the lobby works without its chat
    }
  }

  /** until the game of a table is on the screen; given up after a while, as a bot may not have taken its seat */
  const opened = (tableId: string) =>
    new Promise<void>((done) => {
      const there = () => get().game?.tableId === tableId
      if (there()) return done()
      const end = () => (clearTimeout(timer), stop(), done())
      const stop = useStore.subscribe(() => there() && end())
      const timer = setTimeout(end, 20_000)
    })

  async function joinGame(gameId: string, watching = false) {
    try {
      await client.call(watching ? 'gameWatchStart' : 'gameJoin', { gameId })
      const { chatId } = await client.call<{ chatId: string | null }>('chatFindByGame', { gameId })
      if (chatId) {
        await client.call('chatJoin', { chatId })
        updateGame(() => ({ chatId }))
      }
    } catch (e) {
      fail(e)
    }
  }

  /** Shows what the demo engine says the game looks like now. */
  function applyDemo(u: Update) {
    updateGame((g) => {
      const state = internGame(g.state, u.state)
      useFx.getState().push(diffGame(g.state, state, [...g.log, ...u.log]))
      return {
        state,
        story: tell(g.story, g.state, state),
        prompt: u.prompt ? { ...u.prompt, event: { ...u.prompt.event, game: state } } : null,
        info: u.info,
        log: [...g.log.slice(-299), ...u.log],
        logAt: [...(g.logAt ?? []).slice(-299), ...u.log.map(() => Date.now())],
        over: u.over,
        end: u.end,
      }
    })
    for (const line of u.log) gameLine(line)
  }

  /** Sends one command for the current game; an answer also clears the prompt so it cannot be answered twice. */
  async function send(type: string, extra: Record<string, unknown>, clearPrompt: boolean) {
    const game = get().game
    if (!game) return
    if (get().demo) {
      if (demoEngine && !demoSource?.script?.plays) applyDemo(demoEngine.dispatch(type, extra))
      return
    }
    // offline: keep the question on screen, the server asks it again once the connection is back
    if (get().reconnecting) return
    if (clearPrompt) updateGame((g) => ({ prompt: null, answered: g.prompt ?? g.answered, hint: null }))
    try {
      await client.call(type, { gameId: game.gameId, ...extra })
    } catch (e) {
      fail(e)
    }
  }

  /** One game with bots at a time, the server refuses a second. True when the way is free; going back to the old game gives false. */
  async function noBotGame() {
    if (get().remote) return true
    const { gameId, others } = await client.call<{ gameId?: string; others?: string[] }>('botGame')
    if (!gameId) return true
    const what = await choose('You have a game running', `You are still playing against ${new Intl.ListFormat('en').format(others ?? [])}. You can have one game with computer players at a time.`, [
      { label: 'Concede it and start the new one', value: 'concede', kind: 'danger' },
      { label: 'Go back to your game', value: 'back', kind: 'primary' },
    ])
    if (what === 'concede') {
      if ((await client.call<{ gameId?: string }>('botGame', { concede: true })).gameId) throw new Error('Your old game has not ended yet. Try again in a moment.')
      set({ conceded: gameId, ...(get().game?.gameId === gameId && { game: null, chat: [] }) })
      return true
    }
    // the server sends the game again, as after a lost connection
    if (what === 'back' && get().game?.gameId !== gameId) await client.call('botGame', { back: true })
    return false
  }

  /** the seats to play with: when too few of the bots are free it asks to take the computer there, and a no gives null */
  async function freeSeats(seats: NonNullable<CreateTableOptions['seats']>) {
    await get().refreshLobby()
    const now = seatsNow(seats, get().serverState?.bots ?? [])
    if (now.question && !(await confirmBox('Not enough bots are free', now.question, 'Play'))) return null
    return now.seats
  }

  return {
    noBotGame,
    status: 'idle',
    reconnecting: false,
    conceded: null,
    retry: null,
    signIn: null,
    retryNow: () => wake?.(),
    opening: null,
    remote: null,
    demo: false,
    error: null,
    notice: null,
    clearNotice: () => set({ notice: null }),
    username: '',
    registered: false,
    tokenArt: false,
    recoveryCode: null,
    clearRecoveryCode: () => set({ recoveryCode: null }),
    serverState: null,
    tables: [],
    deckText: readDeck(),
    lastTable: null,
    rematchOffer: null,
    roomAsk: null,
    friends: null,
    friendInvite: null,
    inbox: null,
    record: null,
    deckPreview: null,
    game: null,
    chat: [],
    roomChat: [],
    roomChatId: null,
    requests: [],
    deckRequest: null,

    async register(url, username, password, turnstile, stay) {
      let recoveryCode: string | null = null
      try {
        await client.connect(url)
        const reply = await client.call<{ recoveryCode: string; pass?: string | null }>('register', { username, password, turnstile, pass: humanPass() })
        recoveryCode = reply.recoveryCode
        keepPass(reply.pass)
        client.close()
      } catch (e) {
        client.close()
        dropPassIfRefused(e)
        fail(e)
        return false
      }
      const ok = await get().connect(url, username, password, null, undefined, stay)
      if (ok) {
        set({ recoveryCode })
        // the code comes first: it is shown only once
        const stop = useStore.subscribe((s) => {
          if (s.recoveryCode) return
          stop()
          void askNewAccount()
        })
      }
      return ok
    },

    async resetPassword(url, username, code, newPassword) {
      let recoveryCode: string | null = null
      try {
        await client.connect(url)
        const reply = await client.call<{ recoveryCode: string; pass?: string | null }>('resetPassword', { username, code, newPassword })
        recoveryCode = reply.recoveryCode
        keepPass(reply.pass)
        client.close()
      } catch (e) {
        client.close()
        fail(e)
        return false
      }
      const ok = await get().connect(url, username, newPassword)
      if (ok) set({ recoveryCode })
      return ok
    },

    async connect(url, username, password = '', remote = null, turnstile, stay = false) {
      try {
        gatewayUrl = url
        loginPassword = password
        loginRemote = remote
        set({ signIn: { step: 0, name: username } })
        await client.connect(url)
        set({ signIn: { step: 1, name: username } })
        const { connected, registered, accountSettings, userName, tokenArt, remote: on, restoreId: newRestoreId, pass, signInToken } = await client.call<{ connected: boolean; signInToken?: string | null; userName?: string; registered: boolean; accountSettings?: Saved | null; tokenArt?: boolean; remote?: string; restoreId?: string; pass?: string | null }>('connect', {
          username,
          password,
          stay,
          signInToken: password || remote ? '' : tokenFor(username),
          turnstile,
          pass: humanPass(),
          protocol: PROTOCOL_VERSION,
          settings: useSettings.getState().engine,
          page: pageFacts(),
          restoreSessionId: restoreId(username, remote),
          ...(remote ? { remote } : {}),
        })
        if (connected) keepRestoreId(username, remote, newRestoreId)
        keepPass(pass)
        if (!connected) {
          client.close()
          set({ error: 'This name is still signed in somewhere else. Use the same browser you played in, or wait a few minutes and try again.', signIn: null })
          return false
        }
        signedOut = false
        // the server's spelling: a name registered as Sam also signs in as sam, and sits at the table as Sam
        const name = userName ?? username
        keepSignIn(name, signInToken)
        holdTab()
        // before the name is known to the page, which would open the first-time setup
        if (registered && !remote) syncSettings(name, accountSettings ?? null)
        setOwner(registered && !remote ? name : '')
        set({ username: name, registered: !!registered, tokenArt: !!tokenArt, remote: on ?? null, error: null, signIn: { step: 2, name } })
        // the server drops a user it has not heard from for about three minutes, and a quiet lobby sends little
        clearInterval(keepAlive)
        keepAlive = setInterval(() => void client.call('ping').catch(() => {}), 30_000)
        const { state } = await client.call<{ state: ServerState }>('serverState')
        set({ serverState: state })
        await get().refreshLobby()
        set({ signIn: null })
        void joinRoomChat()
        sendLook()
        return true
      } catch (e) {
        dropPassIfRefused(e)
        fail(e)
        set({ signIn: null })
        return false
      }
    },

    async createAccount(password, stay) {
      const { username } = get()
      const reply = await client.call<{ recoveryCode: string; tokenArt?: boolean; signInToken?: string | null }>('register', { username, password, stay, pass: humanPass() })
      // the name needs it from now on, also to come back after a lost connection
      loginPassword = password
      keepSignIn(username, reply.signInToken)
      setOwner(username, true)
      set({ registered: true, tokenArt: !!reply.tokenArt, recoveryCode: reply.recoveryCode })
      syncSettings(username, null)
    },

    async changePassword(password, newPassword) {
      const { username } = get()
      const reply = await client.call<{ recoveryCode: string; signInToken?: string | null }>('changePassword', { password, newPassword, stay: !!tokenFor(username) })
      loginPassword = newPassword
      keepSignIn(username, reply.signInToken)
      set({ recoveryCode: reply.recoveryCode })
    },

    async deleteAccount(password) {
      await client.call('accountDelete', { password })
      dropOwn()
      get().disconnect()
      set({ notice: { ok: true, text: 'Your account is deleted.', at: Date.now() } })
    },

    async signOutElsewhere() {
      const { username } = get()
      const reply = await client.call<{ signInToken?: string | null }>('signOutElsewhere', { stay: !!tokenFor(username) })
      keepSignIn(username, reply.signInToken)
    },

    disconnect() {
      signedOut = true
      closeAccount()
      setOwner('')
      const signInToken = tokenFor(get().username)
      keepSignIn('', null)
      releaseTab()
      clearInterval(keepAlive)
      keepRestoreId('', null, undefined)
      // on another XMage server, give the seats up at once rather than keep them for a reconnect
      if (get().remote) {
        void client.call('signOut').catch(() => undefined).finally(() => client.close())
      } else {
        // sent before the close, so the name is free at once: a guest signs out to register it
        void client.call('signOut', { signInToken }).catch(() => undefined)
        client.close()
      }
      set({ status: 'idle', reconnecting: false, retry: null, remote: null, username: '', registered: false, tokenArt: false, recoveryCode: null, game: null, tables: [], serverState: null, chat: [], roomChat: [], roomChatId: null, requests: [], deckRequest: null, rematchOffer: null, friends: null, friendInvite: null, inbox: null, record: null })
    },

    clearError: () => set({ error: null }),

    setDeckText(text) {
      set({ deckText: text })
      try {
        localStorage.setItem(DECK_KEY, text)
      } catch {
        // storage can be blocked, the deck just will not be remembered
      }
    },

    async previewDeck(text, deckType) {
      try {
        const { deck } = await client.call<{ deck: DeckPreview }>('deckPreview', { text, deckType })
        set({ deckPreview: deck })
      } catch (e) {
        fail(e)
      }
    },

    rpc: (type, payload) => client.call(type, payload ?? {}),

    async refreshLobby() {
      try {
        const { tables, bots, computers } = await client.call<{ tables: Table[]; bots?: string[]; computers?: ServerState['computers'] }>('lobby')
        // a name is free text from another player, like a chat line
        set({ tables: useSettings.getState().ui.cleanChat ? tables.map((t) => ({ ...t, name: cleanText(t.name) })) : tables })
        // the outside bots come and go with the games they play
        const state = get().serverState
        if (state && bots && (String(bots) !== String(state.bots) || computers?.used !== state.computers?.used)) set({ serverState: { ...state, bots, computers } })
      } catch {
        // polled in the background, a missed refresh is harmless
      }
    },

    /** a refusal is thrown, the lobby shows it next to the button */
    async createTable(options, going) {
      let seats = options.seats
      if (seats?.some((s) => s !== 'HUMAN') && !(await noBotGame())) return false
      if (seats?.some((s) => (typeof s === 'string' ? s : s.type).startsWith('BOT:'))) {
        const now = await freeSeats(seats)
        if (!now) return false
        seats = now
      }
      going?.()
      const { table } = await client.call<{ table: { id: string } }>('createTable', { ...options, seats })
      // with the bots that were asked for: they may be free the next time
      set({ lastTable: options })
      await get().refreshLobby()
      // it opens a moment later: whoever asked stays busy until then, or a second press makes a second game
      if (seats?.length && !seats.some((s) => (typeof s === 'string' ? s : s.type) === 'HUMAN')) await opened(table.id)
      return true
    },

    async playAgain(change = {}) {
      const last = get().lastTable
      if (!last) return
      if (change.deckText) get().setDeckText(change.deckText)
      try {
        if (!(await get().createTable({ ...last, ...change }))) return
        if (last.seats?.includes('HUMAN')) get().leaveGame()
      } catch (e) {
        get().leaveGame()
        fail(e)
      }
    },

    async rematch(tableId, change = {}) {
      if (change.deckText) get().setDeckText(change.deckText)
      try {
        const again = { tableId, deckText: get().deckText, arena: change.arena }
        // the seats come back, and no table is made, when too few of its bots are free
        const ask = () => client.call<{ seats?: NonNullable<CreateTableOptions['seats']> }>('rematch', again)
        const made = await ask().catch(async (e: Error) => {
          if (!e.message.startsWith('You already have a game')) throw e
          return (await noBotGame()) ? ask() : null
        })
        if (!made) return
        const { seats } = made
        if (seats) {
          const now = await freeSeats(seats)
          if (!now) return
          await client.call('rematch', { ...again, seats: now })
        }
        set({ rematchOffer: null, lastTable: null })
        get().leaveGame()
      } catch (e) {
        fail(e)
      }
    },

    async askRoom(arena) {
      const game = get().game
      if (!game) return ''
      try {
        const { changed } = await client.call<{ changed: boolean }>('roomAsk', { gameId: game.gameId, arena })
        return changed ? '' : 'Asked the others. The room changes for everyone once they agree.'
      } catch (e) {
        return e instanceof Error ? e.message : String(e)
      }
    },

    async answerRoom(yes) {
      const ask = get().roomAsk
      set({ roomAsk: null })
      if (ask) await client.call('roomAnswer', { gameId: ask.gameId, arena: ask.arena, yes }).catch(fail)
    },

    async friendCall(what, payload = {}) {
      set({ friends: (await client.call<{ friends: Friends }>(what, payload)).friends })
    },

    async sendFeedback(feedback) {
      await client.call('feedback', get().registered ? feedback : { ...feedback, key: openGuestInbox() })
      if (!get().remote) void get().inboxCall('inbox').catch(() => undefined)
    },

    async inboxCall(what) {
      set({ inbox: await client.call<Inbox>(what, { key: guestInbox() }) })
    },

    async whyNot(cardId) {
      const game = get().game
      if (!game?.prompt) return
      try {
        const { reason } = await client.call<{ reason: string | null }>('whyNot', { gameId: game.gameId, cardId })
        // the answer belongs to the question it was asked at
        if (get().game?.prompt !== game.prompt || !reason) return
        updateGame(() => ({ hint: reason }))
        signal('nope')
        if (motionOn()) document.querySelector(`.hand [data-card-id="${CSS.escape(cardId)}"], .fan [data-card-id="${CSS.escape(cardId)}"]`)?.animate([0, -7, 6, -4, 3, 0].map((x) => ({ translate: `${x}px 0` })), 340)
      } catch {
        // too many questions at once: the card just stays where it is
      }
    },

    async recordGame(result) {
      const { game: g, registered, remote, demo, lastTable, deckText } = get()
      // a guest's name is anyone's, so it has no record
      if (!g?.state || !registered || remote || demo || g.watching || g.replay || usePuzzle.getState().now) return
      const end = g.end ?? { players: g.state.players, gameInfo: 'Out before the end' }
      const deck = deckNameOf(deckText, [...useDecks.getState().decks, ...SAMPLE_DECKS]) ?? (faceOf(deckText) || 'Another deck')
      // a rematch starts without a look at the lobby, so its table may be new here
      if (!lastTable && !get().tables.some((t) => t.id === g.tableId)) await get().refreshLobby().catch(() => undefined)
      const gameType = formatName(get().tables.find((t) => t.id === g.tableId)?.gameType ?? lastTable?.gameType ?? '')
      try {
        const { games } = await client.call<{ games: PlayedGame[] }>('recordAdd', { game: playedGame(g.gameId, end as GameEnd, result, { gameType, deck, hand: g.state.hand, story: g.story }) })
        set({ record: games })
      } catch {
        // the game is over either way, only its line on the record is missing
      }
    },

    async joinTable(tableId, deckText, password) {
      try {
        await client.call('joinTable', { tableId, deckText, password: password ?? '' })
        set({ lastTable: null })
        await get().refreshLobby()
      } catch (e) {
        fail(e)
      }
    },

    async addAi(tableId, deckText, aiType) {
      try {
        await client.call('addAi', { tableId, deckText, aiType })
        await get().refreshLobby()
      } catch (e) {
        fail(e)
      }
    },

    async watchTable(tableId, password = '') {
      opening('Opening the game…')
      try {
        await client.call('watchTable', { tableId, password })
      } catch (e) {
        fail(e)
      }
    },

    async startReplay(gameId) {
      opening('Opening the replay…')
      try {
        await client.call('replayInit', { gameId })
      } catch (e) {
        fail(e)
      }
    },

    async replayStep(step) {
      const game = get().game
      if (!game?.replay) return
      try {
        await client.call(`replay${step}`, { gameId: game.gameId })
      } catch (e) {
        fail(e)
      }
      if (step === 'Stop') get().leaveGame()
    },

    async replaySeek(to) {
      const game = get().game
      if (!game?.replay || to === game.replayAt) return
      const running = seekTo !== null
      seekTo = to
      updateGame(() => ({ replayAt: to }))
      // a jump still on its way takes the new place with it
      if (running && to > 0) return
      try {
        await client.call('replayStart', { gameId: game.gameId })
      } catch (e) {
        seekTo = null
        fail(e)
      }
    },

    async pointAt(id) {
      const { game, username, demo, remote } = get()
      if (!game) return
      const local = () => (updateGame(() => ({ pointed: { key: ++reactionKey, id, name: username } })), playKey('ping'))
      if (demo || remote || game.replay || game.watching) return local()
      // one too soon after the last is dropped, not explained
      await client.call('point', { gameId: game.gameId, id }).catch(() => undefined)
    },

    markMoment() {
      const g = get().game
      if (!g?.state || g.replay || g.watching) return
      const { turn, step } = g.state
      const fresh = addMark(g.gameId, { turn, step: step ?? '' })
      set({ notice: { text: fresh ? `Turn ${turn} is marked. The mark shows on the replay.` : 'This moment is marked already.', ok: true, at: Date.now() } })
    },

    async stopWatching() {
      const game = get().game
      if (game?.replay) return get().replayStep('Stop')
      if (game?.watching && !get().demo) {
        try {
          await client.call('gameWatchStop', { gameId: game.gameId })
        } catch {
          // the server may already have dropped the watcher
        }
      }
      get().leaveGame()
    },

    async concedeMatch() {
      const game = get().game
      if (!game || get().demo) return
      try {
        await client.call('matchQuit', { gameId: game.gameId })
      } catch (e) {
        fail(e)
      }
    },

    async sendRoomChat(message) {
      const chatId = get().roomChatId
      if (!chatId || !message.trim()) return
      const told = muteCommand(message)
      if (told) return set((s) => ({ roomChat: [...s.roomChat.slice(-299), ownLine(told)] }))
      try {
        await client.call('chatSend', { chatId, message })
      } catch (e) {
        fail(e)
      }
    },

    async answerRequest(request, action) {
      set((s) => ({ requests: s.requests.filter((r) => r !== request) }))
      if (!action) return
      const gameId = request.gameId || get().game?.gameId
      if (!gameId) return
      try {
        // the engine's own pop-ups carry the other player's id as the data of the answer
        await client.call('playerAction', { gameId, action, data: request.relatedUserId || null })
      } catch (e) {
        fail(e)
      }
    },

    async submitDeck(deck, final) {
      const request = get().deckRequest
      if (!request) return false
      try {
        await client.call(final ? 'deckSubmit' : 'deckSave', { tableId: request.tableId, ...deck })
        if (final) set({ deckRequest: null })
        return true
      } catch (e) {
        fail(e)
        return false
      }
    },

    async startMatch(tableId) {
      opening('Starting the game…')
      try {
        await client.call('startMatch', { tableId })
      } catch (e) {
        fail(e)
      }
    },

    leaveGame() {
      if (get().demo) {
        // the address keeps the demo's screen up, which would wait for a game that is gone
        location.hash = ''
        return get().endDemo()
      }
      set({ game: null, chat: [] })
      void get().refreshLobby()
    },

    async rejoinGame() {
      const game = get().game
      if (game && !game.replay && !get().demo) await joinGame(game.gameId, game.watching)
    },

    async toy(command, payload) {
      const game = get().game
      if (!game || game.watching || game.replay) return
      if (get().demo) {
        updateGame((g) => ({ toys: applyToy(g.toys ?? [], command, payload, g.state?.players.find((p) => p.you)?.name ?? get().username) }))
        return
      }
      try {
        await client.call(command, { gameId: game.gameId, ...payload })
      } catch (e) {
        fail(e)
      }
    },

    async sendChat(message) {
      if (get().demo) return
      const chatId = get().game?.chatId
      if (!chatId || !message.trim() || get().demo) return
      const told = muteCommand(message)
      if (told) return set((s) => ({ chat: [...s.chat.slice(-199), ownLine(told)] }))
      try {
        await client.call('chatSend', { chatId, message })
      } catch (e) {
        fail(e)
      }
    },

    async applyEngineSettings(settings) {
      useSettings.getState().setEngine(settings)
      if (get().demo || get().status !== 'open') return
      try {
        await client.call('setSettings', { settings })
      } catch (e) {
        fail(e)
      }
    },

    /** Shows a captured game without a server, for the demo route and for layout tests. */
    loadFixture(state, prompt, script) {
      demoSource = { state, prompt, script }
      demoEngine = new DemoEngine(state, prompt, script)
      const start = demoEngine.snapshot()
      const { username, demo } = get()
      if (!demo) demoAlone = !username
      set({
        demo: true,
        status: 'open',
        username: username || 'demo',
        error: null,
        chat: [],
        game: { gameId: 'demo', tableId: null, state: start.state, prompt: start.prompt, info: start.info, log: [], over: false, end: null, chatId: null, watching: false, replay: false },
      })
    },

    restartDemo() {
      if (demoSource) get().loadFixture(demoSource.state, demoSource.prompt, demoSource.script)
    },

    endDemo() {
      if (get().demo) set({ demo: false, game: null, chat: [], ...(demoAlone ? { status: 'idle', username: '' } : {}) })
    },

    demoChange(change, log = [], ask) {
      const g = get().game
      if (!get().demo || !g?.state) return
      const state = structuredClone(g.state)
      change(state)
      applyDemo({ state, prompt: ask === undefined ? g.prompt : (ask?.(state) ?? null), info: g.info, log, over: false, end: null })
    },

    answerBoolean: (value) => send('playerBoolean', { value }, true),
    answerUuid: async (value) => {
      // the engine forgets a hold at every priority prompt, and checks it right after a cast: while the menu's "Hold
      // priority" stays ticked, ask for it just before the click that casts or activates, on the same ordered socket
      const g = get().game
      if (g?.prompt?.type === 'GAME_SELECT' && value && useUi.getState().holdPriority && !g.watching) await send('playerAction', { action: 'HOLD_PRIORITY', data: null }, false)
      if (value) noteTarget(g?.state, g?.prompt, value)
      if (value && g?.prompt?.type === 'GAME_TARGET' && !g.watching) {
        const who = g.state?.players.some((p) => p.id === value)
        useFx.getState().push([{ kind: 'sign', what: 'target', ids: who ? [] : [value], ...(who && { playerId: value }) }])
      }
      // the defender picked for the first creature of a shift-clicked pile is reused for the rest
      const q = useUi.getState().attackQueue
      if (q && !q.defender && value && g?.prompt?.type === 'GAME_TARGET') useUi.setState({ attackQueue: { ...q, defender: value } })
      return send('playerUUID', { value }, true)
    },
    answerInteger: (value) => send('playerInteger', { value }, true),
    answerString: (value) => send('playerString', { value }, true),
    playerAction: (action, data, keepPrompt = false) => send('playerAction', { action, data: data ?? null }, !keepPrompt),
    payMana: (manaType) => send('playerMana', { playerId: get().game?.state?.myPlayerId, manaType }, true),
  }
})

// the e2e cheat scenarios read the game and call the server through the store, see e2e/cheats.ts
;(globalThis as unknown as { __xmageStore: typeof useStore }).__xmageStore = useStore
