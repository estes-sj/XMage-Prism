import { useEffect, useState } from 'react'
import { useStore } from '../state/store'
import { axisTop, hourly, type Day, type Peak, type Point } from './analyticsPoints'
import '../styles/analytics.css'

interface Data {
  /** the most computer players the server seats */
  limit: number
  days: Day[]
  formats: { format: string; games: number; minutes: number }[]
  bots: { kind: string; skill: number; games: number; won: number; secondsPerTurn: number; slowestTurn: number }[]
  commanders: { name: string; games: number; won: number }[]
}

const RANGES = [
  [1, 'Today'],
  [7, '7 days'],
  [30, '30 days'],
  [90, '90 days'],
] as const
const share = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : '–')
const sum = (days: Day[], of: (d: Day) => number | undefined) => days.reduce((n, d) => n + (of(d) ?? 0), 0)
const refused = (d: Day) => (d.refused?.computers ?? 0) + (d.refused?.games ?? 0)
const cut = (d: Day) => (d.mad?.late ?? 0) + (d.mad?.memory ?? 0)

/** What the server counted, for the names in FEEDBACK_NAMES: how many play, what they play, and how full the server is. */
export default function Analytics() {
  const rpc = useStore((s) => s.rpc)
  const [range, setRange] = useState<number>(7)
  const [data, setData] = useState<Data | null>(null)
  const [problem, setProblem] = useState('')
  useEffect(() => {
    let current = true // a slow answer for the range before must not replace this one
    const load = () =>
      void rpc<Data>('analytics', { days: range }).then(
        (d) => current && (setData(d), setProblem('')),
        (e: unknown) => current && setProblem(e instanceof Error ? e.message : String(e)),
      )
    load()
    const timer = setInterval(load, 60_000)
    return () => {
      current = false
      clearInterval(timer)
    }
  }, [rpc, range])
  const days = data?.days ?? []
  const byHour = range <= 7
  const peak = (field: Peak): Point[] => (byHour ? hourly(days, field) : days.map((d) => ({ at: new Date(d.day), value: d[field] ?? 0 })))
  const most = (field: Peak) => Math.max(0, ...days.map((d) => d[field] ?? 0))
  const chart = { byHour }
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
      </div>
      {problem && <p className="bad" role="alert">{problem}</p>}
      {data && (
        <>
          <div className="an-tiles">
            <Tile label="Online at the peak" value={most('mostOnline')} />
            <Tile label="Games finished" value={sum(days, (d) => d.finished)} />
            <Tile label="New accounts" value={sum(days, (d) => d.newAccounts)} />
            <Tile label="Computers at the peak" value={`${most('mostComputers')} of ${data.limit}`} />
            <Tile label="Tables refused" value={sum(days, refused)} bad={sum(days, refused) > 0} />
            <Tile label="Mad's decisions cut short" value={sum(days, cut)} bad={sum(days, cut) > 0} />
          </div>
          <div className="an-charts">
            <Chart title="People online" points={peak('mostOnline')} {...chart} />
            <Chart title="Open tables" points={peak('mostTables')} {...chart} />
            <Chart title="Computer players" points={peak('mostComputers')} limit={data.limit} {...chart} />
            <Chart title="Memory in use after a clean-up" points={peak('mostMemory')} unit="%" {...chart} />
            <Chart title="Processor" points={peak('mostProcessor')} unit="%" {...chart} />
            {range > 1 && <Chart title="Games finished" points={days.map((d) => ({ at: new Date(d.day), value: d.finished ?? 0 }))} byHour={false} />}
          </div>
          <p className="muted">Each column is the most seen in that {byHour ? 'hour' : 'day'}. Days run from midnight to midnight UTC.</p>
          <div className="an-tables">
            <Table title="Computer players" head={['Bot', 'Skill', 'Games', 'Won', 'Seconds a turn', 'Slowest turn']} rows={data.bots.map((b) => [b.kind, b.skill, b.games, share(b.won, b.games), b.secondsPerTurn, `${b.slowestTurn} s`])} note="A turn's time includes waiting for people to block or answer." />
            <Table title="Formats" head={['Format', 'Games', 'Typical length']} rows={data.formats.map((f) => [f.format, f.games, `${f.minutes} min`])} />
            <Table title="Commanders people played" head={['Commander', 'Games', 'Won']} rows={data.commanders.map((c) => [c.name, c.games, share(c.won, c.games)])} />
          </div>
          <Table
            title="Day by day"
            head={['Day', 'Peak online', 'Accounts', 'Guests', 'New', 'Games', 'Peak tables', 'Peak computers', 'Memory', 'Processor', 'Refused', 'Mad: time', 'Mad: memory', 'Page errors']}
            rows={[...days].reverse().map((d) => [
              d.day, d.mostOnline ?? 0, d.accounts ?? 0, d.guests ?? 0, d.newAccounts ?? 0, d.finished ?? 0, d.mostTables ?? 0, d.mostComputers ?? '–',
              d.mostMemory === undefined ? '–' : `${d.mostMemory}%`, d.mostProcessor === undefined ? '–' : `${d.mostProcessor}%`, refused(d), d.mad?.late ?? 0, d.mad?.memory ?? 0,
              Object.values(d.health ?? {}).reduce((n, v) => n + (v.pageErrors ?? 0), 0),
            ])}
          />
        </>
      )}
    </div>
  )
}

function Tile({ label, value, bad }: { label: string; value: number | string; bad?: boolean }) {
  return (
    <div className="an-tile">
      <span>{label}</span>
      <b className={bad ? 'bad' : ''}>{bad && '⚠ '}{value}</b>
    </div>
  )
}

/** Columns over time. The line at the top right tells the highest one, or the one under the pointer. */
function Chart({ title, points, byHour, unit = '', limit }: { title: string; points: Point[]; byHour: boolean; unit?: string; limit?: number }) {
  const [over, setOver] = useState(-1)
  const high = points.reduce((best, p, i) => (p.value > points[best].value ? i : best), 0)
  const top = unit === '%' ? 100 : axisTop(Math.max(limit ?? 0, points[high]?.value ?? 0))
  const when = (p: Point) =>
    byHour ? p.at.toLocaleString([], { weekday: 'short', day: 'numeric', hour: 'numeric' }) : p.at.toLocaleDateString([], { month: 'short', day: 'numeric', timeZone: 'UTC' })
  const told = points[over] ?? points[high]
  const label = told && `${points[over] ? '' : 'Highest: '}${told.value}${unit}, ${when(told)}`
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
        aria-label={`${title}. ${label ?? 'No data'}`}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          setOver(Math.min(points.length - 1, Math.floor(((e.clientX - box.left) / box.width) * points.length)))
        }}
        onPointerLeave={() => setOver(-1)}
      >
        {limit !== undefined && <i className="an-limit" style={{ bottom: `${(100 * limit) / top}%` }} />}
        {points.map((p, i) => (
          <span key={p.at.getTime()} className={i === over ? 'on' : ''}>
            <i style={{ height: `${Math.min(100, (100 * p.value) / top)}%` }} />
          </span>
        ))}
      </div>
      <div className="an-times muted" aria-hidden="true">
        {points.length > 1 && [points[0], points[points.length >> 1], points[points.length - 1]].map((p) => <span key={p.at.getTime()}>{when(p)}</span>)}
      </div>
    </figure>
  )
}

function Table({ title, head, rows, note }: { title: string; head: string[]; rows: (string | number)[][]; note?: string }) {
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
            {rows.map((r) => <tr key={`${r[0]} ${r[1]}`}>{r.map((c, i) => <td key={head[i]}>{c}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
    </section>
  )
}
