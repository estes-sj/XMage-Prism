/** The engine's wording as a player would say it. The engine's own text stays the key for everything sent back. */

/** "Variant Magic - Commander" is "Commander" */
export const formatName = (deckType: string) => deckType.replace(/^(?:Variant Magic|Constructed|Limited) - /, '')

export const SKILL_WORDS = ['', 'gentle', 'easy', 'steady', 'steady', 'sharp', 'sharp', 'hard', 'hard', 'fierce', 'fierce']

/** The longest a computer of this kind thinks about one decision, in seconds, as the engine sets it; 0 for an outside bot, which keeps its own time. */
export const thinkSeconds = (kind: string, skill: number) => (kind === 'COMPUTER_MAD' ? skill : kind === 'COMPUTER_MONTE_CARLO' ? skill * 2 : 0)

/** "Worst case 4 seconds per decision, 12 when all 3 computers think in turn" */
export function thinkText(kind: string, skill: number, computers: number): string {
  const s = thinkSeconds(kind, skill)
  return s ? `Worst case ${s} second${s === 1 ? '' : 's'} per decision${computers > 1 ? `, ${s * computers} when all ${computers} computers think in turn` : ''}. Most take less.` : ''
}

/** the bar has one line: a pass is what both of these come down to */
export function promptText(message: string): string {
  if (/^play instants and activated abilities\.?$/i.test(message.trim())) return 'Respond or pass'
  return message
    .replace(/^Pick triggered ability \(goes to the stack first\)/, 'Order your triggered abilities')
    .replace(/\bChoose mode(?: \(selected (\d+) of (\d+), min (\d+)\))?/, (_, now?: string, most = '1', least?: string) => {
      const many = Number(most) > 20 ? 'any number' : least === most || !now ? most.replace(/^1$/, 'one') : least === '0' ? `up to ${most}` : `${least} to ${most}`
      return `Choose ${many}${Number(now) ? `, ${now} chosen` : ''}`
    })
    .replace(/ \(selected 0 of 1\)/, '') // the usual one, said by the words before it
    .replace(/\s*\[[0-9a-f]{3}\]/g, '') // the engine's short id of a card
}

/** "Precombat Main - Waiting for Bob" is "Waiting for Bob": the step is shown beside it, and on a phone it pushed the name off the line */
export const waitText = (info: string) => info.replace(/^.* - (?=Waiting for )/, '')

export const turnsText = (n: number) => `${n} ${n === 1 ? 'turn' : 'turns'}`

export interface MatchPlayer {
  name: string
  left: boolean
  wins: number | null
}

/** Who played and how it ended, from the engine's lists "Ann, Bob [quit]" and "Ann [1-0], Bob [0-1]". */
export function matchPlayers(players: string, result: string): MatchPlayer[] {
  const wins = new Map([...result.matchAll(/([^,[\]]+?)\s*\[(\d+)-[\d-]+\]/g)].map((m) => [m[1].trim(), Number(m[2])]))
  return players
    .split(/,\s*/)
    .filter(Boolean)
    .map((p) => {
      const name = p.replace(/\s*\[quit\]\s*/i, '').trim()
      return { name, left: /\[quit\]/i.test(p), wins: wins.get(name) ?? null }
    })
}

const list = (names: string[]) => (names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`)

/** One line for a finished match: "You beat Ann", "Ann beat you 2 to 1", "Ann and Bob drew". */
export function matchLine(all: MatchPlayer[], me: string): { text: string; outcome: 'won' | 'lost' | 'drew' | null } {
  const say = (p: MatchPlayer) => (p.name === me ? 'you' : p.name)
  const mine = all.find((p) => p.name === me)
  const best = Math.max(0, ...all.map((p) => p.wins ?? 0))
  const top = all.filter((p) => (p.wins ?? 0) === best)
  const up = (s: string) => s[0]?.toUpperCase() + s.slice(1)
  if (best === 0 || top.length !== 1) return { text: up(`${list(all.map(say))} drew`), outcome: mine ? 'drew' : null }
  const rest = all.filter((p) => p !== top[0])
  const second = Math.max(0, ...rest.map((p) => p.wins ?? 0))
  const score = best > 1 || second > 0 ? ` ${best} to ${second}` : ''
  return { text: up(`${say(top[0])} beat ${list(rest.map(say))}${score}`), outcome: mine ? (mine === top[0] ? 'won' : 'lost') : null }
}

const DOING: Record<string, string> = { Wait: 'Waiting for players', Match: 'In a match', Sideb: 'Sideboarding', Draft: 'Drafting', Const: 'Building a deck', Tourn: 'In a tournament', Watch: 'Watching' }
/** "Match: 2 Watch: 1" is "In a match (2), Watching" */
export const playerDoing = (info = '') =>
  [...info.matchAll(/(\w+): (\d+)/g)].map(([, what, n]) => (DOING[what] ?? what) + (n === '1' ? '' : ` (${n})`)).join(', ') || 'In the lobby'

const QUIT: Record<string, string> = { I: 'idle too long', T: 'ran out of time', Q: 'quit' }
/** "170 (T:1 Q:5)" is "Of 170 matches: 1 ran out of time, 5 quit" */
export const quitDetail = (history = '') => {
  const parts = [...history.matchAll(/([ITQ]):(\d+)/g)].map(([, k, n]) => `${n} ${QUIT[k]}`)
  return parts.length ? `Of ${parseInt(history)} matches: ${parts.join(', ')}` : undefined
}
