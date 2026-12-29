import { useEffect, useState } from 'react'
import type { Card } from '../../protocol/dto'
import { CardTile } from '../../components/CardTile'
import { CardZoom, useZoom } from '../../components/CardZoom'
import { setDraft, useDraft, type DraftState } from '../../lib/draft'
import { confirmBox } from '../../lib/ask'
import { motionOn } from '../../lib/fx/useFx'
import { setRun, useRuns } from '../../lib/runs'
import { useStore } from '../../state/store'
import { ChooseSet, fromList, SealedPage, smallCard } from './SealedPage'

const SEATS = 8
const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e))

interface Open {
  id: string
  set: string
  people: string[]
}

/** A booster draft: open or join a table, take a card from each pack that comes round, then build and play as in sealed. */
export function DraftPage({ onBack }: { onBack: () => void }) {
  const run = useRuns((s) => s.draft)
  const mine = useDraft((s) => s.mine)
  const rpc = useStore((s) => s.rpc)
  const [open, setOpen] = useState<Open[]>([])
  const [problem, setProblem] = useState('')
  // the ones to join while you choose, and your own again after a lost connection
  useEffect(() => {
    if (run) return
    const look = () =>
      rpc<{ open: Open[]; mine?: DraftState }>('drafts').then(
        (r) => {
          setOpen(r.open)
          setDraft(r.mine)
        },
        () => undefined,
      )
    void look()
    const t = setInterval(() => void look(), 4000)
    return () => clearInterval(t)
  }, [rpc, run])
  // the last card is taken: the pool is kept here, then the server may forget the draft
  useEffect(() => {
    if (!mine?.over || !mine.pool) return
    const built = fromList(mine.pool, mine.suggested ?? [])
    setRun('draft', { kind: 'draft', results: [], deck: '', deckName: `Draft ${mine.setName}`, life: 0, gameId: null, set: { code: mine.set, name: mine.setName }, pool: mine.pool, picked: {}, lands: { W: 0, U: 0, B: 0, R: 0, G: 0 }, suggested: built, rivals: mine.rivals })
    void rpc('draftLeave').catch(() => undefined)
    setDraft(undefined)
  }, [mine, rpc])
  const ask = (type: string, payload: Record<string, unknown> = {}) => {
    setProblem('')
    return rpc(type, payload).catch((e: unknown) => setProblem(errorText(e)))
  }
  if (run) return <SealedPage kind="draft" onBack={onBack} />
  const leave = async () => {
    if (mine?.started && !(await confirmBox('Leave this draft?', 'A computer goes on with your cards.', 'Leave', { danger: true }))) return
    await ask('draftLeave')
  }
  const wrong = problem && (
    <p className="bad" role="alert">
      {problem}
    </p>
  )
  return (
    <div className="sealed-page" data-testid="draft-page">
      <button className="link" onClick={onBack}>
        ‹ Back to Play
      </button>
      {!mine ? (
        <>
          <ChooseSet title="Booster draft" button="Open a draft" busyLabel="Opening…" testId="open-draft" onChoose={(set) => rpc('draftOpen', { set: set.code })}>
            Eight seats, three packs of one set. Take a card, pass the pack on. Friends may sit down before you start, and computers fill the other seats. Then build forty cards and play three of those computers.
          </ChooseSet>
          {open.length > 0 && (
            <section className="card-panel draft-list">
              <h2>Open drafts</h2>
              <ul className="draft-open">
                {open.map((o) => (
                  <li key={o.id}>
                    <span>
                      <b>{o.set}</b> <span className="muted">{o.people.join(', ')}</span>
                    </span>
                    <button className="small" onClick={() => void ask('draftJoin', { id: o.id })}>
                      Sit down
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {wrong}
        </>
      ) : !mine.started ? (
        <section className="card-panel draft-room" data-testid="draft-room">
          <h2>{mine.setName} draft</h2>
          <ol className="draft-seats">
            {Array.from({ length: SEATS }, (_, i) => (
              <li key={i} className={mine.people[i] ? '' : 'muted'}>
                {mine.people[i] ?? 'Computer'}
              </li>
            ))}
          </ol>
          <div className="row">
            {mine.owner ? (
              <button className="primary" onClick={() => void ask('draftStart')} data-testid="draft-start">
                Start the draft
              </button>
            ) : (
              <span role="status">{mine.people[0]} starts the draft.</span>
            )}
            <button onClick={() => void leave()}>Leave</button>
          </div>
          {wrong}
        </section>
      ) : (
        <Picking draft={mine} onTake={(card) => ask('draftPick', { card })} onLeave={() => void leave()}>
          {wrong}
        </Picking>
      )}
    </div>
  )
}

function Clock() {
  const endsAt = useDraft((s) => s.endsAt)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!endsAt) return
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [endsAt])
  if (!endsAt) return null
  const s = Math.max(0, Math.ceil((endsAt - now) / 1000))
  return <b className={`draft-clock ${s <= 10 ? 'bad' : ''}`} title="Then a card is taken for you">{s} s</b>
}

function Picking({ draft, onTake, onLeave, children }: { draft: DraftState; onTake: (card: string) => Promise<unknown>; onLeave: () => void; children: React.ReactNode }) {
  const { cards = [], picks = [], pack = 1, pick = 1, waiting = [] } = draft
  const [chosen, setChosen] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [over, setOver] = useState<Card | null>(null)
  const zoomed = useZoom(over)
  const card = cards.find((c) => c.id === chosen)
  const take = async (id: string) => {
    if (sent) return
    setSent(true)
    await onTake(id)
    setSent(false)
    setOver(null)
  }
  const costs = [...picks].sort((a, b) => a.manaValue - b.manaValue || a.name.localeCompare(b.name))
  const width = window.innerWidth < 700 ? smallCard() : 148
  return (
    <>
      <div className="sealed-head">
        <h2>{draft.setName} draft</h2>
        <span data-testid="draft-at">
          Pack {pack} of 3, pick {pick}
        </span>
        <Clock />
        <span className="spacer" />
        <button onClick={onLeave}>Leave</button>
      </div>
      <div className="sealed-cols">
        <div className="card-panel draft-pack">
          {cards.length ? (
            // the packs come from the right in the first and third round, from the left in the second
            <div key={`${pack}-${pick}`} className={`sealed-cards ${motionOn() ? (pack % 2 ? 'from-right' : 'from-left') : ''}`} data-testid="draft-cards">
              {cards.map((c) => (
                <button key={c.id} className={`sealed-card ${c.id === chosen ? 'in' : ''}`} aria-pressed={c.id === chosen} aria-label={c.name} disabled={sent} onClick={() => setChosen(c.id)} onDoubleClick={() => void take(c.id)} onMouseEnter={() => setOver(c)} onMouseLeave={() => setOver(null)}>
                  <CardTile card={c} width={width} />
                </button>
              ))}
            </div>
          ) : (
            <p className="muted" role="status">
              {waiting.length ? `Waiting for ${waiting.join(', ')}` : 'The next pack is on its way'}
            </p>
          )}
          {cards.length > 0 && (
            <div className="draft-take">
              <button className="primary" disabled={!card || sent} onClick={() => card && void take(card.id)} data-testid="draft-take">
                {card ? `Take ${card.name}` : 'Choose a card'}
              </button>
              {children}
            </div>
          )}
        </div>
        <aside className="card-panel sealed-deck">
          <h2>
            Your cards <span className="muted">{picks.length}</span>
          </h2>
          <ul className="sealed-list" data-testid="draft-picks">
            {costs.map((c) => (
              <li key={c.id} onMouseEnter={() => setOver(c)} onMouseLeave={() => setOver(null)}>
                <span>{c.name}</span>
                <span className="muted">{c.types.includes('Land') ? '' : c.manaValue}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
      {zoomed && <CardZoom card={zoomed} />}
    </>
  )
}
