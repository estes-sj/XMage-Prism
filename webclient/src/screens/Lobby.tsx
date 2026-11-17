import { useEffect, useState } from 'react'
import { SAMPLE_DECKS } from '../sampleDecks'
import { useStore } from '../state/store'
import { Pips } from './Login'
import { GenerateDialog } from './deck/DeckDialogs'
import { loadSaved, toText, count } from '../lib/deckModel'
import { useUi } from '../lib/useUi'
import type { GeneratedDeck, SetInfo } from '../protocol/dto'
import type { Table } from '../protocol/messages'

const COMMANDER_GAME = 'Commander Two Player Duel'
const COMMANDER_DECK = 'Variant Magic - Commander'

function DeckBox({ deckType }: { deckType: string }) {
  const deckText = useStore((s) => s.deckText)
  const setDeckText = useStore((s) => s.setDeckText)
  const preview = useStore((s) => s.deckPreview)
  const previewDeck = useStore((s) => s.previewDeck)
  const total = (rows: { count: number }[]) => rows.reduce((n, r) => n + r.count, 0)
  const setEditorOpen = useUi((s) => s.setDeckEditorOpen)
  const saved = loadSaved()

  return (
    <section className="card-panel">
      <h2>Your deck</h2>
      <textarea
        value={deckText}
        onChange={(e) => setDeckText(e.target.value)}
        rows={12}
        spellCheck={false}
        placeholder={'Paste a decklist:\n4 Lightning Bolt\n20 Mountain\n\n(blank line, then sideboard or commander)'}
      />
      <div className="row wrap">
        <button onClick={() => void previewDeck(deckText, deckType)} disabled={!deckText.trim()}>
          Check deck
        </button>
        {SAMPLE_DECKS.map((d) => (
          <button key={d.name} className="small" onClick={() => setDeckText(d.text)}>
            Load: {d.name}
          </button>
        ))}
      </div>
      <div className="row wrap">
        <button className="small primary" onClick={() => setEditorOpen(true)} data-testid="open-editor">
          Deck editor
        </button>
        {Object.keys(saved).length > 0 && (
          <select
            className="small-select"
            value=""
            aria-label="Load a saved deck"
            onChange={(e) => e.target.value && setDeckText(toText(saved[e.target.value]))}
          >
            <option value="">Saved decks…</option>
            {Object.keys(saved).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        )}
      </div>
      {preview && (
        <div className="preview">
          <div>
            {total(preview.main)} main · {total(preview.sideboard)} sideboard / commander{' '}
            <strong className={preview.valid ? 'ok' : 'bad'}>{preview.valid ? `valid for ${deckType}` : `not valid for ${deckType}`}</strong>
          </div>
          {[...preview.errors, ...preview.validationErrors].map((e, i) => (
            <div key={i} className="bad small-text">
              {e}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function NewGame({ deckType, setDeckType }: { deckType: string; setDeckType: (t: string) => void }) {
  const serverState = useStore((s) => s.serverState)
  const deckText = useStore((s) => s.deckText)
  const createTable = useStore((s) => s.createTable)
  const username = useStore((s) => s.username)
  const [gameType, setGameType] = useState('Two Player Duel')
  const [vsAi, setVsAi] = useState(true)
  const rpc = useStore((s) => s.rpc)
  const [aiDeck, setAiDeck] = useState<'same' | 'generated' | 'saved'>('same')
  const [aiText, setAiText] = useState('')
  const [aiSummary, setAiSummary] = useState('')
  const [generating, setGenerating] = useState(false)
  const [sets, setSets] = useState<SetInfo[]>([])
  const saved = loadSaved()
  const takeGenerated = (deck: GeneratedDeck) => {
    setAiText(toText({ name: '', main: deck.main, side: deck.sideboard }))
    setAiSummary(`${count(deck.main)} cards${deck.sideboard.length ? ' with a commander' : ''}${deck.notes[0] ? `. ${deck.notes[0]}` : ''}`)
    setGenerating(false)
  }
  const openGenerator = () => {
    if (!sets.length) void rpc<{ sets: SetInfo[] }>('cardSets').then((r) => setSets(r.sets))
    setGenerating(true)
  }

  return (
    <section className="card-panel">
      <h2>New game</h2>
      <div className="row wrap">
        <button className="small" onClick={() => { setGameType('Two Player Duel'); setDeckType('Constructed - Freeform') }}>
          Duel
        </button>
        <button className="small" onClick={() => { setGameType(COMMANDER_GAME); setDeckType(COMMANDER_DECK) }}>
          Commander duel
        </button>
      </div>
      <label>
        Game type
        <select value={gameType} onChange={(e) => setGameType(e.target.value)}>
          {(serverState?.gameTypes ?? []).map((g) => (
            <option key={g.name}>{g.name}</option>
          ))}
        </select>
      </label>
      <label>
        Deck rules
        <select value={deckType} onChange={(e) => setDeckType(e.target.value)}>
          {(serverState?.deckTypes ?? []).map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </label>
      <label className="check">
        <input type="checkbox" checked={vsAi} onChange={(e) => setVsAi(e.target.checked)} /> Play against the computer
      </label>
      {vsAi && (
        <div className="ai-deck" data-testid="ai-deck">
          <label>
            The computer plays
            <select value={aiDeck} onChange={(e) => setAiDeck(e.target.value as typeof aiDeck)}>
              <option value="same">The same deck as mine</option>
              <option value="generated">A random deck</option>
              {Object.keys(saved).length > 0 && <option value="saved">One of my saved decks</option>}
            </select>
          </label>
          {aiDeck === 'generated' && (
            <div className="row wrap">
              <button className="small" onClick={openGenerator}>
                {aiText ? 'Generate another…' : 'Choose colours and options…'}
              </button>
              <span className="muted small-text">{aiText ? aiSummary : 'Pick colours first'}</span>
            </div>
          )}
          {aiDeck === 'saved' && (
            <select value="" aria-label="The computer's saved deck" onChange={(e) => e.target.value && (setAiText(toText(saved[e.target.value])), setAiSummary(e.target.value))}>
              <option value="">{aiSummary || 'Pick a saved deck…'}</option>
              {Object.keys(saved).map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          )}
        </div>
      )}
      {generating && <GenerateDialog sets={sets} title="A deck for the computer" submit="Use this deck" onClose={() => setGenerating(false)} onResult={takeGenerated} />}
      <button
        className="primary"
        disabled={!deckText.trim() || (vsAi && aiDeck !== 'same' && !aiText)}
        title={vsAi && aiDeck !== 'same' && !aiText ? 'Pick the computer’s deck first' : undefined}
        onClick={() => void createTable({ name: `${username}'s game`, gameType, deckType, deckText, vsAi, aiDeckText: vsAi && aiDeck !== 'same' ? aiText : undefined })}
      >
        Create table
      </button>
    </section>
  )
}

function TableRow({ table }: { table: Table }) {
  const username = useStore((s) => s.username)
  const deckText = useStore((s) => s.deckText)
  const joinTable = useStore((s) => s.joinTable)
  const addAi = useStore((s) => s.addAi)
  const startMatch = useStore((s) => s.startMatch)

  const seated = table.seats.filter((s) => s.name)
  const full = seated.length >= table.seats.length
  const mine = table.seats.some((s) => s.name === username)
  const owner = table.owned
  const waiting = table.state === 'WAITING'
  const ready = table.state === 'READY_TO_START'

  return (
    <tr>
      <td>{table.name}</td>
      <td>{table.gameType}</td>
      <td className="small-text">{table.deckType}</td>
      <td>{seated.map((s) => s.name).join(' vs ') || '—'}</td>
      <td>{table.state}</td>
      <td className="row">
        {waiting && !mine && !full && (
          <button className="small primary" disabled={!deckText.trim()} onClick={() => void joinTable(table.id, deckText)}>
            Join
          </button>
        )}
        {waiting && owner && !full && (
          <button className="small" disabled={!deckText.trim()} onClick={() => void addAi(table.id, deckText)}>
            Add AI
          </button>
        )}
        {ready && owner && (
          <button className="small primary" onClick={() => void startMatch(table.id)}>
            Start
          </button>
        )}
      </td>
    </tr>
  )
}

export function Lobby() {
  const tables = useStore((s) => s.tables)
  const refresh = useStore((s) => s.refreshLobby)
  const username = useStore((s) => s.username)
  const disconnect = useStore((s) => s.disconnect)
  const [deckType, setDeckType] = useState('Constructed - Freeform')

  useEffect(() => {
    const timer = setInterval(() => void refresh(), 3000)
    return () => clearInterval(timer)
  }, [refresh])

  return (
    <div className="lobby">
      <header className="topbar">
        <h1 className="wordmark">XMage</h1>
        <Pips />
        <span className="muted">Signed in as {username}</span>
        <span className="spacer" />
        <button className="small" onClick={disconnect}>
          Sign out
        </button>
      </header>
      <div className="lobby-grid">
        <DeckBox deckType={deckType} />
        <NewGame deckType={deckType} setDeckType={setDeckType} />
        <section className="card-panel wide">
          <h2>Open tables</h2>
          <table className="tables">
            <thead>
              <tr>
                <th>Name</th>
                <th>Game</th>
                <th>Rules</th>
                <th>Players</th>
                <th>State</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {tables.map((t) => (
                <TableRow key={t.id} table={t} />
              ))}
              {tables.length === 0 && (
                <tr>
                  <td colSpan={6} className="muted">
                    No tables yet. Create one to start playing.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  )
}
