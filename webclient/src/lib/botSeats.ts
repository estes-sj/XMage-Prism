import type { RoomUser } from '../protocol/dto'
import type { SeatOptions } from '../state/store'

type Seat = string | SeatOptions

const kindOf = (s: Seat) => (typeof s === 'string' ? s : s.type)

/** "BOT:OxideV2" is Oxide 2 */
export const botName = (kind: string) => kind.replace('BOT:', '').replace(/V(\d)$/, ' $1')

/** A line of the players online; `bot` for an outside bot, whose seats share one line. */
export type OnlineRow = RoomUser & { bot?: { name: string; seats: number; free: number } }

/** Oxide_bot, Oxide2_bot, Oxide3_bot are one bot with three seats (the gateway's BotRegistry gives the names), so one line. */
export function oneLinePerBot(users: RoomUser[]): OnlineRow[] {
  const bots = users.filter((u) => /_bot$/i.test(u.name)).map((u) => u.name.slice(0, -4))
  // the 2 of OxideV2 is its version, a digit after that is the seat
  const kindOf = (base: string) => (/V\d\d$/.test(base) || (/\d$/.test(base) && bots.includes(base.slice(0, -1))) ? base.slice(0, -1) : base)
  const lines = new Map<string, OnlineRow>()
  for (const u of users) {
    const isBot = /_bot$/i.test(u.name)
    const kind = isBot ? kindOf(u.name.slice(0, -4)) : ''
    // a slash is in no name: a bot never shares the key of a person
    const key = isBot ? `bot/${kind}` : u.name
    const free = /\w+: \d/.test(u.infoGames) ? 0 : 1
    const line = lines.get(key)
    if (!line?.bot) lines.set(key, isBot ? { ...u, bot: { name: botName(kind), seats: 1, free } } : u)
    else {
      const [a, b] = [parseInt(line.matchHistory) || 0, parseInt(u.matchHistory) || 0]
      lines.set(key, {
        ...line,
        matchHistory: String(a + b),
        matchQuitRatio: a + b ? Math.round((a * line.matchQuitRatio + b * u.matchQuitRatio) / (a + b)) : 0,
        bot: { ...line.bot, seats: line.bot.seats + 1, free: line.bot.free + free },
      })
    }
  }
  return [...lines.values()]
}

/** The seats with the computer in place of each outside bot that is not free, and the question to ask first; no question when all are free. */
export function seatsNow(seats: Seat[], free: string[]): { seats: Seat[]; question: string | null } {
  const left = free.map((b) => `BOT:${b}`)
  const short = new Set<string>()
  const sit = new Map<string, number>()
  let computers = 0
  const now = seats.map((s) => {
    const kind = kindOf(s)
    if (kind.startsWith('BOT:')) {
      const at = left.indexOf(kind)
      if (at >= 0) {
        left.splice(at, 1)
        sit.set(kind, (sit.get(kind) ?? 0) + 1)
        return s
      }
      short.add(kind)
    } else if (kind === 'HUMAN') return s
    computers++
    return !kind.startsWith('BOT:') ? s : typeof s === 'string' ? 'COMPUTER_MAD' : { ...s, type: 'COMPUTER_MAD' }
  })
  if (!short.size) return { seats, question: null }
  const why = [...short].map((k) => {
    const n = sit.get(k) ?? 0
    return n ? `Only ${n} ${botName(k)} ${n === 1 ? 'is' : 'are'} free right now.` : `No ${botName(k)} is free right now.`
  })
  const table = [...[...sit].map(([k, n]) => `${n} ${botName(k)}`), `${computers} ${computers === 1 ? 'computer' : 'computers'}`]
  return { seats: now, question: `${why.join(' ')} Play with ${table.join(' and ')} instead?` }
}

/** A person can sit down: a seat kept for a computer stands empty for the moments until it comes. */
export const seatOpen = (table: { state: string; seats: { name: string; playerType: string }[] }) => table.state === 'WAITING' && table.seats.some((s) => !s.name && !s.playerType.startsWith('COMPUTER'))
