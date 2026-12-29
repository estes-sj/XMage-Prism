import type { Game, GameEvent } from './dto'

export * from './dto'

/**
 * The wire protocol version this client speaks. The gateway announces its own in `hello` and refuses a `connect`
 * from a client that declares another one. Additive changes (new optional fields, new message types) keep the number;
 * anything that changes the meaning of an existing message bumps it.
 */
export const PROTOCOL_VERSION = 1

/** Every message the server sends is wrapped in this envelope. */
export interface Envelope<T = unknown> {
  v: number
  seq: number
  type: string
  /** only on `reply` and `error`: the id of the command being answered */
  id?: string
  messageId?: number
  objectId?: string
  /** true when the gateway has no DTO for this callback yet; the client ignores these */
  unmapped?: boolean
  payload: T
}

/** The engine's `GAME_*` callbacks that ask the player for something. */
export const PROMPT_TYPES = [
  'GAME_ASK',
  'GAME_TARGET',
  'GAME_SELECT',
  'GAME_CHOOSE_ABILITY',
  'GAME_CHOOSE_PILE',
  'GAME_CHOOSE_CHOICE',
  'GAME_PLAY_MANA',
  'GAME_PLAY_XMANA',
  'GAME_GET_AMOUNT',
  'GAME_GET_MULTI_AMOUNT',
] as const

export type PromptType = (typeof PROMPT_TYPES)[number]

export function isPromptType(type: string): type is PromptType {
  return (PROMPT_TYPES as readonly string[]).includes(type)
}

export interface Prompt {
  type: PromptType
  event: GameEvent
}

/** Fields of the gateway's `serverState` reply that the client reads. */
export interface ServerState {
  gameTypes: { name: string; minPlayers: number; maxPlayers: number }[]
  deckTypes: string[]
  /** the kinds of player this server can seat, HUMAN, COMPUTER_MAD and, when its plugin is installed, COMPUTER_MONTE_CARLO */
  playerTypes?: string[]
  /** the outside bots (such as Oxide) free for a new table, each name as often as it has seats free; a 'BOT:Oxide' seat invites one */
  bots?: string[]
  /** computer players at all tables, outside bots among them, and the most the server seats; not known on another server */
  computers?: { used: number; limit: number }
}

export type { Game }
