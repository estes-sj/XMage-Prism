import type { SeatOptions } from '../state/store'

type Seat = string | SeatOptions

const kindOf = (s: Seat) => (typeof s === 'string' ? s : s.type)

/** "BOT:OxideV2" is Oxide 2 */
export const botName = (kind: string) => kind.replace('BOT:', '').replace(/V(\d)$/, ' $1')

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
