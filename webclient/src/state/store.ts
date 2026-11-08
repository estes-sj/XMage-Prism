import { create } from 'zustand'
import { GatewayClient, type ConnectionStatus } from '../net/gateway'
import {
  isPromptType,
  type Chat,
  type DeckPreview,
  type Envelope,
  type Game,
  type GameEnd,
  type GameEvent,
  type Prompt,
  type ServerState,
  type Table,
  type TableEvent,
} from '../protocol/messages'

export interface GameSession {
  gameId: string
  /** the table this game was started from, when known */
  tableId: string | null
  state: Game | null
  prompt: Prompt | null
  /** the last informational message from the engine, e.g. "Alice casts Lightning Bolt" */
  info: string | null
  log: string[]
  /** true once the engine reports GAME_OVER */
  over: boolean
  end: GameEnd | null
  chatId: string | null
}

export interface CreateTableOptions {
  name: string
  gameType: string
  deckType: string
  deckText: string
  vsAi: boolean
  aiDeckText?: string
}

interface Store {
  status: ConnectionStatus
  error: string | null
  username: string
  serverState: ServerState | null
  tables: Table[]
  deckText: string
  deckPreview: DeckPreview | null
  game: GameSession | null
  chat: Chat[]

  connect: (url: string, username: string) => Promise<boolean>
  disconnect: () => void
  clearError: () => void
  setDeckText: (text: string) => void
  previewDeck: (text: string, deckType: string) => Promise<void>
  refreshLobby: () => Promise<void>
  createTable: (options: CreateTableOptions) => Promise<void>
  joinTable: (tableId: string, deckText: string) => Promise<void>
  addAi: (tableId: string, deckText: string) => Promise<void>
  startMatch: (tableId: string) => Promise<void>
  leaveGame: () => void
  sendChat: (message: string) => Promise<void>

  // answers to the engine's prompts
  answerBoolean: (value: boolean) => Promise<void>
  answerUuid: (value: string) => Promise<void>
  answerInteger: (value: number) => Promise<void>
  answerString: (value: string) => Promise<void>
  playerAction: (action: string) => Promise<void>
  payMana: (manaType: string) => Promise<void>
}

const DECK_KEY = 'xmage.deckText'
const WAITING = /(^|\s-\s)Waiting for /

function readDeck(): string {
  try {
    return localStorage.getItem(DECK_KEY) ?? ''
  } catch {
    return ''
  }
}

/** Engine messages carry a little HTML (font tags, entities); the UI shows plain text. */
export function plainText(message: string | null | undefined): string {
  if (!message) return ''
  return message
    .replace(/<br\s*\/?>|<\/p>|<\/div>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim()
}

export const useStore = create<Store>((set, get) => {
  const client = new GatewayClient(
    (envelope) => handleEnvelope(envelope),
    (status) => set({ status }),
  )

  const fail = (e: unknown) => set({ error: e instanceof Error ? e.message : String(e) })

  const updateGame = (patch: (g: GameSession) => Partial<GameSession>) =>
    set((s) => (s.game ? { game: { ...s.game, ...patch(s.game) } } : {}))

  function handleEnvelope(env: Envelope) {
    if (env.unmapped) return
    switch (env.type) {
      case 'START_GAME': {
        const e = env.payload as TableEvent
        set({
          game: {
            gameId: e.gameId,
            tableId: e.tableId,
            state: null,
            prompt: null,
            info: null,
            log: [],
            over: false,
            end: null,
            chatId: null,
          },
          chat: [],
        })
        void joinGame(e.gameId)
        return
      }
      case 'JOINED_TABLE':
        void get().refreshLobby()
        return
      case 'CHATMESSAGE':
      case 'SERVER_MESSAGE':
        set((s) => ({ chat: [...s.chat.slice(-199), env.payload as Chat] }))
        return
      case 'END_GAME_INFO':
        updateGame(() => ({ end: env.payload as GameEnd, over: true, prompt: null }))
        return
      case 'GAME_ERROR':
        fail(new Error(plainText((env.payload as GameEvent).message)))
        return
    }
    if (!env.type.startsWith('GAME_')) return
    const event = env.payload as GameEvent
    updateGame((g) => {
      const next: Partial<GameSession> = { state: event.game ?? g.state }
      if (isPromptType(env.type)) {
        next.prompt = { type: env.type, event }
      } else if (env.type === 'GAME_OVER') {
        next.over = true
        next.prompt = null
        next.info = plainText(event.message) || g.info
      } else if (env.type === 'GAME_UPDATE_AND_INFORM') {
        // public game events go to the log
        const text = plainText(event.message)
        if (WAITING.test(text)) {
          // "Precombat Main - Waiting for Bob" is a status line, not something that happened
          next.info = text
        } else if (text) {
          next.info = text
          next.log = [...g.log.slice(-99), text]
        }
      } else if (env.type === 'GAME_INFORM_PERSONAL') {
        // status for this player only ("Waiting for ..."), not part of the game record
        next.info = plainText(event.message) || g.info
      }
      return next
    })
  }

  async function joinGame(gameId: string) {
    try {
      await client.call('gameJoin', { gameId })
      const { chatId } = await client.call<{ chatId: string | null }>('chatFindByGame', { gameId })
      if (chatId) {
        await client.call('chatJoin', { chatId })
        updateGame(() => ({ chatId }))
      }
    } catch (e) {
      fail(e)
    }
  }

  /** Sends one answer to the engine and clears the prompt so it cannot be answered twice. */
  async function answer(type: string, extra: Record<string, unknown>) {
    const game = get().game
    if (!game) return
    updateGame(() => ({ prompt: null }))
    try {
      await client.call(type, { gameId: game.gameId, ...extra })
    } catch (e) {
      fail(e)
    }
  }

  return {
    status: 'idle',
    error: null,
    username: '',
    serverState: null,
    tables: [],
    deckText: readDeck(),
    deckPreview: null,
    game: null,
    chat: [],

    async connect(url, username) {
      try {
        await client.connect(url)
        const { connected } = await client.call<{ connected: boolean }>('connect', { username })
        if (!connected) {
          client.close()
          set({ error: 'The server refused this username' })
          return false
        }
        set({ username, error: null })
        const { state } = await client.call<{ state: ServerState }>('serverState')
        set({ serverState: state })
        await get().refreshLobby()
        return true
      } catch (e) {
        fail(e)
        return false
      }
    },

    disconnect() {
      client.close()
      set({ status: 'idle', game: null, tables: [], serverState: null, chat: [] })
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

    async refreshLobby() {
      try {
        const { tables } = await client.call<{ tables: Table[] }>('lobby')
        set({ tables })
      } catch {
        // polled in the background, a missed refresh is harmless
      }
    },

    async createTable(options) {
      try {
        await client.call('createTable', { ...options })
        await get().refreshLobby()
      } catch (e) {
        fail(e)
      }
    },

    async joinTable(tableId, deckText) {
      try {
        await client.call('joinTable', { tableId, deckText })
        await get().refreshLobby()
      } catch (e) {
        fail(e)
      }
    },

    async addAi(tableId, deckText) {
      try {
        await client.call('addAi', { tableId, deckText })
        await get().refreshLobby()
      } catch (e) {
        fail(e)
      }
    },

    async startMatch(tableId) {
      try {
        await client.call('startMatch', { tableId })
      } catch (e) {
        fail(e)
      }
    },

    leaveGame() {
      set({ game: null, chat: [] })
      void get().refreshLobby()
    },

    async sendChat(message) {
      const chatId = get().game?.chatId
      if (!chatId || !message.trim()) return
      try {
        await client.call('chatSend', { chatId, message })
      } catch (e) {
        fail(e)
      }
    },

    answerBoolean: (value) => answer('playerBoolean', { value }),
    answerUuid: (value) => answer('playerUUID', { value }),
    answerInteger: (value) => answer('playerInteger', { value }),
    answerString: (value) => answer('playerString', { value }),
    playerAction: (action) => answer('playerAction', { action }),
    payMana: (manaType) => {
      const playerId = get().game?.state?.myPlayerId
      return answer('playerMana', { playerId, manaType })
    },
  }
})
