// What the server counted, see Metrics.java: node metrics.mjs <the metrics folder> [days, 30 by default]
//   docker cp <server>:/opt/xmage/saved/metrics /tmp/metrics && node Mage.Server.WebGateway/tools/metrics.mjs /tmp/metrics
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const [dir, last = '30'] = process.argv.slice(2)
if (!dir) throw new Error('node metrics.mjs <the metrics folder> [days]')
const lines = (f) => readFileSync(join(dir, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
const from = new Date(Date.now() - (Number(last) - 1) * 864e5).toISOString().slice(0, 10)
const recent = (l) => l.day >= from
const days = [...(existsSync(join(dir, 'days.jsonl')) ? lines('days.jsonl') : []), ...(existsSync(join(dir, 'today.json')) ? lines('today.json') : [])].filter(recent)
const games = readdirSync(dir).filter((f) => /^games-\d+\.jsonl$/.test(f)).sort().flatMap(lines).filter(recent)

const sum = (list, of) => list.reduce((n, x) => n + (of(x) ?? 0), 0)
const per = (a, b) => (b ? (a / b).toFixed(1) : '–')
const share = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : '–')
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? 0
const group = (list, key) => Object.entries(Object.groupBy(list, key)).sort((a, b) => b[1].length - a[1].length)
const total = (field) => days.reduce((all, d) => { for (const [k, n] of Object.entries(d[field] ?? {})) all[k] = (all[k] ?? 0) + n; return all }, {})

console.table(days.map((d) => ({
  day: d.day, accounts: d.accounts, guests: d.guests, new: d.newAccounts, 'peak online': d.mostOnline, 'avg online': per(d.onlineSum, d.looks),
  'peak tables': d.mostTables, 'avg tables': per(d.tablesSum, d.looks), games: d.finished, 'cut off': d.started - d.finished,
  'games per player': per(d.gamesOfPeople, d.playedAtLeast?.[1]), 'accounts 7 days': d.accounts7 ?? '', 'accounts 30 days': d.accounts30 ?? '',
})))
console.log('How near the server came to its limits. Memory: the most the heap held after a collection. Mad: decisions out of time, or cut short for memory.')
console.table(days.filter((d) => d.mostComputers !== undefined || d.refused || d.mad).map((d) => ({
  day: d.day, 'peak computers': d.mostComputers ?? 0, 'refused, computers': d.refused?.computers ?? 0, 'refused, games': d.refused?.games ?? 0,
  'peak memory %': d.mostMemory ?? '', 'peak processor %': d.mostProcessor ?? '', 'mad out of time': d.mad?.late ?? 0, 'mad cut for memory': d.mad?.memory ?? 0,
})))
const hours = {}
for (const d of days) for (const [h, n] of Object.entries(d.mostOnlineByHour ?? {})) hours[h] = Math.max(hours[h] ?? 0, n)
console.log('Most online at each hour (UTC):', hours)
console.log('Games in a day, players with at least so many:', total('playedAtLeast'))
console.log(`Came back after 1, 7, 30 days or more:`, total('back'), 'of new accounts:', sum(days, (d) => d.newAccounts))
console.log('Seen on (players a day):', total('uses'))
const byVersion = (field) => { // by version and kind
  const all = {}
  for (const d of days) for (const [v, of] of Object.entries(d[field] ?? {})) for (const [k, n] of Object.entries(of)) (all[v] ??= {})[k] = (all[v][k] ?? 0) + n
  return all
}
console.table(byVersion('health'))
console.table(byVersion('feedback'))
console.log('Songs skipped:', byVersion('skipped'))
console.table(group(games, (g) => `${g.format}, ${g.players} players, ${g.people} people`).map(([what, g]) => ({
  what, games: g.length, 'minutes (middle)': middle(g.map((x) => x.minutes)), 'turns (middle)': middle(g.map((x) => x.turns)),
  'first seat wins': share(g.filter((x) => x.firstKnown && x.seats[0]?.result === 'won').length, g.filter((x) => x.firstKnown).length),
  'somebody left': share(g.filter((x) => x.seats.some((s) => ['left', 'timeout', 'conceded'].includes(s.result))).length, g.length),
  'wait, seconds (middle)': middle(g.flatMap((x) => x.waitSeconds ?? [])) || '',
})))
console.table(group(games, (g) => g.room).map(([room, g]) => ({ 'room, or flat when nobody saw it': room, games: g.length, 'table moved on': g.filter((x) => x.roomChanges).length })))
const steps = (list) => list.slice(1).map((to, i) => `${list[i]} to ${to}`)
console.log('Tables that changed their room:', Object.fromEntries(group(games.flatMap((g) => steps([g.room.replace('random - ', ''), ...(g.roomChanges ?? [])])), (s) => s).map(([s, all]) => [s, all.length])))
console.log('Players who changed their background:', Object.fromEntries(group(games.flatMap((g) => g.seats.flatMap((s) => steps(s.background ?? []))), (s) => s).map(([s, all]) => [s, all.length])))
const seats = games.flatMap((g) => g.seats.map((s) => ({ ...s, players: g.players })))
console.table(group(seats.filter((s) => s.kind !== 'human'), (s) => `${s.kind}, skill ${s.skill}, ${s.players} players`).map(([bot, s]) => ({
  bot, games: s.length, won: share(s.filter((x) => x.result === 'won').length, s.length),
  'seconds a turn': per(sum(s, (x) => x.secondsPerTurn * x.ownTurns), sum(s, (x) => x.ownTurns)), 'slowest turn': Math.max(...s.map((x) => x.slowestTurn)),
})))
console.table(group(seats.filter((s) => s.commanders), (s) => s.commanders.join(' & ')).slice(0, 25).map(([commander, s]) => ({
  commander, games: s.length, won: share(s.filter((x) => x.result === 'won').length, s.length),
})))
