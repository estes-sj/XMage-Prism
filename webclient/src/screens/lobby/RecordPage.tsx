import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { PlayedGame } from '../../protocol/dto'
import { artByName } from '../../images/resolver'
import { ManaSymbol } from '../../lib/richText'
import { COLOR_NAMES, milestones, summarize, type Tally } from '../../lib/record'
import { turnsText } from '../../lib/plainWords'
import { useStore } from '../../state/store'

const day = (t: number) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
const share = (t: Tally) => (t.games ? Math.round((t.won / t.games) * 100) : 0)
const against = (g: PlayedGame) => g.opponents.map((o) => o.name).join(', ')
const RESULT = { won: 'Won', lost: 'Lost', draw: 'Draw' }

function Fact({ value, label, children }: { value: ReactNode; label: string; children?: ReactNode }) {
  return (
    <div className="rec-fact">
      <b>{value}</b>
      <span>{label}</span>
      {children && <small className="muted">{children}</small>}
    </div>
  )
}

/** A registered player's own games: numbers, decks, moments and one-time marks. Only they see it, and nothing ranks them. */
export function RecordPage() {
  const registered = useStore((s) => s.registered)
  const remote = useStore((s) => s.remote)
  const rpc = useStore((s) => s.rpc)
  const games = useStore((s) => s.record)
  const [failed, setFailed] = useState('')
  const [all, setAll] = useState(false)
  useEffect(() => {
    if (!registered || remote) return
    rpc<{ games: PlayedGame[] }>('record').then((r) => useStore.setState({ record: r.games }), (e: unknown) => setFailed(e instanceof Error ? e.message : String(e)))
  }, [registered, remote, rpc])
  const sum = useMemo(() => summarize(games ?? []), [games])
  const marks = useMemo(() => milestones(games ?? []), [games])
  if (!registered || remote)
    return (
      <section className="card-panel rec-none" data-testid="record">
        <h2>Your record</h2>
        <p>
          {remote
            ? 'Your record counts games on this server. Games on another XMage server are not in it.'
            : 'A guest name is free for anyone to take, so it has no record. Sign out, then sign in with a password and tick “Register this name”: from then on your games, decks and best moments are kept here.'}
        </p>
      </section>
    )
  if (!games)
    return (
      <section className="card-panel" data-testid="record">
        <h2>Your record</h2>
        {failed ? <p className="bad">{failed}</p> : <div className="replay-row skel" />}
      </section>
    )
  if (!games.length)
    return (
      <section className="card-panel rec-none" data-testid="record">
        <h2>Your record</h2>
        <p>Finish a game and it shows here: how it went, with which deck, and what you did best. Only you see this page.</p>
      </section>
    )
  const recent = [...games].reverse()
  const earned = marks.filter((m) => m.by).length
  return (
    <section className="record" data-testid="record">
      <div className="card-panel rec-top">
        <h2>Your record</h2>
        <div className="rec-facts">
          <Fact value={games.length} label={games.length === 1 ? 'game' : 'games'}>
            since {day(games[0].at)}
          </Fact>
          <Fact value={sum.people.games ? `${share(sum.people)}%` : '–'} label="won against people">
            {sum.people.won} of {sum.people.games}
          </Fact>
          <Fact value={sum.computers.games ? `${share(sum.computers)}%` : '–'} label="won against computers">
            {sum.computers.won} of {sum.computers.games}
          </Fact>
          <Fact value={sum.best} label="best run of wins">
            {sum.run > 1 ? `${sum.run} in a row right now` : undefined}
          </Fact>
          {sum.hit && (
            <Fact value={sum.hit.hit} label="biggest hit">
              {sum.hit.deck}, {day(sum.hit.at)}
            </Fact>
          )}
          {sum.quickest && (
            <Fact value={sum.quickest.turns} label="turns, quickest win">
              against {against(sum.quickest)}
            </Fact>
          )}
        </div>
      </div>
      <div className="rec-cols">
        <div className="card-panel">
          <h2>Decks</h2>
          <ul className="rec-decks">
            {sum.decks.slice(0, 8).map((d) => (
              <li key={d.deck}>
                <img src={artByName(d.deck.split(' & ')[0])} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
                <span className="rec-deck">
                  <b>{d.deck}</b>
                  <span className="rec-pips" title={[...d.colors].map((c) => COLOR_NAMES[c]).join(', ')}>
                    {[...d.colors].map((c) => (
                      <ManaSymbol key={c} symbol={c} size={13} />
                    ))}
                  </span>
                </span>
                <span className="rec-bar" style={{ '--won': `${share(d)}%` } as React.CSSProperties} aria-hidden="true" />
                <span className="rec-n">
                  {d.won} of {d.games}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card-panel">
          <h2>
            Milestones <small className="muted">{earned} of {marks.length}</small>
          </h2>
          <ul className="rec-marks">
            {marks.map((m) => (
              <li key={m.id} className={m.by ? 'on' : ''} title={m.by ? `${m.by.deck} against ${against(m.by)}` : undefined}>
                <i aria-hidden="true">{m.by ? '✦' : '✧'}</i>
                <span>
                  <b>{m.name}</b>
                  <small className="muted">{m.by ? day(m.by.at) : m.what}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="card-panel">
        <h2>Games</h2>
        <ul className="rec-games">
          {(all ? recent : recent.slice(0, 10)).map((g) => (
            <li key={g.gameId}>
              <span className={`rr-yours ${g.result === 'draw' ? 'drew' : g.result}`}>{RESULT[g.result]}</span>
              <b>{g.deck}</b>
              <span className="muted">
                against {against(g)}
                {g.turns > 0 && ` · ${turnsText(g.turns)}`}
                {g.gameType && ` · ${g.gameType}`}
              </span>
              <time className="muted">{day(g.at)}</time>
            </li>
          ))}
        </ul>
        {!all && recent.length > 10 && (
          <button className="small" onClick={() => setAll(true)}>
            Show all {recent.length}
          </button>
        )}
      </div>
    </section>
  )
}
