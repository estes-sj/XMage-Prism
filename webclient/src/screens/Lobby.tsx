import { WhatsChanged } from './lobby/WhatsChanged'
import { useLobbyNotice } from '../lib/useDocs'
import { useEffect, useState } from 'react'
import { SAMPLE_DECKS } from '../sampleDecks'
import { useStore } from '../state/store'
import { Pips } from './Login'
import { ExportDialog, GenerateDialog } from './deck/DeckDialogs'
import { toText, count, type Deck } from '../lib/deckModel'
import { MAX_DECKS, useDecks } from '../lib/savedDecks'
import { useUi } from '../lib/useUi'
import type { GeneratedDeck, SetInfo } from '../protocol/dto'
import { TablesPanel } from './lobby/TablesPanel'
import { FinishedMatches, Players, RoomChat } from './lobby/RoomPanels'
import { Motd } from './lobby/Motd'
import { AboutDialog, FeedbackDialog } from './lobby/Dialogs'
import { AccountDialog } from './Account'
import { useDeckConfirm } from './lobby/DeckConfirm'

const COMMANDER_GAME = 'Commander Two Player Duel'
const COMMANDER_FFA = 'Commander Free For All'
const COMMANDER_DECK = 'Variant Magic - Commander'
const isCommander = (name: string) => /Commander|Brawl|Oathbreaker|Tiny Leaders/i.test(name)

/** The player's saved decks: on the server for a registered name, in this browser otherwise. */
function SavedDecks() {
  const { decks, local, refresh, remove, upload } = useDecks()
  const registered = useStore((s) => s.registered)
  const setDeckText = useStore((s) => s.setDeckText)
  const editDeck = useUi((s) => s.editDeck)
  const [problem, setProblem] = useState<string | null>(null)
  const run = (p: Promise<void>) => void p.then(() => setProblem(null), (e: unknown) => setProblem(e instanceof Error ? e.message : String(e)))
  useEffect(() => run(refresh()), [refresh, registered])

  return (
    <div className="saved-decks" data-testid="saved-decks">
      <div className="row">
        <strong>Saved decks</strong>
        <span className="muted small-text">
          {decks.length}/{MAX_DECKS} {registered ? 'on the server' : 'in this browser, register your name to keep them on the server'}
        </span>
      </div>
      {local.length > 0 && (
        <div className="row wrap small-text">
          {local.length} deck{local.length > 1 ? 's' : ''} saved in this browser.
          <button className="small" onClick={() => run(upload())}>
            Copy to the server
          </button>
        </div>
      )}
      {decks.map((d) => (
        <div key={d.name} className="row saved-deck">
          <span className="name" title={d.name}>
            {d.name}
          </span>
          <span className="muted small-text">{d.cards} cards</span>
          <span className="spacer" />
          <button className="small" onClick={() => setDeckText(d.text)} title="Use this deck in the lobby">
            Use
          </button>
          <button className="small" onClick={() => editDeck(d)}>
            Edit
          </button>
          <button className="small danger" onClick={() => window.confirm(`Delete the saved deck “${d.name}”?`) && run(remove(d.name))}>
            Delete
          </button>
        </div>
      ))}
      {problem && <div className="bad small-text">{problem}</div>}
    </div>
  )
}

function DeckBox({ deckType }: { deckType: string }) {
  const deckText = useStore((s) => s.deckText)
  const setDeckText = useStore((s) => s.setDeckText)
  const preview = useStore((s) => s.deckPreview)
  const previewDeck = useStore((s) => s.previewDeck)
  const total = (rows: { count: number }[]) => rows.reduce((n, r) => n + r.count, 0)
  const setEditorOpen = useUi((s) => s.setDeckEditorOpen)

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
      </div>
      <SavedDecks />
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
          {!!preview.missing?.length && (
            <button className="small" onClick={() => setEditorOpen(true)} data-testid="see-suggestions">
              See suggestions in deck editor
            </button>
          )}
        </div>
      )}
    </section>
  )
}

const TIME_LIMITS = ['NONE', 'MIN___5', 'MIN__10', 'MIN__15', 'MIN__20', 'MIN__25', 'MIN__30', 'MIN__35', 'MIN__40', 'MIN__45', 'MIN__50', 'MIN__55', 'MIN__60', 'MIN__90', 'MIN_120']
const BUFFERS = ['NONE', 'SEC__01', 'SEC__02', 'SEC__03', 'SEC__05', 'SEC__10', 'SEC__15', 'SEC__20', 'SEC__25', 'SEC__30']
const label = (v: string) => (v === 'NONE' ? 'None' : v.replace(/^MIN_+/, '').replace(/^SEC_+/, '') + (v.startsWith('MIN') ? ' min' : ' s'))
const MULLIGANS: [string, string][] = [
  ['GAME_DEFAULT', 'Game default'],
  ['VANCOUVER', 'Vancouver'],
  ['PARIS', 'Paris'],
  ['LONDON', 'London'],
  ['SMOOTHED_LONDON', 'Smoothed London'],
  ['CANADIAN_HIGHLANDER', 'Canadian Highlander'],
]

const DEFAULT_OPTIONS = {
  password: '',
  winsNeeded: 1,
  skillLevel: 'CASUAL',
  timeLimit: 'NONE',
  bufferTime: 'NONE',
  attackOption: 'MULTIPLE',
  range: 'ALL',
  mulligan: 'GAME_DEFAULT',
  freeMulligans: 0,
  rollbacks: true,
  spectators: true,
  rated: false,
  quitRatio: 100,
  minRating: 0,
  edhPowerLevel: 100,
  skill: 2,
}

function NewGame({ deckType, setDeckType }: { deckType: string; setDeckType: (t: string) => void }) {
  const serverState = useStore((s) => s.serverState)
  const deckText = useStore((s) => s.deckText)
  const createTable = useStore((s) => s.createTable)
  const username = useStore((s) => s.username)
  const [gameType, setGameType] = useState(COMMANDER_FFA)
  const [computers, setComputers] = useState(2)
  const [humans, setHumans] = useState(0)
  const [aiKind, setAiKind] = useState('COMPUTER_MAD')
  const [options, setOptions] = useState(DEFAULT_OPTIONS)
  const vsAi = computers > 0
  // the gateway's MONTE_CARLO_MIN_SKILL: Monte Carlo plays badly on short think times
  const minSkill = aiKind === 'COMPUTER_MONTE_CARLO' ? 4 : 1
  const rpc = useStore((s) => s.rpc)
  const [aiDeck, setAiDeck] = useState<'random' | 'same' | 'generated' | 'saved'>('random')
  const [problem, setProblem] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [aiText, setAiText] = useState('')
  const [aiSummary, setAiSummary] = useState('')
  /** the computer's deck as entries, kept to view and export it */
  const [aiShown, setAiShown] = useState<Deck | null>(null)
  const [exporting, setExporting] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [sets, setSets] = useState<SetInfo[]>([])
  const saved = useDecks((s) => s.decks)
  const type = serverState?.gameTypes.find((g) => g.name === gameType)
  const players = 1 + computers + humans
  const kindMismatch = isCommander(gameType) !== isCommander(deckType)
  const [seeded, setSeeded] = useState(false)
  // the server's own list decides whether the commander free for all type exists and how many seats it needs
  useEffect(() => {
    if (seeded || !serverState) return
    setSeeded(true)
    const found = serverState.gameTypes.find((g) => g.name === COMMANDER_FFA)
    if (found) {
      setGameType(found.name)
      setComputers(Math.max(1, found.minPlayers - 1))
    } else setGameType('Two Player Duel')
  }, [serverState, seeded])
  const sizeOk = !type || (players >= type.minPlayers && players <= type.maxPlayers)
  const setOpt = <K extends keyof typeof DEFAULT_OPTIONS>(key: K, value: (typeof DEFAULT_OPTIONS)[K]) => setOptions((o) => ({ ...o, [key]: value }))
  const takeGenerated = (deck: GeneratedDeck) => {
    setAiText(toText({ name: '', main: deck.main, side: deck.sideboard }))
    setAiShown({ name: 'computer-deck', main: deck.main, side: deck.sideboard })
    setAiSummary(`${count(deck.main)} cards${deck.sideboard.length ? ' with a commander' : ''}${deck.notes[0] ? `. ${deck.notes[0]}` : ''}`)
    setGenerating(false)
  }
  /** Makes the random deck now, with the options the server uses for a computer seat, so it can be looked at and exported. */
  const previewRandom = async () => {
    const commander = isCommander(gameType)
    const options = { colors: 'XX', format: 'all', size: commander ? 100 : 60, singleton: commander, artifacts: false, nonBasicLands: false, colorless: false, commander, customDistribution: false, creaturePercent: 38, nonCreaturePercent: 21, landPercent: 41, curve: 'default' }
    try {
      takeGenerated((await rpc<{ deck: GeneratedDeck }>('deckGenerate', { options })).deck)
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
    }
  }
  const pickSaved = (name: string) => {
    const d = saved.find((x) => x.name === name)
    if (!d) return
    setAiText(d.text)
    setAiSummary(name)
    void rpc<{ deck: { main: Deck['main']; sideboard: Deck['side'] } }>('deckPreview', { text: d.text, deckType: '' }).then(
      (r) => setAiShown({ name, main: r.deck.main, side: r.deck.sideboard }),
      (e: unknown) => setProblem(e instanceof Error ? e.message : String(e)),
    )
  }
  const openGenerator = () => {
    if (!sets.length) void rpc<{ sets: SetInfo[] }>('cardSets').then((r) => setSets(r.sets))
    setGenerating(true)
  }
  /** A game type with a different size gets the seats it needs: the rest of the table is filled with computers. */
  const chooseType = (name: string) => {
    setGameType(name)
    const t = serverState?.gameTypes.find((g) => g.name === name)
    if (t && (1 + computers + humans < t.minPlayers || 1 + computers + humans > t.maxPlayers)) {
      // a table for people stays one: its open seats grow to the size the game needs
      const open = computers === 0
      setComputers(open ? 0 : Math.max(1, t.minPlayers - 1))
      setHumans(open ? Math.max(1, t.minPlayers - 1) : 0)
    }
  }
  const { confirm: confirmDeck, dialog: deckDialog } = useDeckConfirm()
  /** Asks which deck to play first (which also checks it against the rules), so a refusal is explained here rather than by the server afterwards. */
  const create = (over: Partial<Parameters<typeof createTable>[0]> = {}) => {
    if (creating) return
    setProblem(null)
    // busy during the deck check too, so a second click cannot make a second table
    setCreating(true)
    void confirmDeck(over.deckType ?? deckType, () => void make(over)).finally(() => setCreating(false))
  }
  const make = async (over: Partial<Parameters<typeof createTable>[0]>) => {
    setCreating(true)
    try {
      await createTable({
        name: `${username}'s game`,
        gameType,
        deckType,
        // read now: the deck may have been swapped in the question
        deckText: useStore.getState().deckText,
        seats: [...Array<string>(computers).fill(aiKind), ...Array<string>(humans).fill('HUMAN')],
        aiDeckText: vsAi && (aiDeck === 'generated' || aiDeck === 'saved' || (aiDeck === 'random' && aiText)) ? aiText : undefined,
        aiRandom: vsAi && aiDeck === 'random' && !aiText,
        ...options,
        skill: Math.max(options.skill, minSkill),
        ...over,
      })
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
    } finally {
      setCreating(false)
    }
  }
  /** The original's quick start buttons: a table with computers only, started by the owner in the lobby. */
  const quick = (seats: number) => {
    const freeForAll = serverState?.gameTypes.find((g) => g.minPlayers <= seats && g.maxPlayers >= seats && /free for all/i.test(g.name))
    const name = seats === 2 ? 'Two Player Duel' : freeForAll?.name
    if (!name) return
    create({ gameType: name, deckType: 'Constructed - Freeform', seats: Array<string>(seats - 1).fill('COMPUTER_MAD'), aiDeckText: undefined, aiRandom: false })
  }

  return (
    <section className="card-panel">
      <h2>New game</h2>
      <div className="row wrap">
        <button className="small" onClick={() => { chooseType('Two Player Duel'); setDeckType('Constructed - Freeform') }}>
          Duel
        </button>
        <button className="small" onClick={() => { chooseType(COMMANDER_GAME); setDeckType(COMMANDER_DECK) }}>
          Commander duel
        </button>
        <button className="small" disabled={!deckText.trim()} onClick={() => quick(2)} data-testid="quick-2">
          Quick 2 player
        </button>
        <button className="small" disabled={!deckText.trim()} onClick={() => quick(4)} data-testid="quick-4">
          Quick 4 player
        </button>
      </div>
      <label>
        Game type
        <select value={gameType} onChange={(e) => chooseType(e.target.value)}>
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
        <input type="checkbox" checked={vsAi} onChange={(e) => { setComputers(e.target.checked ? Math.max(1, (type?.minPlayers ?? 2) - 1) : 0); setHumans(e.target.checked ? 0 : Math.max(1, (type?.minPlayers ?? 2) - 1)) }} /> Play against the computer (turn off to open the table for other people)
      </label>
      <div className="row wrap seats" data-testid="seats">
        <label className="inline">
          Computer opponents
          <input type="number" min={0} max={9} value={computers} onChange={(e) => setComputers(Math.max(0, Number(e.target.value) || 0))} />
        </label>
        <label className="inline">
          Open seats
          <input type="number" min={0} max={9} value={humans} onChange={(e) => setHumans(Math.max(0, Number(e.target.value) || 0))} />
        </label>
        {vsAi && (
          <select value={aiKind} aria-label="Kind of computer player" onChange={(e) => setAiKind(e.target.value)}>
            <option value="COMPUTER_MAD">Computer (mad)</option>
            {serverState?.playerTypes?.includes('COMPUTER_MONTE_CARLO') && <option value="COMPUTER_MONTE_CARLO">Computer (monte carlo)</option>}
          </select>
        )}
        {vsAi && (
          <label className="inline" title="Higher thinks deeper and longer: up to 3 seconds a decision per level">
            Computer skill
            <select value={Math.max(options.skill, minSkill)} onChange={(e) => setOpt('skill', Number(e.target.value))}>
              {Array.from({ length: 11 - minSkill }, (_, i) => (
                <option key={i + minSkill} value={i + minSkill}>{i + minSkill}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      {kindMismatch && (
        <div className="bad small-text" data-testid="mismatch">
          {isCommander(gameType) ? `${gameType} needs a commander deck, but the deck rules are ${deckType}.` : `${gameType} is not a commander game, but the deck rules are ${deckType}.`} Change one of them.
        </div>
      )}
      {!sizeOk && type && (
        <div className="bad small-text">
          {type.name} needs {type.minPlayers === type.maxPlayers ? type.minPlayers : `${type.minPlayers} to ${type.maxPlayers}`} players, this table has {players}.
        </div>
      )}
      {vsAi && (
        <div className="ai-deck" data-testid="ai-deck">
          <label>
            The computer plays
            <select value={aiDeck} onChange={(e) => { setAiDeck(e.target.value as typeof aiDeck); setAiText(''); setAiSummary(''); setAiShown(null) }}>
              <option value="random">A random deck</option>
              <option value="same">The same deck as mine</option>
              <option value="generated">A random deck, I pick the colours</option>
              {saved.length > 0 && <option value="saved">One of my saved decks</option>}
            </select>
          </label>
          {aiDeck === 'random' && (
            <div className="row wrap">
              <button className="small" onClick={() => void previewRandom()}>{aiText ? 'Another random deck' : 'Look at the deck first'}</button>
              <span className="muted small-text">{aiText ? `${aiSummary}. Every computer plays this deck.` : 'Each computer gets its own random deck'}</span>
            </div>
          )}
          {aiDeck === 'generated' && (
            <div className="row wrap">
              <button className="small" onClick={openGenerator}>
                {aiText ? 'Generate another…' : 'Choose colours and options…'}
              </button>
              <span className="muted small-text">{aiText ? aiSummary : 'Pick colours first'}</span>
            </div>
          )}
          {aiShown && aiText && <button className="small" onClick={() => setExporting(true)}>View or export the deck</button>}
          {aiDeck === 'saved' && (
            <select value="" aria-label="The computer's saved deck" onChange={(e) => pickSaved(e.target.value)}>
              <option value="">{aiSummary || 'Pick a saved deck…'}</option>
              {saved.map((d) => (
                <option key={d.name}>{d.name}</option>
              ))}
            </select>
          )}
        </div>
      )}
      <details className="table-options" data-testid="table-options">
        <summary>Table options</summary>
        <label className="row-field">
          <span>Password</span>
          <input value={options.password} onChange={(e) => setOpt('password', e.target.value)} autoComplete="off" />
        </label>
        <label className="row-field">
          <span>Games to win</span>
          <input type="number" min={1} max={5} value={options.winsNeeded} onChange={(e) => setOpt('winsNeeded', Math.min(5, Math.max(1, Number(e.target.value) || 1)))} />
        </label>
        <label className="row-field">
          <span>Skill level</span>
          <select value={options.skillLevel} onChange={(e) => setOpt('skillLevel', e.target.value)}>
            <option value="BEGINNER">Beginner</option>
            <option value="CASUAL">Casual</option>
            <option value="SERIOUS">Serious</option>
          </select>
        </label>
        <label className="row-field">
          <span>Time limit</span>
          <select value={options.timeLimit} onChange={(e) => setOpt('timeLimit', e.target.value)}>
            {TIME_LIMITS.map((t) => (
              <option key={t} value={t}>{label(t)}</option>
            ))}
          </select>
        </label>
        <label className="row-field">
          <span>Extra time per action</span>
          <select value={options.bufferTime} onChange={(e) => setOpt('bufferTime', e.target.value)}>
            {BUFFERS.map((t) => (
              <option key={t} value={t}>{label(t)}</option>
            ))}
          </select>
        </label>
        <label className="row-field">
          <span>Mulligan</span>
          <select value={options.mulligan} onChange={(e) => setOpt('mulligan', e.target.value)}>
            {MULLIGANS.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </label>
        <label className="row-field">
          <span>Free mulligans</span>
          <input type="number" min={0} max={5} value={options.freeMulligans} onChange={(e) => setOpt('freeMulligans', Math.min(5, Math.max(0, Number(e.target.value) || 0)))} />
        </label>
        {type?.name && players > 2 && (
          <>
            <label className="row-field">
              <span>Attack</span>
              <select value={options.attackOption} onChange={(e) => setOpt('attackOption', e.target.value)}>
                <option value="LEFT">Attack left</option>
                <option value="RIGHT">Attack right</option>
                <option value="MULTIPLE">Attack multiple players</option>
              </select>
            </label>
            <label className="row-field">
              <span>Range of influence</span>
              <select value={options.range} onChange={(e) => setOpt('range', e.target.value)}>
                <option value="ALL">All</option>
                <option value="ONE">One</option>
                <option value="TWO">Two</option>
              </select>
            </label>
          </>
        )}
        <label className="row-field">
          <span>Minimum rating</span>
          <input type="number" min={0} max={3000} value={options.minRating} onChange={(e) => setOpt('minRating', Math.max(0, Number(e.target.value) || 0))} />
        </label>
        <label className="row-field">
          <span>Highest quit ratio %</span>
          <input type="number" min={0} max={100} value={options.quitRatio} onChange={(e) => setOpt('quitRatio', Math.min(100, Math.max(0, Number(e.target.value) || 0)))} />
        </label>
        <label className="row-field">
          <span>Commander power level</span>
          <input type="number" min={1} max={100} value={options.edhPowerLevel} onChange={(e) => setOpt('edhPowerLevel', Math.min(100, Math.max(1, Number(e.target.value) || 100)))} />
        </label>
        <label className="check-row">
          <input type="checkbox" checked={options.rollbacks} onChange={(e) => setOpt('rollbacks', e.target.checked)} />
          <span>Allow rollbacks if everyone agrees</span>
        </label>
        <label className="check-row">
          <input type="checkbox" checked={options.spectators} onChange={(e) => setOpt('spectators', e.target.checked)} />
          <span>Allow spectators</span>
        </label>
        <label className="check-row">
          <input type="checkbox" checked={options.rated} onChange={(e) => setOpt('rated', e.target.checked)} />
          <span>Rated</span>
        </label>
      </details>
      {exporting && aiShown && <ExportDialog deck={aiShown} onClose={() => setExporting(false)} />}
      {generating && <GenerateDialog sets={sets} title="A deck for the computer" submit="Use this deck" onClose={() => setGenerating(false)} onResult={takeGenerated} />}
      <button
        className="primary"
        disabled={!deckText.trim() || !sizeOk || kindMismatch || creating || (vsAi && (aiDeck === 'generated' || aiDeck === 'saved') && !aiText)}
        title={!deckText.trim() ? 'Load or paste a deck first' : vsAi && (aiDeck === 'generated' || aiDeck === 'saved') && !aiText ? 'Pick the computer’s deck first' : undefined}
        onClick={() => create()}
        data-testid="create-table"
      >
        {creating ? 'Creating…' : vsAi ? 'Create table and play' : 'Create table'}
      </button>
      {problem && (
        <div className="bad problem" role="alert" data-testid="create-problem">
          {problem}
        </div>
      )}
      {deckDialog}
    </section>
  )
}

export function Lobby() {
  const refresh = useStore((s) => s.refreshLobby)
  const username = useStore((s) => s.username)
  const disconnect = useStore((s) => s.disconnect)
  const [deckType, setDeckType] = useState(COMMANDER_DECK)
  const about = useUi((s) => s.aboutOpen)
  const setAbout = useUi((s) => s.setAboutOpen)
  const feedback = useUi((s) => s.feedbackOpen)
  const setFeedback = useUi((s) => s.setFeedbackOpen)
  const registered = useStore((s) => s.registered)
  const [account, setAccount] = useState(false)
  const notice = useLobbyNotice()

  useEffect(() => {
    const timer = setInterval(() => void refresh(), 3000)
    return () => clearInterval(timer)
  }, [refresh])

  return (
    <div className="lobby">
      {notice && <div className="ip-note">{notice}</div>}
      <header className="topbar">
        <h1 className="wordmark">XMage</h1>
        <Pips />
        <span className="muted">Signed in as {username}</span>
        <span className="spacer" />
        {registered && (
          <button className="small" onClick={() => setAccount(true)} data-testid="account-button">
            Account
          </button>
        )}
        <button className="small" onClick={() => setAbout(true)}>
          About
        </button>
        <button className="small" onClick={() => setFeedback(true)}>
          Feedback
        </button>
        <button className="small" onClick={disconnect}>
          Sign out
        </button>
      </header>
      <WhatsChanged />
      <Motd />
      <div className="lobby-grid">
        <div className="lobby-setup">
          <div className="lobby-col lobby-new">
            <NewGame deckType={deckType} setDeckType={setDeckType} />
          </div>
          <div className="lobby-col lobby-deck">
            <DeckBox deckType={deckType} />
          </div>
        </div>
        <div className="lobby-main">
          <div className="lobby-col lobby-tables">
            <TablesPanel />
            <FinishedMatches />
          </div>
          <div className="lobby-col lobby-social">
            <Players />
            <RoomChat />
          </div>
        </div>
      </div>
      {account && <AccountDialog onClose={() => setAccount(false)} />}
      {about && <AboutDialog onClose={() => setAbout(false)} />}
      {feedback && <FeedbackDialog onClose={() => setFeedback(false)} />}
    </div>
  )
}
