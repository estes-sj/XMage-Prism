import { useEffect, useState } from 'react'
import type { BotDeck, Bracket, DeckEntry, SavedDeck } from '../../protocol/dto'
import type { SeatOptions } from '../../state/store'
import { useStore } from '../../state/store'
import { botName } from '../../lib/botSeats'
import { thinkSeconds } from '../../lib/plainWords'
import { BUILT_IN, presetData, usePresets, type BotSetup, type PresetData } from '../../lib/presets'
import type { Deck } from '../../lib/deckModel'
import type { ReadyDeck } from '../../lib/readyDeck'
import { ExportDialog } from '../deck/DeckDialogs'

/** the Commander brackets a computer's deck can be made at */
export const BRACKETS: { value: number; label: string }[] = [
  { value: 0, label: 'Any bracket' },
  { value: 1, label: '1 · Exhibition' },
  { value: 2, label: '2 · Core' },
  { value: 3, label: '3 · Upgraded' },
  { value: 4, label: '4 · Optimized' },
  { value: 5, label: '5 · cEDH' },
  { value: -1, label: 'Match my deck' },
]

/** what the classifier can tell from a list: 2 stands for 1-2, 4 for 4-5 */
export const bracketName = (b: number) => (b <= 2 ? '1–2' : b === 3 ? '3' : '4–5')

const COLORS: { c: string; name: string; bg: string }[] = [
  { c: 'W', name: 'White', bg: '#f3ecd0' },
  { c: 'U', name: 'Blue', bg: '#5aa6dc' },
  { c: 'B', name: 'Black', bg: '#9a8f94' },
  { c: 'R', name: 'Red', bg: '#e0735a' },
  { c: 'G', name: 'Green', bg: '#4f9a62' },
]

/** The five colours to switch on and off, as letters in WUBRG order. */
export function ColorPips({ label, colors, onChange }: { label: string; colors: string; onChange: (colors: string) => void }) {
  return (
    <span className="bot-colors" role="group" aria-label={label}>
      {COLORS.map((c) => (
        <button
          key={c.c}
          className={colors.includes(c.c) ? 'on' : ''}
          style={{ background: c.bg }}
          aria-pressed={colors.includes(c.c)}
          aria-label={c.name}
          title={c.name}
          onClick={() => onChange(COLORS.map((x) => x.c).filter((x) => colors.includes(x) !== (x === c.c)).join(''))}
        />
      ))}
    </span>
  )
}

export const newBot = (kind: string, skill: number): BotSetup => ({ kind, skill, deck: 'precon', bracket: -1, colors: '', text: '', summary: '' })

/** The seat as the server takes it: a deck made ahead or a saved deck goes as its list. */
/** how each kind of computer player is named in the lobby */
const AI_LABELS: Record<string, string> = { COMPUTER_MAD: 'Computer', COMPUTER_MONTE_CARLO: 'Computer, slow thinker', 'BOT:Oxide': 'Oxide, looks ahead', 'BOT:OxideV2': 'Oxide 2, plans its turn' }
export const aiLabel = (kind: string) => AI_LABELS[kind] ?? botName(kind)

export function seatOptions(b: BotSetup): SeatOptions {
  const deck: SeatOptions['deck'] = b.text ? { source: 'text', text: b.text } : b.deck === 'same' ? { source: 'same' } : { source: b.deck === 'precon' ? 'precon' : 'random', bracket: b.bracket, colors: b.colors }
  return { type: b.kind, skill: b.skill, deck }
}

/** A bot deck made ahead, to look at; the same call the lobby's single computer deck uses. */
export async function makeBotDeck(deckType: string, source: 'random' | 'precon', bracket: number, colors: string): Promise<BotDeck> {
  // "match my deck" is read from the deck I play
  return (await useStore.getState().rpc<{ deck: BotDeck }>('botDeck', { deckType, source, bracket, colors, deckText: useStore.getState().deckText })).deck
}

/** A ready-made deck for me. "Another" is another one than `now`, as far as the format has more in these colors. */
export async function makeReady(rules: string, colors: string, now = '', bracket = 0): Promise<ReadyDeck> {
  let made = await makeBotDeck(rules, 'precon', bracket, colors)
  for (let i = 0; i < 3 && now && made.text === now; i++) made = await makeBotDeck(rules, 'precon', bracket, colors)
  return { name: made.name, text: made.text, rules }
}

export const botSummary = (d: BotDeck, bracket = true) => (bracket ? `${d.name}, bracket ${bracketName(d.bracket.bracket)}` : d.name)

/** The bracket the server reads from a deck's list, asked again when the list changes; null until it answers. */
export function useDeckBracket(deck: { main: DeckEntry[]; sideboard: DeckEntry[] } | null): Bracket | null {
  const rpc = useStore((s) => s.rpc)
  const [bracket, setBracket] = useState<{ of: unknown; value: Bracket } | null>(null)
  useEffect(() => {
    if (!deck || !deck.main.length) return
    let alive = true
    void rpc<{ bracket: Bracket }>('deckBracket', { main: deck.main, sideboard: deck.sideboard }).then(
      (r) => alive && setBracket({ of: deck, value: r.bracket }),
      () => undefined,
    )
    return () => {
      alive = false
    }
  }, [deck, rpc])
  return deck && bracket?.of === deck ? bracket.value : null
}

interface RowsProps {
  rows: BotSetup[]
  setRows: (rows: BotSetup[]) => void
  commander: boolean
  deckType: string
  kinds: { value: string; label: string }[]
  saved: SavedDeck[]
  minSkill: (kind: string) => number
  onProblem: (text: string) => void
  /** opens the deck generator for one computer */
  onGenerate: (row: number) => void
}

/** As many of these decks as asked for, drawn by chance: only legal ones, and none twice while there are others left. */
export async function drawDecks(decks: SavedDeck[], n: number, legal: (text: string) => Promise<boolean>): Promise<string[]> {
  const pool = decks.map((d) => ({ text: d.text, at: Math.random() })).sort((a, b) => a.at - b.at)
  const drawn: string[] = []
  for (const { text } of pool) {
    if (drawn.length === n) break
    if (await legal(text)) drawn.push(text)
  }
  if (!drawn.length) throw new Error('None of your saved decks is legal for this game. Pick another deck for the computer.')
  return Array.from({ length: n }, (_, i) => drawn[i % drawn.length])
}

/** One line per computer: its kind, skill, deck, bracket and colours, and a look at the deck it gets. */
export function ComputerRows({ rows, setRows, commander, deckType, kinds, saved, minSkill, onProblem, onGenerate }: RowsProps) {
  const [viewing, setViewing] = useState<Deck | null>(null)
  const [busy, setBusy] = useState<number | null>(null)
  const change = (i: number, patch: Partial<BotSetup>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  // a change to how the deck is made forgets the deck made ahead
  const rule = (i: number, patch: Partial<BotSetup>) => change(i, { ...patch, text: '', summary: '' })
  const look = async (i: number) => {
    const r = rows[i]
    setBusy(i)
    try {
      const d = await makeBotDeck(deckType, r.deck === 'random' ? 'random' : 'precon', r.bracket, r.colors)
      change(i, { text: d.text, summary: botSummary(d, commander) })
      setViewing({ name: d.name, main: d.main, side: d.sideboard })
    } catch (e) {
      onProblem(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(null)
    }
  }
  return (
    <div className="bot-rows" data-testid="bot-rows">
      {rows.map((r, i) => (
        <div key={i} className="bot-row" data-testid="bot-row">
          <b className="bot-n">{i + 1}</b>
          <select aria-label={`Computer ${i + 1} kind`} value={r.kind} onChange={(e) => change(i, { kind: e.target.value, skill: Math.max(r.skill, minSkill(e.target.value)) })}>
            {kinds.map((k) => (
              <option key={k.value} value={k.value}>{k.label}</option>
            ))}
          </select>
          <select aria-label={`Computer ${i + 1} skill`} value={r.skill} onChange={(e) => change(i, { skill: Number(e.target.value) })} title="Skill">
            {Array.from({ length: 11 - minSkill(r.kind) }, (_, k) => k + minSkill(r.kind)).map((n) => (
              <option key={n} value={n}>Skill {n}{thinkSeconds(r.kind, n) ? `, up to ${thinkSeconds(r.kind, n)} s` : ''}</option>
            ))}
          </select>
          <select
            aria-label={`Computer ${i + 1} deck`}
            value={r.deck}
            onChange={(e) => {
              const deck = e.target.value as BotSetup['deck']
              rule(i, { deck })
            }}
          >
            <option value="precon">{commander ? 'A precon' : 'A ready-made deck'}</option>
            <option value="random">A random deck</option>
            <option value="same">The same deck as mine</option>
            <option value="generated">I pick the colors and size</option>
            {saved.length > 0 && <option value="saved">A saved deck</option>}
          </select>
          {r.deck === 'saved' && (
            <select aria-label={`Computer ${i + 1} saved deck`} value={r.summary} onChange={(e) => change(i, { text: saved.find((d) => d.name === e.target.value)?.text ?? '', summary: e.target.value })}>
              <option value="">Random saved deck</option>
              {r.summary && !saved.some((d) => d.name === r.summary) && <option>{r.summary}</option>}
              {saved.map((d) => (
                <option key={d.name}>{d.name}</option>
              ))}
            </select>
          )}
          {r.deck === 'generated' && (
            <button className="small" aria-label={`Computer ${i + 1} colors and options`} onClick={() => onGenerate(i)}>
              {r.text ? 'Generate another…' : 'Choose colors and options…'}
            </button>
          )}
          {(r.deck === 'precon' || r.deck === 'random') && (
            <>
              {commander && <select aria-label={`Computer ${i + 1} bracket`} value={r.bracket} onChange={(e) => rule(i, { bracket: Number(e.target.value) })}>
                {BRACKETS.map((b) => (
                  <option key={b.value} value={b.value}>{b.label}</option>
                ))}
              </select>}
              <ColorPips label={`Computer ${i + 1} colors, none for any`} colors={r.colors} onChange={(colors) => rule(i, { colors })} />
              <button className="small" disabled={busy !== null} onClick={() => void look(i)}>
                {busy === i ? 'Making…' : r.text ? 'Another' : 'Look'}
              </button>
            </>
          )}
          {r.summary && r.deck !== 'saved' && <span className="muted small-text bot-summary">{r.summary}</span>}
        </div>
      ))}
      {viewing && <ExportDialog deck={viewing} onClose={() => setViewing(null)} />}
    </div>
  )
}

/** Built-in and saved setups against the computer: pick one to fill the form, or save the form under a name. */
export function PresetBar({ current, apply }: { current: () => PresetData; apply: (d: PresetData) => void }) {
  const { presets, refresh, save, remove } = usePresets()
  const registered = useStore((s) => s.registered)
  const [chosen, setChosen] = useState('')
  const [naming, setNaming] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  useEffect(() => {
    void refresh().catch(() => undefined)
  }, [refresh, registered])
  const pick = (value: string) => {
    setChosen(value)
    setProblem(null)
    const built = BUILT_IN.find((p) => `b:${p.name}` === value)
    const mine = presets.find((p) => `m:${p.name}` === value)
    const data = built?.data ?? (mine ? presetData(mine) : null)
    if (data) apply(data)
    else if (mine) setProblem('This preset cannot be read.')
  }
  const store = async () => {
    try {
      await save(naming ?? '', current())
      setChosen(`m:${(naming ?? '').trim()}`)
      setNaming(null)
      setProblem(null)
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
    }
  }
  const mine = chosen.startsWith('m:') ? chosen.slice(2) : null
  return (
    <div className="preset-bar" data-testid="presets">
      <label>
        Preset
        <select aria-label="Preset" value={chosen} onChange={(e) => pick(e.target.value)}>
          <option value="">Choose a setup…</option>
          <optgroup label="Built in">
            {BUILT_IN.map((p) => (
              <option key={p.name} value={`b:${p.name}`}>{p.name}</option>
            ))}
          </optgroup>
          {presets.length > 0 && (
            <optgroup label="Mine">
              {presets.map((p) => (
                <option key={p.name} value={`m:${p.name}`}>{p.name}</option>
              ))}
            </optgroup>
          )}
        </select>
      </label>
      {naming === null ? (
        <button className="link" onClick={() => setNaming(mine ?? '')}>Save as preset…</button>
      ) : (
        <span className="preset-name">
          <input aria-label="Preset name" value={naming} maxLength={40} placeholder="Name" onChange={(e) => setNaming(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void store()} autoFocus />
          <button className="small" onClick={() => void store()} disabled={!naming.trim()}>Save</button>
          <button className="link" onClick={() => setNaming(null)}>Cancel</button>
        </span>
      )}
      {mine && naming === null && (
        <button className="link" onClick={() => void remove(mine).then(() => setChosen(''))}>
          Delete
        </button>
      )}
      {problem && <span className="bad small-text" role="alert">{problem}</span>}
    </div>
  )
}
