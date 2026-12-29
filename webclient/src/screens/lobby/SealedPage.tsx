import { useCallback, useEffect, useMemo, useState } from 'react'
import type { CardResult, DeckEntry, SetInfo } from '../../protocol/dto'
import { CardImage } from '../../components/CardImage'
import { CardTile } from '../../components/CardTile'
import { Loading } from '../../components/Loading'
import { CardZoom, useZoom } from '../../components/CardZoom'
import { BASIC_LANDS, count, entryKey, isLand, statsOf, suggestLands, toCard } from '../../lib/deckModel'
import { artByName } from '../../images/resolver'
import { confirmBox } from '../../lib/ask'
import { ManaSymbol } from '../../lib/richText'
import { GAMES, isOver, nextGame, playNext, setRun, useRuns, type Run } from '../../lib/runs'
import { useStore } from '../../state/store'
import { motionOn } from '../../lib/fx/useFx'
import { PrintPicker, PrintsChip } from '../deck/PrintPicker'
import { RunMarks, verdict } from './Challenges'
import { PackOpening } from './PackOpening'

/** a card's width where many are laid out: three in a row on a phone, whose panel takes 58 px and each card's frame 8 */
export const smallCard = () => Math.min(104, Math.floor((window.innerWidth - 74) / 3) - 8)

const SIZE = 40
const GROUPS: [string, string][] = [['W', 'White'], ['U', 'Blue'], ['B', 'Black'], ['R', 'Red'], ['G', 'Green'], ['M', 'Several colors'], ['', 'Colorless'], ['L', 'Lands']]
const groupOf = (e: DeckEntry) => (isLand(e) ? 'L' : (e.card?.colors.length ?? 0) > 1 ? 'M' : (e.card?.colors ?? ''))
const NONE: Record<string, number> = { W: 0, U: 0, B: 0, R: 0, G: 0 }
const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e))

/** The deck as .dck text: the picked cards with the printing you chose or else opened, and basic lands by name unless you chose one. */
export const sealedText = (pool: DeckEntry[], picked: Record<string, number>, lands: Record<string, number>, art: Record<string, CardResult> = {}) =>
  [
    ...pool.filter((e) => picked[entryKey(e)]).map((e) => {
      const p = art[entryKey(e)] ?? e
      return `${picked[entryKey(e)]} [${p.setCode}:${p.number}] ${e.name}`
    }),
    ...Object.entries(lands).filter(([, n]) => n > 0).map(([c, n]) => `${n} ${art[c] ? `[${art[c].setCode}:${art[c].number}] ` : ''}${BASIC_LANDS[c]}`),
  ].join('\n')

/** A set to open packs of, for sealed and for a draft. */
export function ChooseSet({ title, button, busyLabel, testId, onChoose, children }: { title: string; button: string; busyLabel: string; testId: string; onChoose: (set: SetInfo) => Promise<unknown>; children: React.ReactNode }) {
  const rpc = useStore((s) => s.rpc)
  const [sets, setSets] = useState<SetInfo[]>([])
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  useEffect(() => {
    rpc<{ sets: SetInfo[] }>('sealedSets').then(
      (r) => {
        setSets(r.sets)
        setCode((c) => c || r.sets[0]?.code || '')
      },
      (e: unknown) => setProblem(errorText(e)),
    )
  }, [rpc])
  const open = async () => {
    setBusy(true)
    setProblem('')
    try {
      await onChoose(sets.find((s) => s.code === code)!)
    } catch (e) {
      setProblem(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="card-panel sealed-start">
      <h2>{title}</h2>
      <p>{children}</p>
      <div className="row wrap">
        <select aria-label="Set" value={code} onChange={(e) => setCode(e.target.value)} disabled={busy || !sets.length}>
          {sets.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name} ({s.code}){s.released && `, ${s.released.slice(0, 4)}`}
            </option>
          ))}
        </select>
        <button className="primary" disabled={busy || !code} onClick={() => void open()} data-testid={testId}>
          {busy ? busyLabel : button}
        </button>
      </div>
      {problem && <p className="bad" role="alert">{problem}</p>}
    </section>
  )
}

/** The server's suggested deck as picks from the pool and basic lands. */
export function fromList(pool: DeckEntry[], list: DeckEntry[]): { picked: Record<string, number>; lands: Record<string, number> } {
  const picked: Record<string, number> = {}
  const lands: Record<string, number> = { ...NONE }
  const have = new Set(pool.map(entryKey))
  for (const e of list) {
    const color = Object.keys(BASIC_LANDS).find((c) => BASIC_LANDS[c] === e.name)
    if (color) lands[color] += e.count
    else if (have.has(entryKey(e))) picked[entryKey(e)] = (picked[entryKey(e)] ?? 0) + e.count
  }
  return { picked, lands }
}

/** Sealed against computers: the packs, the deck made from them, and the three games. A finished draft goes on the same way. */
export function SealedPage({ kind = 'sealed', onBack }: { kind?: 'sealed' | 'draft'; onBack: () => void }) {
  const run = useRuns((s) => s[kind])
  const rpc = useStore((s) => s.rpc)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [opening, setOpening] = useState(false)
  const endOpening = useCallback(() => setOpening(false), [])
  const [over, setOver] = useState<CardResult | null>(null)
  const zoomed = useZoom(over ? toCard(over) : null)
  // the card or basic land whose printing is being chosen: its key in `art`, and the printing it has now
  const [choosing, setChoosing] = useState<{ key: string; card: CardResult } | null>(null)
  const [sets, setSets] = useState<SetInfo[]>([])
  const choose = (key: string, card: CardResult) => {
    setChoosing({ key, card })
    // only names and dates for the picker, which works without them
    if (!sets.length) rpc<{ sets: SetInfo[] }>('cardSets').then((r) => setSets(r.sets), () => undefined)
  }
  const pool = run?.pool
  const picked = useMemo(() => run?.picked ?? {}, [run?.picked])
  const lands = run?.lands ?? NONE
  const deck = useMemo(() => (pool ?? []).filter((e) => picked[entryKey(e)]).map((e) => ({ ...e, count: picked[entryKey(e)] })), [pool, picked])
  const stats = useMemo(() => statsOf(deck), [deck])
  if (!run || !pool)
    return (
      <div className="sealed-page" data-testid="sealed-page">
        <button className="link" onClick={onBack}>
          ‹ Back to Play
        </button>
        <ChooseSet
          title="Sealed against computers"
          button="Open six packs"
          busyLabel="Opening…"
          testId="open-packs"
          onChoose={async (set) => {
            const { pool, suggested } = await rpc<{ pool: DeckEntry[]; suggested: DeckEntry[] }>('sealedOpen', { set: set.code })
            setRun('sealed', { kind: 'sealed', results: [], deck: '', deckName: `Sealed ${set.name}`, life: 0, gameId: null, set: { code: set.code, name: set.name }, pool, picked: {}, lands: NONE, suggested: fromList(pool, suggested) })
            setOpening(motionOn())
          }}
        >
          Open six packs of one set and build a deck of at least forty cards from them. Then play three computers, one after the other. Each opened six packs of the same set.
        </ChooseSet>
      </div>
    )
  const art = run.art ?? {}
  const shown = (e: DeckEntry) => art[entryKey(e)] ?? e.card
  const change = (part: Partial<Run>) => setRun(kind, { ...run, ...part })
  const put = (e: DeckEntry, by: number) => {
    const key = entryKey(e)
    const n = Math.min(e.count, Math.max(0, (picked[key] ?? 0) + by))
    change({ picked: { ...picked, [key]: n } })
  }
  const basics = Object.values(lands).reduce((a, b) => a + b, 0)
  const total = count(deck) + basics
  const done = isOver(run)
  const play = async () => {
    setBusy(true)
    setProblem('')
    await playNext(run, sealedText(pool, picked, lands, art)).catch((e: unknown) => setProblem(errorText(e)))
    setBusy(false)
  }
  const anew = kind === 'draft' ? 'New draft' : 'Open new packs'
  const again = async () => {
    if (!done && !(await confirmBox(kind === 'draft' ? 'Draft again?' : 'Open new packs?', 'These cards and this run are gone then.', anew, { danger: true }))) return
    setRun(kind, undefined)
  }
  return (
    <div className="sealed-page" data-testid="sealed-page">
      <div className="sealed-head">
        <button className="link" onClick={onBack}>
          ‹ Back to Play
        </button>
        <h2>Your {run.set?.name} {kind === 'draft' ? 'draft' : 'packs'}</h2>
        <RunMarks run={run} />
        <span className="muted">{done ? verdict(run) : `Game ${nextGame(run)} of ${GAMES[kind]} is next.`}</span>
        <span className="spacer" />
        <button onClick={() => void again()}>{anew}</button>
      </div>
      <div className="sealed-cols">
        <div className="card-panel sealed-pool" data-testid="sealed-pool">
          {GROUPS.map(([id, name]) => {
            const cards = pool.filter((e) => groupOf(e) === id).sort((a, b) => (a.card?.manaValue ?? 0) - (b.card?.manaValue ?? 0) || a.name.localeCompare(b.name))
            if (!cards.length) return null
            return (
              <section key={id}>
                <h3>
                  {name} <small className="muted">{count(cards)}</small>
                </h3>
                <div className="sealed-cards">
                  {cards.map((e) => {
                    const n = picked[entryKey(e)] ?? 0
                    return (
                      <div key={entryKey(e)} className="sealed-spot">
                        <button className={`sealed-card ${n ? 'in' : ''}`} aria-pressed={n > 0} aria-label={`${e.name}, ${n} of ${e.count} in the deck`} onClick={() => put(e, n < e.count ? 1 : -e.count)} onMouseEnter={() => setOver(shown(e))} onMouseLeave={() => setOver(null)}>
                          {e.card ? <CardTile card={toCard(shown(e))} width={smallCard()} /> : e.name}
                          {e.count > 1 ? <b>{n}/{e.count}</b> : n > 0 && <b>✓</b>}
                        </button>
                        {e.card && <PrintsChip plain card={e.card} onOpen={() => choose(entryKey(e), shown(e))} />}
                      </div>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
        <aside className="card-panel sealed-deck">
          <h2>
            Your deck <span className={total < SIZE ? 'bad' : 'ok'} data-testid="sealed-total">{total}/{SIZE}</span>
          </h2>
          <div className="ed-curve" title="Spells by mana value">
            {stats.curve.map((n, i) => (
              <div key={i}>
                <b>{n || ''}</b>
                <span style={{ height: `${(n / Math.max(1, ...stats.curve)) * 64}px` }} />
                {i === 7 ? '7+' : i}
              </div>
            ))}
          </div>
          <div className="row wrap">
            {run.suggested && (
              <button className="small" onClick={() => change(run.suggested!)} data-testid="sealed-build">
                Build it for me
              </button>
            )}
            <button className="small" disabled={!deck.length} onClick={() => change({ lands: suggestLands(deck, SIZE) })}>
              Fill with lands
            </button>
            <button className="small" disabled={!total} onClick={() => change({ picked: {}, lands: NONE })}>
              Clear
            </button>
          </div>
          <div className="sealed-lands">
            {Object.keys(BASIC_LANDS).map((c) => (
              <span key={c}>
                <button className="sealed-land-art" title={`Choose the art of your ${BASIC_LANDS[c]}s`} aria-label={`Choose the art of ${BASIC_LANDS[c]}`} onClick={() => choose(c, art[c] ?? ({ name: BASIC_LANDS[c] } as CardResult))} onMouseEnter={() => setOver(art[c] ?? null)} onMouseLeave={() => setOver(null)}>
                  {art[c] ? <CardImage card={toCard(art[c])} size="art_crop" /> : <img src={artByName(BASIC_LANDS[c])} alt="" loading="lazy" />}
                  <ManaSymbol symbol={c} size={14} />
                </button>
                <span>{BASIC_LANDS[c]}</span>
                <button className="small" aria-label={`One ${BASIC_LANDS[c]} fewer`} disabled={!lands[c]} onClick={() => change({ lands: { ...lands, [c]: lands[c] - 1 } })}>
                  −
                </button>
                <b>{lands[c]}</b>
                <button className="small" aria-label={`One ${BASIC_LANDS[c]} more`} onClick={() => change({ lands: { ...lands, [c]: lands[c] + 1 } })}>
                  +
                </button>
              </span>
            ))}
          </div>
          <ul className="sealed-list">
            {[...deck].sort((a, b) => (a.card?.manaValue ?? 0) - (b.card?.manaValue ?? 0)).map((e) => (
              <li key={entryKey(e)}>
                <button className="link" title="Take one out" onClick={() => put(e, -1)} onMouseEnter={() => setOver(shown(e))} onMouseLeave={() => setOver(null)}>
                  {e.count} {e.name}
                </button>
                <span className="muted">{isLand(e) ? '' : e.card?.manaValue}</span>
              </li>
            ))}
          </ul>
          {problem && (
            <p className="bad small-text" role="alert">
              {problem}
            </p>
          )}
          {!done && (
            <button className="primary" disabled={busy || total < SIZE} onClick={() => void play()} data-testid="sealed-play">
              {total < SIZE ? `${SIZE - total} more cards to go` : `Play game ${nextGame(run)} of ${GAMES[kind]}`}
            </button>
          )}
          {busy && <Loading label={kind === 'draft' ? 'The computer sits down' : 'The computer opens its packs'} delay />}
        </aside>
      </div>
      {zoomed && <CardZoom card={zoomed} />}
      {choosing && (
        <PrintPicker
          card={choosing.card}
          sets={sets}
          action="use it in this deck"
          onPreview={setOver}
          onClose={() => (setChoosing(null), setOver(null))}
          onPick={(p) => {
            change({ art: { ...art, [choosing.key]: p } })
            setChoosing(null)
            setOver(null)
          }}
        />
      )}
      {opening && <PackOpening pool={pool} onDone={endOpening} />}
    </div>
  )
}
