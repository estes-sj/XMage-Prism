import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useStore } from '../state/store'
import { ARENAS } from '../lib/looks'
import { FINALES, SONGS } from '../lib/sound/bard'
import { flat } from '../lib/pageFacts'
import { DEFAULT_ENGINE, DEFAULT_UI } from '../lib/useSettings'
import { PROMPTS } from '../lib/prompts'
import { addDays, answers, axisTop, calendar, counts, gameTypes, hourly, releases, settings, type Day, type Ending, type FormatDays, type Peak, type Point } from './analyticsPoints'
import '../styles/analytics.css'

interface Data {
  player?: Player
  /** the most computer players the server seats */
  limit: number
  /** at the server's last look, at most half a minute ago */
  gamesNow: number
  /** the oldest day there is anything of, and the first one the server counted itself */
  first: string
  counted: string
  days: Day[]
  /** finished games by version, whichever is picked */
  versions: Record<string, number>
  /** "random - tavern" came up by chance, "tavern" was chosen by the host; `left`: games whose table moved to another room */
  rooms: { room: string; games: number; left: number; movedTo: Record<string, number>; versions: Record<string, number> }[]
  /** `minutes` is the typical length of the completed ones, `minutesCutShort` of the others, `cutShort` how those ended */
  formats: { format: string; games: number; completed: number; minutes: number; minutesCutShort: number; cutShort: Record<string, number> }[]
  /** completed games by day */
  completed: Record<string, number>
  formatDays: FormatDays
  bots: { kind: string; skill: number; games: number; won: number; secondsPerTurn: number; slowestTurn: number }[]
  commanders: { name: string; games: number; won: number }[]
  /** every person in every game counts once; `games`: those with at least one of them, `app`: from the home screen */
  devices: { device: string; players: number; app: number; games: number }[]
  browsers: { browser: string; system: string; device: string; players: number }[]
  /** games of several people, as "Computer ×2, Phone" */
  together: { mix: string; games: number }[]
  /** people in games whose page did not tell */
  devicesUnknown: number
  /** people in games by day and device */
  deviceDays: Record<string, Record<string, number>>
  views: { view: string; players: number; computers: number }[]
  viewsUnknown: number
  /** the same by the board they saw */
  viewDays: Record<string, Record<string, number>>
  /** the other XMage servers the sign-in page offers */
  servers: string[]
  /** people by finished games, in the time shown and ever: the first 100 of `recentCount` and `everCount` */
  players: { registered: number; guests: number; /** by the day of their first finished match */ newGuests: Record<string, number>; /** made before new ones were counted: by their first match */ oldAccounts: Record<string, number>; recentCount: number; everCount: number; found: Played[]; onSite: { name: string; minutes: number; last: string }[] } & Record<'recent' | 'recentLongest' | 'ever' | 'everLongest', Played[]>
}
interface Sum {
  games: number
  won: number
}
/** everything about one player, out of the match results */
interface Player {
  name: string
  registered: boolean
  matchCount: number
  /** matches they left or timed out of */
  quit?: number
  formats?: Record<string, Sum>
  against?: Partial<Record<'people' | 'computers', Sum>>
  days?: Record<string, Sum>
  met: { name: string; games: number }[]
  /** the newest first, not all when `matchCount` is higher */
  matches: { end: number; format: string; deckType: string; games: number; won: number; draws: number; left: boolean; timeout: boolean; minutes?: number; commander?: string; others: { name: string; human: boolean; won: number; commander?: string }[] }[]
}
interface Played {
  name: string
  registered: boolean
  games: number
  won: number
  /** at tables whose match is over */
  minutes: number
  /** of a player looked up: the days of the first and last match, and the games of each type */
  first?: string
  last?: string
  formats?: Record<string, number>
  /** accounts only: the days of the first and last visit, and the minutes signed in */
  visits?: { first?: string; last?: string; minutes?: number }
}

const RANGES = [
  [1, '1 day'],
  [7, '7 days'],
  [30, '30 days'],
  [90, '90 days'],
] as const
const DEVICES = ['Computer', 'Phone', 'Tablet']
const VIEWS = ['2D', '3D', 'Both']
const share = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : '–')
const sum = (days: Day[], of: (d: Day) => number | undefined) => days.reduce((n, d) => n + (of(d) ?? 0), 0)
const refused = (d: Day) => (d.refused?.computers ?? 0) + (d.refused?.games ?? 0)
const cut = (d: Day) => (d.mad?.late ?? 0) + (d.mad?.memory ?? 0)

/** "tavern", "random - tavern" and "flat - nebula" with the names from the settings */
const roomName = (id: string) => {
  const [, how, room] = /^(?:(random|flat) - )?(.*)$/.exec(id)!
  const name = ARENAS.find((a) => a.id === room)?.name ?? room
  return how ? `${how === 'flat' ? 'Flat' : 'Random'} - ${name}` : name
}
/** a song's title and room by its file's name */
const TRACKS = Object.fromEntries([SONGS, FINALES].flatMap((rooms) => Object.entries(rooms).flatMap(([room, list]) => list.map((t) => [t.file.slice('/music/'.length, -'.mp3'.length), { title: t.title, room }]))))
const ENDS: Record<string, string> = { conceded: 'conceded', left: 'left or timed out', stopped: 'stopped' }
const time = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`)

const USUAL = flat({ ...DEFAULT_UI, ...DEFAULT_ENGINE })
/** what they start as depends on the device, see DESKTOP in useSettings */
const BY_DEVICE = ['rowSharing', 'artifactRow', 'roomSongs']
/** "stops.yourTurn.endOfTurn" as "Stops: your turn: end of turn" */
const settingName = (key: string) => {
  const words = key.replace(/\./g, ': ').replace(/([a-z])([A-Z0-9])/g, '$1 $2').toLowerCase()
  return words[0].toUpperCase() + words.slice(1)
}
const settingValue = (value: string) => ({ true: 'on', false: 'off' })[value] ?? value
const byVersion = (a: string, b: string) => b.localeCompare(a, undefined, { numeric: true })

/** What the server counted, for the names in FEEDBACK_NAMES: how many play, what they play, and how full the server is. */
export default function Analytics() {
  const rpc = useStore((s) => s.rpc)
  const [range, setRange] = useState<number>(7)
  /** the last day shown, empty for today */
  const [until, setUntil] = useState('')
  const [version, setVersion] = useState('')
  const [order, setOrder] = useState<'' | 'Longest'>('')
  const [find, setFind] = useState('')
  const [player, setPlayer] = useState('')
  const [ended, setEnded] = useState<Ending[]>(['completed', 'cutShort', 'unknown'])
  const [data, setData] = useState<Data | null>(null)
  const [problem, setProblem] = useState('')
  useEffect(() => {
    let current = true // a slow answer for the range before must not replace this one
    const load = () =>
      void rpc<Data>('analytics', { days: range, until, version, find, player }).then(
        (d) => current && (setData(d), setProblem('')),
        (e: unknown) => current && setProblem(e instanceof Error ? e.message : String(e)),
      )
    load()
    const timer = setInterval(load, 60_000)
    return () => {
      current = false
      clearInterval(timer)
    }
  }, [rpc, range, until, version, find, player])
  const days = data?.days ?? []
  const byHour = range <= 7
  const today = new Date().toISOString().slice(0, 10)
  const end = until || today
  const start = addDays(end, 1 - range)
  const goTo = (day: string) => setUntil(day >= today ? '' : day)
  const date = (day: string) => new Date(day).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
  const shown = start === end ? date(end) : `${date(start)} to ${date(end)}`
  const begun = releases(days)
  const versions = Object.keys(data?.versions ?? {}).sort(byVersion)
  // a filter leaves one column of games, which the table has already
  const columns = version ? [] : versions.slice(0, 5)
  const skips = counts(days, 'skipped', version)
  const skipped = skips.reduce((n, [, times]) => n + times, 0)
  // until December 28, 2026 a random room was counted without its name
  const rooms = data?.rooms.filter((r) => r.room !== 'random') ?? []
  const unnamed = data?.rooms.find((r) => r.room === 'random')?.games ?? 0
  const completed = sum(days, (d) => data?.completed[d.day])
  const changes = settings(days, version)
  const onDevices = data?.devices.reduce((n, d) => n + d.players, 0) ?? 0
  const inViews = data?.views.reduce((n, v) => n + v.players, 0) ?? 0
  const viewsOnComputers = data?.views.reduce((n, v) => n + v.computers, 0) ?? 0
  const feedback = counts(days, 'feedback', version)
  const peak = (field: Peak): Point[] => (byHour ? hourly(days, field) : days.map((d) => ({ at: new Date(d.day), value: d[field] ?? 0, release: begun[d.day] })))
  const most = (field: Peak) => Math.max(0, ...days.map((d) => d[field] ?? 0))
  const chart = { byHour }
  // counted since version 0.10.3
  const gamesKnown = days.some((d) => d.mostGames !== undefined)
  // match results are older than the count of days, so these two charts begin earlier than the others
  const open = (name: string) => (
    <button className="link" onClick={() => setPlayer(name)}>
      {name}
    </button>
  )
  const { newGuests = {}, oldAccounts = {} } = data?.players ?? {}
  const formatDays = data?.formatDays ?? {}
  const dates = data ? calendar(start > data.first ? start : data.first, end) : []
  const types = gameTypes(dates, formatDays, ended)
  const older = Object.values(formatDays).some((of) => Object.values(of).some((n) => n.unknown))
  const hasOld = Object.keys(oldAccounts).length > 0
  // the ones on offer now, and any that people used before
  const servers = ['This server', ...new Set([...(data?.servers ?? []), ...days.flatMap((d) => Object.keys(d.elsewhere ?? {}))])]
  const onServers = (d?: Day) => servers.map((name, i) => (i ? (d?.elsewhere?.[name] ?? 0) : (d?.accounts ?? 0) + (d?.guests ?? 0)))
  const stacked = (parts: number[][]): Point[] => dates.map((day, i) => ({ at: new Date(day), value: parts[i].reduce((a, b) => a + b, 0), parts: parts[i], release: begun[day] }))
  return (
    <div className="gallery analytics" data-testid="analytics">
      <header className="gallery-head">
        <h1 className="wordmark">Analytics</h1>
        <a href="#/">Back to the lobby</a>
      </header>
      <div className="an-ranges" role="group" aria-label="Time shown">
        {RANGES.map(([n, label]) => (
          <button key={n} className={n === range ? 'primary' : ''} aria-pressed={n === range} onClick={() => setRange(n)}>
            {label}
          </button>
        ))}
        <button onClick={() => goTo(addDays(end, -range))} disabled={!data || start <= data.first}>‹ Earlier</button>
        <label>
          Until
          <input type="date" value={end} min={data?.first} max={today} onChange={(e) => goTo(e.target.value || today)} />
        </label>
        <button onClick={() => goTo(addDays(end, range))} disabled={!until}>Later ›</button>
        {until && <button onClick={() => setUntil('')}>Back to today</button>}
      </div>
      <p className="muted" data-testid="an-shown">{shown}{data && start < data.counted && `. People online, computers, memory, tables, rooms and songs are only known since ${date(data.counted)}`}</p>
      {problem && <p className="bad" role="alert">{problem}</p>}
      {data && (
        <>
          {days.length > 0 && <div className="an-tiles">
            <Tile label="Online at the peak" value={most('mostOnline')} />
            <Tile label="Games running now" value={data.gamesNow} />
            <Tile label="Most games at once" value={gamesKnown ? most('mostGames') : '–'} />
            <Tile label="Games completed" value={`${completed} of ${sum(days, (d) => d.finished)}`} />
            <Tile label="New accounts" value={sum(days, (d) => d.newAccounts)} />
            <Tile label="Feedback sent" value={counts(days, 'feedback').reduce((n, [, k]) => n + k, 0)} />
            <Tile label="Computers at the peak" value={`${most('mostComputers')} of ${data.limit}`} />
            <Tile label="Tables refused" value={sum(days, refused)} bad={sum(days, refused) > 0} />
            <Tile label="Mad's decisions cut short" value={sum(days, cut)} bad={sum(days, cut) > 0} />
          </div>}
          <div className="an-charts">
            {days.length > 0 && <>
            <Chart title="People online" points={peak('mostOnline')} {...chart} />
            {gamesKnown && <Chart title="Games at once" points={peak('mostGames')} {...chart} />}
            <Chart title="Open tables" points={peak('mostTables')} {...chart} />
            <Chart title="Computer players" points={peak('mostComputers')} limit={data.limit} {...chart} />
            <Chart title="Memory in use after a clean-up" points={peak('mostMemory')} unit="%" {...chart} />
            <Chart title="Processor" points={peak('mostProcessor')} unit="%" {...chart} />
            </>}
            {days.length > 0 && <Chart title="Unique visitors by day" series={['Registered', 'Guests']} points={days.map((d) => ({ at: new Date(d.day), value: (d.accounts ?? 0) + (d.guests ?? 0), parts: [d.accounts ?? 0, d.guests ?? 0], release: begun[d.day] }))} byHour={false} />}
            {days.length > 0 && servers.length > 1 && <Chart title="Unique visitors by server" series={servers} points={stacked(dates.map((day) => onServers(days.find((d) => d.day === day))))} byHour={false} />}
            <Chart title="New players" series={['Accounts', 'Guests', ...(hasOld ? ['Older accounts, by first match'] : [])]} points={stacked(dates.map((day) => [days.find((d) => d.day === day)?.newAccounts ?? 0, newGuests[day] ?? 0, ...(hasOld ? [oldAccounts[day] ?? 0] : [])]))} byHour={false} />
            <Chart title="Games by type" series={types.series} points={stacked(types.parts)} byHour={false}>
              {([['completed', 'Completed'], ['cutShort', 'Not completed'], ...(older ? [['unknown', 'Older, ending not known']] : [])] as [Ending, string][]).map(([key, label]) => (
                <label key={key}>
                  <input type="checkbox" checked={ended.includes(key)} onChange={(e) => setEnded(e.target.checked ? [...ended, key] : ended.filter((k) => k !== key))} />
                  {label}
                </label>
              ))}
            </Chart>
            {Object.keys(data.deviceDays).length > 0 && <Chart title="Players in games by device" series={DEVICES} points={stacked(dates.map((day) => DEVICES.map((d) => data.deviceDays[day]?.[d] ?? 0)))} byHour={false} />}
            {Object.keys(data.viewDays).length > 0 && <Chart title="Players in games, 2D or 3D" series={VIEWS} points={stacked(dates.map((day) => VIEWS.map((v) => data.viewDays[day]?.[v] ?? 0)))} byHour={false} />}
          </div>
          <p className="muted">Each column is the most seen in that {byHour ? 'hour' : 'day'}. Days run from midnight to midnight UTC. Games at once are counted since version 0.10.3; open tables also count those that wait for players. Players in games, by device and by 2D or 3D, count every person in every finished game, so a game of three people counts three times. A gold line marks the first day of a new version. A unique visitor is a name that signed in, once a day however often it came back; the same person on three days is in three columns and three times in the sum, and a guest under another name is another visitor. By server, this server’s visitors stand beside the people who signed in on another XMage server from this page; those are in no other number here and are counted since version 0.10.3. Unique visitors, new players and games by type are always by day: a new guest is a name without an account that finished its first match that day. What is older than these counts comes from the match results since November 23, 2026: they do not tell how a game ended or when an account was made. The numbers beside the colors are for the whole time shown, or for the day under the pointer.</p>
          <h2>Players</h2>
          <div className="an-tiles">
            <Tile label="Registered players" value={data.players.registered} />
            <Tile label="Guests who played" value={data.players.guests} />
          </div>
          <form
            className="an-version"
            onSubmit={(e) => {
              e.preventDefault()
              setFind(String(new FormData(e.currentTarget).get('find')).trim())
            }}
          >
            <input type="search" name="find" placeholder="Name, or a part of it" aria-label="Look up a player" maxLength={40} />
            <button type="submit">Look up</button>
          </form>
          {player && data.player?.name.toLowerCase() === player.toLowerCase() && <OnePlayer key={player} player={data.player} open={open} onClose={() => setPlayer('')} />}
          {find && !data.players.found.length && <p className="muted">No account and no player of a finished match has “{find}” in the name.</p>}
          <Table
            title="Players found"
            note="Pick a name for the match history and win rates. At most 20 players, the most games first. Days are in UTC. Visits are kept for accounts only: the day it was made since December 28, 2026, the time on the site since version 0.10.1."
            head={['Player', 'Account', 'Games', 'Won', 'Time in matches', 'First match', 'Last match', 'Account made', 'Last visit', 'Time on site', 'Game types']}
            rows={data.players.found.map((p) => [open(p.name), p.registered ? 'Registered' : 'Guest', p.games, share(p.won, p.games), time(p.minutes), p.first ?? '–', p.last ?? '–', p.visits?.first ?? '–', p.visits?.last ?? '–', p.visits?.minutes === undefined ? '–' : time(Math.floor(p.visits.minutes)), Object.entries(p.formats ?? {}).sort((a, b) => b[1] - a[1]).map(([f, n]) => `${f} ×${n}`).join(', ') || '–'])}
          />
          <label className="an-version">
            Rank players by
            <select value={order} onChange={(e) => setOrder(e.target.value as typeof order)}>
              <option value="">Games</option>
              <option value="Longest">Time in matches</option>
            </select>
          </label>
          <div className="an-tables">
            <Table title={`Top players, ${shown}`} {...ranking(data.players[`recent${order}`], data.players.recentCount, open)} />
            <Table title="Top players, all time" {...ranking(data.players[`ever${order}`], data.players.everCount, open)} />
            <Table title="Most time on the site" note="Accounts only, counted since version 0.10.1 while signed in, also when the page only stands open." head={['Player', 'Time on site', 'Last visit']} rows={data.players.onSite.map((p, i) => [<>{i + 1}. {open(p.name)}</>, time(p.minutes), p.last || '–'])} />
          </div>
          <label className="an-version">
            Version for the tables below
            <select value={version} onChange={(e) => setVersion(e.target.value)} data-testid="an-version">
              <option value="">All versions</option>
              {versions.map((v) => <option key={v} value={v}>{v} ({data.versions[v]} games)</option>)}
            </select>
          </label>
          <div className="an-tables">
            <Table
              title="Game types"
              note="Completed: a person stayed to the end and somebody was beaten. Not completed: everyone else conceded or left, also when the computers played on alone, or the game stopped without an end."
              head={['Game type', 'Games', 'Completed', 'Typical length', 'Not completed', 'Typical length of those', 'How those ended']}
              rows={data.formats.map((f) => [f.format, f.games, `${f.completed} (${share(f.completed, f.games)})`, f.completed ? `${f.minutes} min` : '–', f.games - f.completed, f.games > f.completed ? `${f.minutesCutShort} min` : '–', Object.entries(f.cutShort).map(([end, n]) => `${n} ${ENDS[end] ?? end}`).join(', ') || '–'])}
            />
            <Table
              title="What people play on"
              note={`Every person in every finished game counts, with what they joined it on.${data.devicesUnknown ? ` Left out: ${data.devicesUnknown} from before version 0.10.3 or with an old page.` : ''}`}
              head={['Device', 'Players', 'Share', 'Games with one', 'As an app']}
              rows={data.devices.map((d) => [d.device, d.players, share(d.players, onDevices), d.games, share(d.app, d.players)])}
            />
            <Table
              title="2D or 3D"
              note={`Counted the same way, by the board on the screen for 3 seconds or more. Both: switched during the game. Phones have no 3D table, so computers have a share of their own.${data.viewsUnknown ? ` Left out: ${data.viewsUnknown} from before version 0.10.3, with an old page, or gone too soon.` : ''}`}
              head={['Board', 'Players', 'Share', 'On computers', 'Share there']}
              rows={data.views.map((v) => [v.view, v.players, share(v.players, inViews), v.computers, share(v.computers, viewsOnComputers)])}
            />
            <Table title="Browsers" note="Counted the same way." head={['Browser', 'System', 'Device', 'Players', 'Share']} rows={data.browsers.map((b) => [b.browser, b.system, b.device, b.players, share(b.players, onDevices)])} />
            <Table title="Devices at one table" note="Games with more than one person, where everybody’s device is known." head={['Together', 'Games']} rows={data.together.map((t) => [t.mix, t.games])} />
            <Table title="Computer players" head={['Bot', 'Skill', 'Games', 'Won', 'Seconds a turn', 'Slowest turn']} rows={data.bots.map((b) => [b.kind, b.skill, b.games, share(b.won, b.games), b.secondsPerTurn, `${b.slowestTurn} s`])} note="A turn's time leaves out the wait for a person's answer. Version 0.10.0 still counted that wait, and showed mad's skill as a third of the real one." />
            <Table
              title="Rooms"
              note={`“Random” came up by chance, the others were chosen by the host. “Flat” means nobody saw the room.${unnamed ? ` Left out: ${unnamed} older ${unnamed === 1 ? 'game' : 'games'} in a random room, counted before its name was kept.` : ''}`}
              head={['Room', 'Games', 'Moved away', 'Moved to', ...columns.map((v) => `Share in ${v}`)]}
              rows={rooms.map((r) => [roomName(r.room), r.games, r.left, Object.entries(r.movedTo).map(([to, n]) => roomName(to) + (n > 1 ? ` ×${n}` : '')).join(', ') || '–', ...columns.map((v) => share(r.versions[v] ?? 0, rooms.reduce((n, x) => n + (x.versions[v] ?? 0), 0)))])}
            />
            <Table title="Songs skipped" note={`${skipped} in all, each under the room it belongs to. Skips count at once, rooms when a game ends.`} head={['Song', 'Room', 'Skipped']} rows={skips.slice(0, 15).map(([song, n]) => [TRACKS[song]?.title ?? song, TRACKS[song] ? roomName(TRACKS[song].room) : '–', n])} />
            <Table title="Feedback" head={['Kind', 'Sent']} rows={feedback} />
            <Table
              title="Settings people changed"
              note={`Out of ${changes.told} ${changes.told === 1 ? 'player' : 'players'}, each counted once a day as they sign in. After a default changes, whoever had changed any setting before keeps the old one and counts here.`}
              head={['Setting', 'Default', 'Changed by', 'Share', 'Changed to']}
              rows={changes.list.map((s) => [settingName(s.key), BY_DEVICE.includes(s.key) ? 'by device' : settingValue(USUAL[s.key] ?? '–'), s.changed, share(s.changed, changes.told), s.values.slice(0, 4).map(([v, n]) => settingValue(v) + (s.values.length > 1 ? ` ×${n}` : '')).join(', ') + (s.values.length > 4 ? ', …' : '')])}
            />
            <Table
              title="Questions the page asked"
              note="Each player is asked once, in each browser for a guest. Closed: with the × or Esc, which counts as no. Example: turned it on to look at it first."
              head={['Question', 'Answers', 'Answered']}
              rows={answers(days, version).map((q) => [PROMPTS[q.prompt as keyof typeof PROMPTS] ?? q.prompt, q.total, q.given.map(([word, n]) => `${word} ×${n} (${share(n, q.total)})`).join(', ')])}
            />
            <Table title="Commanders people played" head={['Commander', 'Games', 'Won']} rows={data.commanders.map((c) => [c.name, c.games, share(c.won, c.games)])} />
          </div>
          <Table
            title="Day by day"
            head={['Day', 'Version', 'Peak online', 'Accounts', 'Guests', 'Other servers', 'New accounts', 'New guests', 'Games', 'Completed', 'Peak tables', 'Peak games', 'Peak computers', 'Memory', 'Processor', 'Refused', 'Mad: time', 'Mad: memory', 'Page errors', 'Songs skipped', 'Feedback']}
            rows={[...days].reverse().map((d) => [
              d.day, d.version ?? '–', d.mostOnline ?? 0, d.accounts ?? 0, d.guests ?? 0, onServers(d).slice(1).reduce((n, k) => n + k, 0), d.newAccounts ?? 0, newGuests[d.day] ?? 0, d.finished ?? 0, data.completed[d.day] ?? 0, d.mostTables ?? 0, d.mostGames ?? '–', d.mostComputers ?? '–',
              d.mostMemory === undefined ? '–' : `${d.mostMemory}%`, d.mostProcessor === undefined ? '–' : `${d.mostProcessor}%`, refused(d), d.mad?.late ?? 0, d.mad?.memory ?? 0,
              Object.values(d.health ?? {}).reduce((n, v) => n + (v.pageErrors ?? 0), 0), ...(['skipped', 'feedback'] as const).map((f) => counts([d], f).reduce((n, [, k]) => n + k, 0)),
            ])}
          />
        </>
      )}
    </div>
  )
}

/** "Bob won 1, 3 computers won 0" */
const opponents = (others: Player['matches'][number]['others']) => {
  const bots = others.filter((o) => !o.human)
  const won = bots.reduce((n, o) => n + o.won, 0)
  return [...others.filter((o) => o.human).map((o) => `${o.name}${o.commander ? ` (${o.commander})` : ''} won ${o.won}`), ...(bots.length ? [`${bots.length} ${bots.length === 1 ? 'computer' : 'computers'} won ${won}`] : [])].join(', ') || '–'
}

/** One player: how often they win, whom they meet, and every match. */
function OnePlayer({ player: p, open, onClose }: { player: Player; open: (name: string) => ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'nearest' }) // new browsers return a promise, which React would take for a clean-up
  }, [])
  const all = Object.values(p.formats ?? {}).reduce((a, b) => ({ games: a.games + b.games, won: a.won + b.won }), { games: 0, won: 0 })
  const rate = (s?: Sum) => (s ? `${share(s.won, s.games)} of ${s.games}` : '–')
  const commanders = new Map<string, Sum>()
  for (const m of p.matches) if (m.commander) commanders.set(m.commander, { games: (commanders.get(m.commander)?.games ?? 0) + m.games, won: (commanders.get(m.commander)?.won ?? 0) + m.won })
  const played = Object.keys(p.days ?? {}).sort()
  const last = played[played.length - 1]
  const dates = last ? calendar(played[0] > addDays(last, -89) ? played[0] : addDays(last, -89), last) : []
  return (
    <section className="an-player" ref={ref} aria-label={p.name} data-testid="an-player">
      <header>
        <h2>{p.name}</h2>
        <span className="muted">{p.registered ? 'Registered' : 'Guest'}</span>
        <button onClick={onClose}>Close</button>
      </header>
      {!p.matchCount && <p className="muted">No finished match yet.</p>}
      {p.matchCount > 0 && (
        <>
          <div className="an-tiles">
            <Tile label="Games won" value={rate(all)} />
            <Tile label="With other people" value={rate(p.against?.people)} />
            <Tile label="Only against computers" value={rate(p.against?.computers)} />
            <Tile label="Matches left or timed out" value={`${p.quit ?? 0} of ${p.matchCount}`} />
          </div>
          <Chart title="Games by day" series={['Won', 'Not won']} byHour={false} points={dates.map((day) => ({ at: new Date(day), value: p.days?.[day]?.games ?? 0, parts: [p.days?.[day]?.won ?? 0, (p.days?.[day]?.games ?? 0) - (p.days?.[day]?.won ?? 0)] }))} />
          <div className="an-tables">
            <Table title="Win rate by game type" note="With four players, one game in four is average." head={['Game type', 'Games', 'Won', 'Win rate']} rows={Object.entries(p.formats ?? {}).sort((a, b) => b[1].games - a[1].games).map(([f, s]) => [f, s.games, s.won, share(s.won, s.games)])} />
            <Table title="Win rate by commander" head={['Commander', 'Games', 'Won', 'Win rate']} rows={[...commanders].sort((a, b) => b[1].games - a[1].games).map(([c, s]) => [c, s.games, s.won, share(s.won, s.games)])} />
            <Table title="People met" head={['Player', 'Games together']} rows={p.met.map((m) => [open(m.name), m.games])} />
          </div>
          <Table
            title="Match history"
            note={`${p.matchCount > p.matches.length ? `The newest ${p.matches.length} of ${p.matchCount} matches. ` : ''}In your own time zone. Commanders are kept since version 0.10.2; decks are not kept by name.`}
            head={['Ended', 'Game type', 'Deck type', 'Commander', 'Result', 'Length', 'Others']}
            rows={p.matches.map((m) => [
              new Date(m.end).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }), m.format, m.deckType || '–', m.commander ?? '–',
              (m.games === 1 ? (m.won ? 'Won' : m.draws ? 'Draw' : 'Lost') : `Won ${m.won} of ${m.games}`) + (m.left ? ', left' : m.timeout ? ', timed out' : ''),
              m.minutes === undefined ? '–' : time(m.minutes),
              opponents(m.others),
            ])}
          />
        </>
      )}
    </section>
  )
}

const ranking = (list: Played[], count: number, open: (name: string) => ReactNode) => ({
  note: count > list.length ? `The first ${list.length} of ${count} people.` : `${count} ${count === 1 ? 'person' : 'people'}.`,
  head: ['Player', 'Account', 'Games', 'Won', 'Time in matches'],
  rows: list.map((p, i) => [<>{i + 1}. {open(p.name)}</>, p.registered ? 'Registered' : 'Guest', p.games, share(p.won, p.games), time(p.minutes)]),
})

function Tile({ label, value, bad }: { label: string; value: number | string; bad?: boolean }) {
  return (
    <div className="an-tile">
      <span>{label}</span>
      <b className={bad ? 'bad' : ''}>{bad && '⚠ '}{value}</b>
    </div>
  )
}

/** Columns over time, stacked when there are `series`. The line at the top right tells the highest one, or the one under the pointer. */
function Chart({ title, points, byHour, unit = '', limit, series, children }: { title: string; points: Point[]; byHour: boolean; unit?: string; limit?: number; series?: string[]; children?: ReactNode }) {
  const [over, setOver] = useState(-1)
  const high = points.reduce((best, p, i) => (p.value > points[best].value ? i : best), 0)
  const top = unit === '%' ? 100 : axisTop(Math.max(limit ?? 0, points[high]?.value ?? 0))
  const when = (p: Point) =>
    byHour ? p.at.toLocaleString([], { weekday: 'short', day: 'numeric', hour: 'numeric' }) : p.at.toLocaleDateString([], { month: 'short', day: 'numeric', timeZone: 'UTC' })
  const told = points[over] ?? points[high]
  const label = told && `${points[over] ? '' : 'Highest: '}${told.value}${unit}, ${when(told)}${told.release ? `, ${told.release} began` : ''}`
  // "Other" is gray, wherever it stands
  const color = (i: number) => `var(--series-${series?.[i] === 'Other' ? 'other' : i + 1})`
  const shown = points[over] ? [points[over]] : points
  const legend = series?.map((name, i) => ({ name, n: shown.reduce((n, p) => n + (p.parts?.[i] ?? 0), 0) }))
  return (
    <figure className="an-chart">
      <figcaption>
        <b>
          {title}
          {limit !== undefined && <span className="muted"> (dashed: the limit of {limit})</span>}
        </b>
        <span className="muted">{label}</span>
      </figcaption>
      <div className="an-axis" aria-hidden="true">
        {[top, top / 2, 0].map((n) => <span key={n}>{n}{unit}</span>)}
      </div>
      <div
        className="an-plot"
        role="img"
        aria-label={`${title}. ${label ?? 'No data'}${legend ? `. ${legend.map((s) => `${s.name}: ${s.n}`).join(', ')}` : ''}`}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          setOver(Math.min(points.length - 1, Math.floor(((e.clientX - box.left) / box.width) * points.length)))
        }}
        onPointerLeave={() => setOver(-1)}
      >
        {limit !== undefined && <i className="an-limit" style={{ bottom: `${(100 * limit) / top}%` }} />}
        {points.map((p, i) => (
          <span key={p.at.getTime()} className={`${i === over ? 'on' : ''} ${p.release ? 'release' : ''}`}>
            <i className={p.parts && 'stack'} style={{ height: `${Math.min(100, (100 * p.value) / top)}%` }}>
              {p.parts?.map((n, k) => n > 0 && <b key={k} style={{ flexGrow: n, background: color(k) }} />)}
            </i>
          </span>
        ))}
      </div>
      <div className="an-times muted" aria-hidden="true">
        {points.length > 0 && [...new Set([0, points.length >> 1, points.length - 1])].map((i) => <span key={i}>{when(points[i])}</span>)}
      </div>
      {legend && (
        <div className="an-legend">
          {legend.map((s, i) => (
            <span key={s.name}>
              <i style={{ background: color(i) }} />
              {s.name} <b>{s.n}</b>
            </span>
          ))}
        </div>
      )}
      {children && <div className="an-legend">{children}</div>}
    </figure>
  )
}

function Table({ title, head, rows, note }: { title: string; head: string[]; rows: ReactNode[][]; note?: string }) {
  if (!rows.length) return null
  return (
    <section className="an-table">
      <h2>{title}</h2>
      {note && <p className="muted">{note}</p>}
      <div>
        <table>
          <thead>
            <tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, n) => <tr key={n}>{r.map((c, i) => <td key={head[i]}>{c}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
    </section>
  )
}
