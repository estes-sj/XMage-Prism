import { seatOpen } from '../lib/botSeats'
import { useStackedLobby } from '../lib/useShortScreen'
import { RecordPage } from './lobby/RecordPage'
import { Shelf } from './lobby/Shelf'
import { lessonsSeen, seeLessons } from '../demo/lessonsSeen'
import { WhatsChanged } from './lobby/WhatsChanged'
import { PATREON_URL, useDiscordUrl, useLobbyNotice, useSignInPlaces } from '../lib/useDocs'
import { useFlip } from '../lib/useFlip'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { TOUCH } from '../lib/touch'
import { SAMPLE_DECKS } from '../sampleDecks'
import { useStore } from '../state/store'
import { ExportDialog, GenerateDialog } from './deck/DeckDialogs'
import { toText, faceOf, count, statsOf, deckColors, toCard, TYPE_ORDER, type Deck } from '../lib/deckModel'
import { artByName, imageCandidates } from '../images/resolver'
import { SongButtons } from '../components/NowPlaying'
import { CardZoom, useZoom } from '../components/CardZoom'
import type { Card } from '../protocol/messages'
import { MAX_DECKS, bareName, deckNameOf, folderOf, inFolder, useDecks } from '../lib/savedDecks'
import { useUi } from '../lib/useUi'
import { SKILL_WORDS, formatName, thinkText } from '../lib/plainWords'
import { deckFix } from '../lib/deckFit'
import { liftDeckArt } from '../lib/deckLift'
import { keepReady, readyDeck, readyName } from '../lib/readyDeck'
import type { DeckEntry, DeckPreview, GeneratedDeck, SetInfo } from '../protocol/dto'
import { isWaiting, TablesPanel } from './lobby/TablesPanel'
import { WaitingCard } from './lobby/WaitingCard'
import { FinishedMatches, Players, RoomChat, useRoomUsers } from './lobby/RoomPanels'
import { CHANGES } from '../changelog'
import { Motd, useServerMessages } from './lobby/Motd'
import { Rich } from '../lib/richText'
import { AboutDialog, FeedbackDialog } from './lobby/Dialogs'
import { AccountDialog, CreateAccountDialog } from './Account'
import { useDeckConfirm } from './lobby/DeckConfirm'
import { DeckInside } from './lobby/DeckInside'
import { sleeveUrl } from '../lib/seatArt'
import { Challenges } from './lobby/Challenges'
import { SealedPage } from './lobby/SealedPage'
import { PuzzlesPage } from './lobby/PuzzlesPage'
import { DraftPage } from './lobby/DraftPage'
import { Friends, InviteBar } from './lobby/Friends'
import { LegalNotice } from './lobby/LegalNotice'
import { AnswerDialog, InboxBar, InboxDialog, useNewAnswers } from './lobby/Inbox'
import { keepSetup, readSetups, setupLabel } from '../lib/setups'
import { ColorPips, aiLabel, BRACKETS, ComputerRows, PresetBar, botSummary, bracketName, drawDecks, makeBotDeck, makeReady, newBot, seatOptions, useDeckBracket } from './lobby/Computers'
import type { BotSetup, PresetData } from '../lib/presets'
import { askText, confirmBox } from '../lib/ask'
import { deckTypesFor } from '../lib/deckRules'
import { FIRST_FORMATS, FORMATS, type Format } from '../lib/formats'
import { useKept } from '../lib/useKept'
import { Pill, isBack, viewSwap } from '../lib/viewSwap'
import { LOBBY_PAGE_KEY, NAV, PAGES, type LobbyPage } from '../lib/lobbyNav'
import { SettingsPage } from './lobby/SettingsPage'
import { GearIcon, StarIcon } from '../components/icons'
import { avatarFor, avatarUrl } from '../lib/looks'
import { RoomPick, roomName } from '../components/RoomPick'
import { useSettings } from '../lib/useSettings'

const COMMANDER_GAME = 'Commander Two Player Duel'
const COMMANDER_FFA = 'Commander Free For All'
const COMMANDER_DECK = 'Variant Magic - Commander'
const isCommander = (name: string) => /Commander|Brawl|Oathbreaker|Tiny Leaders/i.test(name)

/** The brackets are for 100 cards from all of Magic, as on the server (BotDecks.make). */
const hasBrackets = (gameType: string, deckType: string) => isCommander(gameType) && /Commander/.test(deckType) && !/Penny Dreadful/.test(deckType)

/** The four common games, each tile with a card's art: the set and number pick the printing. */
const MODES = [
  { name: 'Duel', gameType: 'Two Player Duel', deckType: 'Constructed - Freeform', seats: 2, detail: '2 players · 60 cards', about: 'The classic game: any 60 cards, first to bring the other from 20 life to 0.', art: ['C16', '1'] },
  { name: 'Commander Duel', gameType: COMMANDER_GAME, deckType: COMMANDER_DECK, seats: 2, detail: '2 players · free mulligan', about: '100 cards, one of each, led by a legendary creature you can cast again and again.', art: ['DRC', '59'] },
  { name: 'Free For All', gameType: 'Free For All', deckType: 'Constructed - Freeform', seats: 4, detail: '4 players · 60 cards', about: 'Any 60 cards, everyone against everyone. The last one standing wins.', art: ['ONS', '211'] },
  { name: 'Commander Free For All', gameType: COMMANDER_FFA, deckType: COMMANDER_DECK, seats: 4, detail: '4 players · free mulligan', about: '100 cards, one of each, led by a legendary creature. The most played way with friends.', art: ['ELD', '303'] },
]
const artUrl = ([set, number]: string[]) => imageCandidates({ setCode: set, number } as Card, 'art_crop')[0] ?? ''

/** A small map of the table: the seats around it, yours in gold, a crown for a commander game. */
function SeatGlyph({ seats, commander }: { seats: number; commander: boolean }) {
  const at = seats === 2 ? [[13, 5], [13, 21]] : [[13, 4], [22, 13], [13, 22], [4, 13]]
  const you = seats === 2 ? 1 : 2
  return (
    <span className="glyph" aria-hidden="true">
      <svg viewBox="0 0 26 26">
        {seats === 2 ? <rect className="board" x="5" y="11" width="16" height="4" rx="1.5" /> : <rect className="board ring" x="7" y="7" width="12" height="12" rx="2" />}
        {at.map(([x, y], i) => (
          <circle key={i} className={i === you ? 'you' : 'seat'} cx={x} cy={y} r="3.3" />
        ))}
        {commander && <path className="crown" d="M8.5 15.5l1-4 2 2 1.5-3 1.5 3 2-2 1 4z" />}
      </svg>
    </span>
  )
}

/** Whether a section stays open, remembered in this browser. */
function useRemembered(key: string): [boolean, (open: boolean) => void] {
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(key) === '1'
    } catch {
      return false
    }
  })
  const set = (v: boolean) => {
    setOpen(v)
    try {
      localStorage.setItem(key, v ? '1' : '0')
    } catch {
      // storage can be blocked, the choice just is not remembered
    }
  }
  return [open, set]
}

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
          <button className="small danger" onClick={async () => (await confirmBox('Delete this deck?', `Delete the saved deck “${d.name}”?`, 'Delete', { danger: true })) && run(remove(d.name))}>
            Delete
          </button>
        </div>
      ))}
      {problem && <div className="bad small-text">{problem}</div>}
    </div>
  )
}

const TYPE_COLORS: Record<string, string> = { Creature: '#d9744f', Planeswalker: '#d06fa0', Instant: '#6f9bd1', Sorcery: '#8f7fd0', Enchantment: '#c9a24a', Artifact: '#b7a98f', Battle: '#c77d5a', Land: '#5d8a5f' }
const PIP_COLORS: Record<string, string> = { W: '#f3ecd0', U: '#5aa6dc', B: '#9a8f94', R: '#e0735a', G: '#4f9a62' }
const COLOR_NAMES: Record<string, string> = { W: 'White', U: 'Blue', B: 'Black', R: 'Red', G: 'Green' }

const total = (rows: { count: number }[]) => rows.reduce((n, r) => n + r.count, 0)
const commanderIn = (side: DeckEntry[]) => side.find((e) => e.card?.supertypes.includes('Legendary') && e.card.types.includes('Creature'))

/** The deck to play: a card with its commander (or its most played card), colours, card types and curve, checked against the deck rules as it changes. */
function DeckBox({ deckType, onChecked }: { deckType: string; onChecked?: (key: string) => void }) {
  const deckText = useStore((s) => s.deckText)
  const setDeckText = useStore((s) => s.setDeckText)
  const preview = useStore((s) => s.deckPreview)
  const previewDeck = useStore((s) => s.previewDeck)
  const rpc = useStore((s) => s.rpc)
  const saved = useDecks((s) => s.decks)
  const setEditorOpen = useUi((s) => s.setDeckEditorOpen)
  const editDeck = useUi((s) => s.editDeck)
  // the saved deck you are playing opens as itself, so Save keeps its name and slot
  const openEditor = () => {
    const mine = saved.find((d) => d.text === deckText)
    if (mine) editDeck(mine)
    else setEditorOpen(true)
  }
  const [editOpen, setEditOpen] = useRemembered('xmage.editList')
  // checked a moment after each change, quietly: a half typed list is not an error worth a message
  useEffect(() => {
    if (!deckText.trim()) return void useStore.setState({ deckPreview: null })
    // an answer for a list or rules no longer chosen is dropped
    let current = true
    const timer = setTimeout(() => {
      void rpc<{ deck: DeckPreview }>('deckPreview', { text: deckText, deckType }).then(
        ({ deck }) => {
          if (!current) return
          useStore.setState({ deckPreview: deck })
          onChecked?.(deckType + '\n' + deckText)
        },
        () => undefined,
      )
    }, 600)
    return () => {
      current = false
      clearTimeout(timer)
    }
    // onChecked only reports
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckText, deckType, rpc])

  const main = preview?.main ?? []
  const side = preview?.sideboard ?? []
  const stats = statsOf(main)
  const colors = deckColors({ main, side })
  const commander = commanderIn(side)
  const face = commander ?? [...main].filter((e) => e.card && !e.card.types.includes('Land')).sort((a, b) => b.count - a.count || (b.card?.manaValue ?? 0) - (a.card?.manaValue ?? 0))[0]
  const top = Math.max(1, ...stats.curve)
  const types = TYPE_ORDER.filter((t) => stats.types[t])
  const showList = editOpen || !deckText.trim()
  const deckBracket = useDeckBracket(isCommander(deckType) ? preview : null)
  // hold Z over the deck's card to enlarge it
  const [overFace, setOverFace] = useState(false)
  const zoomed = useZoom(overFace && face?.card ? face.card : null)

  // the deck's own art fills the panel behind it
  const art = face?.card ? imageCandidates(toCard(face.card), 'art_crop')[0] : undefined
  // the last one that was generated keeps a tile until the next, so another deck can be tried and this one taken back
  const ready = readyDeck()
  // the last deck's art stays underneath while the new one fades in over it
  const prevArt = useRef(art)
  useEffect(() => {
    prevArt.current = art
  }, [art])
  return (
    <div className="ps-deck" style={prevArt.current ? ({ '--deck-art': `url("${prevArt.current}")` } as CSSProperties) : undefined}>
      {art && <i key={art} className="ps-art" aria-hidden="true" style={{ '--deck-art': `url("${art}")` } as CSSProperties} />}
      <h2>Your deck</h2>
      {deckText.trim() && (
        <div className="deck-card" data-testid="deck-card" key={face?.name ?? ''}>
          {zoomed && <CardZoom card={toCard(zoomed)} />}
          <div className="deck-info">
            {/* hold Z over the name to see the card */}
            <div className="deck-title" onMouseEnter={() => setOverFace(true)} onMouseLeave={() => setOverFace(false)}>
              {commander?.name ?? (deckText === readyDeck()?.text ? readyDeck()?.name : preview ? `${total(main)} card deck` : 'Checking the deck…')}
              <span className="pips">
                {[...colors].map((c) => (
                  <i key={c} style={{ background: PIP_COLORS[c] }} aria-hidden="true" />
                ))}
                <span className="sr-only">{colors ? [...colors].map((c) => COLOR_NAMES[c]).join(', ') : 'Colorless'}</span>
              </span>
            </div>
            {preview && (
              <>
                <div className="deck-meta">
                  {total(main) + total(side)} cards · {formatName(deckType)}
                </div>
                {deckBracket && (
                  <span className="deck-bracket" title={deckBracket.why} data-testid="deck-bracket">
                    Bracket {bracketName(deckBracket.bracket)}
                  </span>
                )}
                <span className={`deck-valid ${preview.valid ? 'ok' : 'bad'}`} title={[...preview.errors, ...preview.validationErrors].join('\n') || undefined}>
                  {preview.valid ? `✓ Valid for ${formatName(deckType)}` : `✗ Not valid for ${formatName(deckType)}`}
                </span>
                {stats.total > 0 && (
                  <>
                    <div className="type-bar" aria-hidden="true">
                      {types.map((t) => (
                        <span key={t} style={{ flex: stats.types[t], background: TYPE_COLORS[t] }} />
                      ))}
                    </div>
                    <div className="type-legend">
                      {types.map((t) => (
                        <span key={t}>
                          <i style={{ background: TYPE_COLORS[t] }} />
                          {t} {stats.types[t]}
                        </span>
                      ))}
                    </div>
                    <div className="mini-curve" title="Spells by mana value">
                      {stats.curve.map((n, i) => (
                        <div key={i}>
                          <span style={{ height: `calc((100% - 1.7em) * ${n / top})` }} />
                          {i === 7 ? '7+' : i}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
      <div className="deck-chips shelf">
        {[...(ready ? [{ name: readyName(ready), text: ready.text }] : []), ...saved.slice(0, 6), ...SAMPLE_DECKS].map((d) => (
          <button key={d.name} className={`deck-chip ${d.text === deckText ? 'on' : ''} ${d.text === ready?.text ? 'made' : ''}`} onClick={() => setDeckText(d.text)} title={d.name}>
            <img src={artByName(faceOf(d.text))} alt="" loading="lazy" draggable={false} onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
            <span>
              <span className="sr-only">Load: </span>
              {d.name}
            </span>
          </button>
        ))}
        <button className="deck-chip add" onClick={() => editDeck(NEW_DECK)} aria-label="Build a new deck in the deck editor" title="Build a new deck">
          +
        </button>
      </div>
      <div className="deck-links muted small-text">
        <span>{TOUCH ? 'Tap' : 'Click'} a deck to load it</span>·
        <button className="link" onClick={openEditor} data-testid="open-editor">
          Edit in deck editor
        </button>
        ·
        <button className="link" aria-expanded={showList} onClick={() => viewSwap(() => setEditOpen(!editOpen), editOpen, 'paste')}>
          {editOpen ? 'Hide the list' : 'Paste a list'}
        </button>
      </div>
      {showList && (
        <div className="deck-edit">
          <textarea
            value={deckText}
            onChange={(e) => setDeckText(e.target.value)}
            rows={8}
            className="mono"
            spellCheck={false}
            aria-label="Deck list to play"
            placeholder={'Paste a decklist:\n4 Lightning Bolt\n20 Mountain\n\n(blank line, then sideboard or commander)'}
          />
          <div className="row wrap">
            <button className="small" onClick={() => void previewDeck(deckText, deckType)} disabled={!deckText.trim()}>
              Check deck
            </button>
          </div>
          {preview && (
            <div className="preview">
              <div>
                {total(preview.main)} main · {total(preview.sideboard)} sideboard / commander{' '}
                <strong className={preview.valid ? 'ok' : 'bad'}>{preview.valid ? `valid for ${formatName(deckType)}` : `not valid for ${formatName(deckType)}`}</strong>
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
          <SavedDecks />
        </div>
      )}
    </div>
  )
}

/** An empty deck to start the editor on, not the one in the lobby. */
const NEW_DECK = { name: '', text: '', cards: 0, updated: 0 }

const TIME_LIMITS = ['MIN___5', 'MIN__10', 'MIN__15', 'MIN__20', 'MIN__25', 'MIN__30', 'MIN__35', 'MIN__40', 'MIN__45', 'MIN__50', 'MIN__55', 'MIN__60', 'MIN__90', 'MIN_120']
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
  /** the table's name in the list; none is "Ann's game" */
  name: '',
  password: '',
  winsNeeded: 1,
  skillLevel: 'CASUAL',
  timeLimit: 'MIN_120',
  bufferTime: 'NONE',
  attackOption: 'MULTIPLE',
  range: 'ALL',
  mulligan: 'GAME_DEFAULT',
  freeMulligans: 1,
  rollbacks: true,
  spectators: true,
  rated: false,
  quitRatio: 100,
  minRating: 0,
  edhPowerLevel: 100,
  skill: 4,
  /** the brackets a commander table allows, as the classifier tells them (2 for 1-2, 3, 4 for 4-5); none is any */
  brackets: [] as number[],
  /** the room for everyone at the table: 'random', 'own' or one of the rooms */
  arena: 'random',
}

function NewGame({ deckType, setDeckType }: { deckType: string; setDeckType: (t: string) => void }) {
  const serverState = useStore((s) => s.serverState)
  const deckText = useStore((s) => s.deckText)
  const setStarter = useStore((s) => s.setDeckText)
  const createTable = useStore((s) => s.createTable)
  const username = useStore((s) => s.username)
  const [gameType, setGameType] = useKept('lobby.gameType', COMMANDER_GAME)
  const [computers, setComputers] = useKept('lobby.computers', 1)
  const [humans, setHumans] = useKept('lobby.humans', 0)
  const [aiKind, setAiKind] = useKept('lobby.aiKind', 'COMPUTER_MAD')
  const [options, setOptions] = useKept('lobby.options', DEFAULT_OPTIONS)
  const vsAi = computers > 0
  // the gateway's MONTE_CARLO_MIN_SKILL: Monte Carlo plays badly on short think times
  const minSkill = aiKind === 'COMPUTER_MONTE_CARLO' ? 4 : 1
  const rpc = useStore((s) => s.rpc)
  const [aiDeck, setAiDeck] = useKept<'random' | 'precon' | 'same' | 'generated' | 'saved'>('lobby.aiDeck', 'precon')
  /** the bracket of the computers' random deck or precon in a commander game: 0 any, -1 that of my deck */
  const [bracket, setBracket] = useKept('lobby.bracket', -1)
  /** each computer's own settings, or null when they all share the ones above */
  const [each, setEach] = useKept<BotSetup[] | null>('lobby.each', null)
  const minSkillOf = (kind: string) => (kind === 'COMPUTER_MONTE_CARLO' ? 4 : 1)
  const [problem, setProblem] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [gettingReady, setGettingReady] = useState(false)
  const [aiText, setAiText] = useKept('lobby.aiText', '')
  const [aiSummary, setAiSummary] = useKept('lobby.aiSummary', '')
  /** the computer's deck as entries, kept to view and export it */
  const [aiShown, setAiShown] = useKept<Deck | null>('lobby.aiShown', null)
  const [exporting, setExporting] = useState(false)
  // who the deck generator is open for: every computer, or one row of them
  const [generating, setGenerating] = useState<'all' | number | null>(null)
  const [sets, setSets] = useState<SetInfo[]>([])
  const saved = useDecks((s) => s.decks)
  const type = serverState?.gameTypes.find((g) => g.name === gameType)
  const players = 1 + computers + humans
  const kindMismatch = isCommander(gameType) !== isCommander(deckType)
  // only the deck rules that fit the game type; a choice that no longer fits moves to the first that does
  const deckTypes = deckTypesFor(gameType, serverState?.deckTypes ?? [])
  const fitKey = deckTypes.join('\n')
  useEffect(() => {
    if (deckTypes.length && !deckTypes.includes(deckType)) setDeckType(deckTypes[0])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, deckType])
  // the failed check of the list and rules chosen now, never an older one
  const [checked, setChecked] = useState('')
  const preview = useStore((s) => s.deckPreview)
  const fix = !gettingReady && !kindMismatch && checked === deckType + '\n' + deckText ? deckFix(preview, isCommander(deckType)) : null
  const openEditor = () => {
    const mine = saved.find((d) => d.text === deckText)
    if (mine) useUi.getState().editDeck(mine)
    else useUi.getState().setDeckEditorOpen(true)
  }
  const [seeded, setSeeded] = useState(false)
  // the server's own list decides whether the commander duel type exists
  useEffect(() => {
    if (seeded || !serverState) return
    setSeeded(true)
    if (!serverState.gameTypes.some((g) => g.name === COMMANDER_GAME)) setGameType('Two Player Duel')
  }, [serverState, seeded])
  // the server seats only so many at once, over all tables
  const seatsFree = serverState?.computers ? Math.max(0, serverState.computers.limit - serverState.computers.used) : null
  // computer players the server has: another XMage server may have none (the public beta only has the draft bot)
  const aiKinds = ['COMPUTER_MAD', 'COMPUTER_MONTE_CARLO'].filter((k) => !serverState?.playerTypes || serverState.playerTypes.includes(k))
  // the outside bots such as Oxide, while they are signed in and free
  const bots = (serverState?.bots ?? []).map((b) => `BOT:${b}`)
  aiKinds.push(...new Set(bots))
  /** the name of a kind, and for an outside bot how many can still sit down */
  const kindLabel = (k: string) => (k.startsWith('BOT:') ? `${aiLabel(k)} (${bots.filter((b) => b === k).length} free)` : aiLabel(k))
  // games on another XMage server have no computer players here
  const remote = useStore((s) => s.remote)
  const hostedUrl = useSignInPlaces().hostedUrl
  const aiAllowed = !remote && aiKinds.length > 0
  // a bot you picked stays picked while it plays elsewhere: creating the table asks what to do then
  for (const k of [aiKind, ...(each ?? []).map((b) => b.kind)]) if (aiAllowed && k.startsWith('BOT:') && !aiKinds.includes(k)) aiKinds.push(k)
  const noAiWhy = aiAllowed ? undefined : `Computer players need a local server${hostedUrl ? ` or ${hostedUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}` : ''}`
  useEffect(() => {
    if (!aiAllowed && computers > 0) {
      setHumans(Math.max(1, computers))
      setComputers(0)
    } else if (aiAllowed && !aiKinds.includes(aiKind)) setAiKind(aiKinds[0])
  }, [aiAllowed, aiKinds, aiKind, computers])
  // one row per computer: a new one copies the last
  useEffect(() => {
    if (each && each.length !== computers && computers > 0) setEach(Array.from({ length: computers }, (_, i) => each[i] ?? { ...each[each.length - 1], text: '', summary: '' }))
  }, [computers, each])
  const sizeOk = !type || (players >= type.minPlayers && players <= type.maxPlayers)
  // a table kept from before has no limit ('NONE'), which is gone: the server makes it 120 minutes
  const timeLimit = TIME_LIMITS.includes(options.timeLimit) ? options.timeLimit : 'MIN_120'
  const setOpt = <K extends keyof typeof DEFAULT_OPTIONS>(key: K, value: (typeof DEFAULT_OPTIONS)[K]) => setOptions((o) => ({ ...o, [key]: value }))
  const takeGenerated = (deck: GeneratedDeck) => {
    const text = toText({ name: '', main: deck.main, side: deck.sideboard })
    const summary = `${count(deck.main)} cards${deck.sideboard.length ? ' with a commander' : ''}${deck.notes[0] ? `. ${deck.notes[0]}` : ''}`
    setGenerating(null)
    if (typeof generating === 'number') return setEach(each && each.map((b, i) => (i === generating ? { ...b, text, summary } : b)))
    setAiText(text)
    setAiShown({ name: 'computer-deck', main: deck.main, side: deck.sideboard })
    setAiSummary(summary)
  }
  /** Makes the random deck now, with the options the server uses for a computer seat, so it can be looked at and exported. */
  const previewRandom = async () => {
    const commander = isCommander(gameType)
    if (commander || aiDeck === 'precon') {
      try {
        const d = await makeBotDeck(deckType, aiDeck === 'precon' ? 'precon' : 'random', bracket, '')
        setAiText(d.text)
        setAiShown({ name: 'computer-deck', main: d.main, side: d.sideboard })
        setAiSummary(botSummary(d, hasBrackets(gameType, deckType)))
      } catch (e) {
        setProblem(e instanceof Error ? e.message : String(e))
      }
      return
    }
    // the sizes the server gives a computer's own random deck (WebSession.randomOptions)
    const singleton = deckType.includes('Highlander')
    const options = { colors: 'XX', format: 'all', size: singleton && !deckType.includes('Australian') ? 100 : 60, singleton, artifacts: false, nonBasicLands: false, colorless: false, commander, customDistribution: false, creaturePercent: 38, nonCreaturePercent: 21, landPercent: 41, curve: 'default' }
    try {
      takeGenerated((await rpc<{ deck: GeneratedDeck }>('deckGenerate', { options })).deck)
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
    }
  }
  const pickSaved = (name: string) => {
    const d = saved.find((x) => x.name === name)
    if (!d) {
      setAiText('')
      setAiSummary('')
      return setAiShown(null)
    }
    setAiText(d.text)
    setAiSummary(name)
    void rpc<{ deck: { main: Deck['main']; sideboard: Deck['side'] } }>('deckPreview', { text: d.text, deckType: '' }).then(
      (r) => setAiShown({ name, main: r.deck.main, side: r.deck.sideboard }),
      (e: unknown) => setProblem(e instanceof Error ? e.message : String(e)),
    )
  }
  const openGenerator = (who: 'all' | number) => {
    if (!sets.length) void rpc<{ sets: SetInfo[] }>('cardSets').then((r) => setSets(r.sets))
    setGenerating(who)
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
    void confirmDeck(over.deckType ?? deckType, () => make(over), options.brackets[0]).finally(() => setCreating(false))
  }
  /** each computer's seat: its own settings, or the shared ones; a plain kind keeps the server's older rules for a random deck */
  const computerSeats = async () => {
    if (each || (aiDeck === 'saved' && !aiText)) {
      const rows = each?.slice(0, computers) ?? sharedRows()
      const open = rows.filter((b) => b.deck === 'saved' && !b.text)
      const texts = open.length ? await drawDecks(saved, open.length, async (text) => (await rpc<{ deck: DeckPreview }>('deckPreview', { text, deckType })).deck.valid) : []
      return rows.map((b) => seatOptions(open.includes(b) ? { ...b, text: texts[open.indexOf(b)] } : b))
    }
    const shared = !aiText && (aiDeck === 'precon' || (isCommander(gameType) && aiDeck === 'random' && bracket !== 0))
    return Array.from({ length: computers }, () =>
      shared ? seatOptions({ ...newBot(aiKind, Math.max(options.skill, minSkill)), deck: aiDeck === 'precon' ? 'precon' : 'random', bracket }) : aiKind,
    )
  }
  // the quick starts of an empty lobby and the shelf land here, where the deck check and the table form are
  const ask = useUi((s) => s.playAsk)
  useEffect(() => {
    if (!ask || !serverState) return
    useUi.setState({ playAsk: null })
    // the form's game if two can play it with this size of deck, else the duel the deck is for
    const big = [...deckText.matchAll(/^(?:SB:\s*)?(\d+)\s/gm)].reduce((n, m) => n + Number(m[1]), 0) >= 99
    const fits = !!type && type.minPlayers <= 2 && !kindMismatch && isCommander(gameType) === big
    const { gameType: duel, deckType: rules } = MODES[big ? 1 : 0]
    const game = fits ? { gameType, deckType } : { gameType: duel, deckType: rules }
    const commander = isCommander(game.gameType)
    create(
      ask === 'friend'
        ? { ...game, seats: ['HUMAN'], aiDeckText: undefined, aiRandom: false }
        : { ...game, seats: [seatOptions({ ...newBot('COMPUTER_MAD', options.skill), deck: 'precon', bracket: commander ? -1 : 0 })], aiDeckText: undefined, aiRandom: false },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask, serverState])
  const presetNow = (): PresetData => ({ gameType, deckType, computers, aiKind, skill: options.skill, aiDeck, bracket, each: each?.map((b) => ({ ...b, deck: b.deck === 'generated' ? 'random' : b.deck, text: b.deck === 'saved' ? b.text : '', summary: b.deck === 'saved' ? b.summary : '' })) ?? null })
  const applyPreset = (d: PresetData) => {
    setGameType(d.gameType)
    setDeckType(d.deckType)
    setOpt('freeMulligans', isCommander(d.gameType) ? 1 : 0)
    setComputers(Math.max(1, d.computers))
    setHumans(0)
    setAiKind(d.aiKind)
    setOpt('skill', d.skill)
    setAiDeck(d.aiDeck === 'generated' || (d.aiDeck === 'saved' && !saved.length) ? 'random' : d.aiDeck)
    setBracket(d.bracket)
    setEach(d.each)
    setAiText('')
    setAiSummary('')
    setAiShown(null)
  }
  /** the shared settings as each computer's own, to change one of them */
  const sharedRows = () =>
    Array.from({ length: computers }, () => ({ ...newBot(aiKind, Math.max(options.skill, minSkill)), deck: aiDeck, bracket, text: aiText, summary: aiSummary }))
  const usualName = `${username}'s game`
  const make = async (over: Partial<Parameters<typeof createTable>[0]>) => {
    setCreating(true)
    // with no open seats the game starts at once: the deck's art carries over to the table
    let drop = () => {}
    try {
      const made = await createTable({
        gameType,
        deckType,
        // read now: the deck may have been swapped in the question
        deckText: useStore.getState().deckText,
        seats: over.seats ?? [...(await computerSeats()), ...Array<string>(humans).fill('HUMAN')],
        aiDeckText: vsAi && (aiDeck === 'generated' || aiDeck === 'saved' || (aiDeck === 'random' && aiText)) ? aiText : undefined,
        aiRandom: vsAi && (aiDeck === 'random' || aiDeck === 'precon') && !aiText,
        ...options,
        // the others see it in the list of tables
        name: options.name.trim() || usualName,
        skill: Math.max(options.skill, minSkill),
        ...over,
      }, () => {
        if (humans === 0) drop = liftDeckArt(summary)
      })
      if (!made) return
      // a quick start changes the game it makes, so it is not a setting to come back to
      if (!over.gameType) setSetups(keepSetup({ data: presetNow(), humans }))
    } catch (e) {
      drop()
      setProblem(e instanceof Error ? e.message : String(e))
    } finally {
      setCreating(false)
    }
  }
  /** Fills the form for a common game: a free for all seats a pod of four, a commander game gets its free mulligan. */
  const fill = (name: string, deck: string, seats: number) => {
    // a deck made or picked for the computers under other rules is not legal here
    if (deck !== deckType) {
      if (aiDeck === 'generated' || aiDeck === 'saved') setAiDeck('precon')
      setAiText('')
      setAiSummary('')
      setAiShown(null)
      setEach(each && each.map((b) => ({ ...b, deck: b.deck === 'generated' || b.deck === 'saved' ? 'precon' : b.deck, text: '', summary: '' })))
    }
    setGameType(name)
    setDeckType(deck)
    setOpt('freeMulligans', isCommander(name) ? 1 : 0)
    if (computers > 0) setComputers(seats - 1)
    else setHumans(seats - 1)
    void getReady(deck, readyColors)
  }
  const [readyColors, setReadyColors] = useKept('lobby.readyColors', '')
  const readyRun = useRef(0)
  /** Loads a ready-made deck for these rules. Unasked it only takes the place of a sample or an earlier ready-made deck that does not fit. */
  const getReady = async (rules: string, colors: string, asked = false) => {
    const run = ++readyRun.current
    setGettingReady(false)
    const now = useStore.getState().deckText
    if (!asked && now.trim() && now !== readyDeck()?.text && !SAMPLE_DECKS.some((d) => d.text === now)) return
    const known = MODES.some((m) => m.deckType === rules)
    // a sample keeps its place at the four large buttons, where the deck check explains what does not fit
    if (!asked && known && now.trim() && (now !== readyDeck()?.text || rules === deckType)) return
    setProblem(null)
    setGettingReady(true)
    try {
      if (!asked && known) return setStarter(SAMPLE_DECKS[isCommander(rules) ? 1 : 0].text)
      // the ready-made deck of another format gives way also where it is legal; with only other players it stays
      const keep = !asked && !!now.trim() && (now !== readyDeck()?.text || rules === deckType)
      const fits = keep && (await rpc<{ deck: DeckPreview }>('deckPreview', { text: now, deckType: rules })).deck.valid
      if (fits || run !== readyRun.current) return
      const made = await makeReady(rules, colors, asked ? now : '')
      // another format, or another deck picked meanwhile, wins
      if (run !== readyRun.current || useStore.getState().deckText !== now) return
      keepReady(made)
      setStarter(made.text)
    } catch (e) {
      if (run === readyRun.current) setProblem(e instanceof Error ? e.message : String(e))
    } finally {
      if (run === readyRun.current) setGettingReady(false)
    }
  }
  /** the last three settings that made a table */
  const [setups, setSetups] = useState(readSetups)
  const setupNow = setupLabel({ data: presetNow(), humans })
  const [allOpen, toggleAll] = useRemembered('xmage.allOptions')
  // the drawer slides away before it is hidden
  const [closing, setClosing] = useState(false)
  const closeAll = () => {
    if (document.documentElement.dataset.motion !== 'on') return toggleAll(false)
    setClosing(true)
    setTimeout(() => {
      toggleAll(false)
      setClosing(false)
    }, 200)
  }
  /** The Against choice: c3 is three computers, h1 one open seat for a person. */
  const against = (v: string) => {
    const n = Number(v.slice(1))
    if (v[0] === 'c') {
      setComputers(n)
      setHumans(0)
    } else if (v[0] === 'h') {
      setComputers(0)
      setHumans(n)
    }
  }
  const seatChoices = Array.from({ length: Math.max(1, (type?.maxPlayers ?? 2) - Math.max(1, (type?.minPlayers ?? 2) - 1)) }, (_, i) => i + Math.max(1, (type?.minPlayers ?? 2) - 1)).slice(0, 9)
  const format = FORMATS.find((f) => f.deckType === deckType && (f.two === gameType || f.many === gameType))
  const mode = format ? undefined : MODES.find((m) => m.gameType === gameType)
  const modeName = (format ?? mode)?.name ?? gameType
  // another XMage server can have fewer
  const [moreFormats, toggleFormats] = useRemembered('xmage.moreFormats')
  const formats = FORMATS.filter((f) => serverState?.gameTypes.some((g) => g.name === f.two || g.name === f.many) && serverState.deckTypes.includes(f.deckType))
  const formatButton = (f: Format) => (
    <button key={f.name} aria-pressed={f === format} className={`small ${f === format ? 'on' : ''}`} onClick={() => fill(f.two ?? f.many ?? '', f.deckType, f.two ? 2 : 4)}>
      {f.name}
    </button>
  )
  const ready = readyDeck()
  const isReady = deckText === ready?.text
  const mine = deckNameOf(deckText, saved)
  const selected = !deckText.trim() ? 'none yet' : isReady ? readyName(ready!) : mine ? bareName(mine) : (deckNameOf(deckText, SAMPLE_DECKS) ?? (faceOf(deckText) || 'your own list'))
  const against_text = vsAi
    ? [`${computers} computer${computers > 1 ? 's' : ''}`, !each && `skill ${Math.max(options.skill, minSkill)}`, !each && { precon: hasBrackets(gameType, deckType) ? 'precon' : 'ready-made deck', random: 'random deck', same: 'same deck as mine', generated: 'generated deck', saved: 'a saved deck' }[aiDeck], humans > 0 && `${humans} open seat${humans > 1 ? 's' : ''}`].filter(Boolean).join(' · ')
    : `${humans} open seat${humans === 1 ? '' : 's'} for people`
  const summary = vsAi
    ? `${modeName} vs ${computers} computer${computers > 1 ? 's' : ''}${humans ? ` and ${humans} open seat${humans > 1 ? 's' : ''}` : ''}`
    : `${modeName}, ${humans} open seat${humans === 1 ? '' : 's'}`
  const deckless = vsAi && (each ? each.some((b) => b.deck === 'generated' && !b.text) : (aiDeck === 'generated' || (aiDeck === 'saved' && !saved.length)) && !aiText)
  // one table waits for people at a time, the server refuses a second
  const tableOpen = useStore((s) => humans > 0 && s.tables.some((t) => t.owned && isWaiting(t)))
  // what Play waits for, shown on it in place of the summary
  const missing = tableOpen ? 'Your table is already open. Start or remove it first' : gettingReady ? 'Making your deck…' : !deckText.trim() ? 'Load or paste a deck first' : deckless ? 'Pick the computer’s deck first' : undefined

  return (
    <section className="play-strip" data-testid="new-game">
      <div className="ps-mode">
        <h2>Play</h2>
        <div className="mode-tiles" role="group" aria-label="Kind of game">
          {MODES.map((m) => (
            <button key={m.name} aria-describedby={`mode-${m.seats}-${isCommander(m.gameType) ? 'c' : 'p'}`} aria-pressed={m === mode} className={m === mode ? 'on' : ''} onClick={() => fill(m.gameType, m.deckType, m.seats)}>
              <span className="art" style={{ backgroundImage: `url("${artUrl(m.art)}")` }} />
              <SeatGlyph seats={m.seats} commander={isCommander(m.gameType)} />
              <b>{m.name}</b>
              <small aria-hidden="true" id={`mode-${m.seats}-${isCommander(m.gameType) ? 'c' : 'p'}`}>{m.detail}</small>
            </button>
          ))}
        </div>
        {formats.length > 0 && (
          <div className="setups formats" role="group" aria-label="More formats" data-testid="formats">
            {moreFormats
              ? [...new Set(formats.map((f) => f.group))].map((group) => (
                  <div key={group} className="format-group" role="group" aria-label={group}>
                    <span className="muted small-text" aria-hidden="true">{group}</span>
                    {formats.filter((f) => f.group === group).map(formatButton)}
                  </div>
                ))
              : // the one picked shows also when the others are folded
                [...FIRST_FORMATS.flatMap((n) => formats.find((f) => f.name === n) ?? []), ...(format && !FIRST_FORMATS.includes(format.name) ? [format] : [])].map(formatButton)}
            <button className="small" aria-expanded={moreFormats} onClick={() => toggleFormats(!moreFormats)}>
              {moreFormats ? 'Fewer' : 'More…'}
            </button>
          </div>
        )}
        {(format ?? mode) && (
          <div className="ready-deck small-text" data-testid="ready-deck">
            <p>
              <b>{modeName}</b> {(format ?? mode)?.about}
            </p>
            {format?.two && format.many && (
              <div className="rd-pick" role="group" aria-label="Players">
                <span className="muted">Players</span>
                {[2, 3, 4].map((n) => (
                  <button key={n} className={`small ${players === n ? 'on' : ''}`} aria-pressed={players === n} onClick={() => fill((n === 2 ? format.two : format.many) ?? '', deckType, n)}>
                    {n}
                  </button>
                ))}
              </div>
            )}
            <div className="rd-pick">
              <span className="muted">Colors</span>
              <ColorPips
                label="Colors of the ready-made deck, none for any"
                colors={readyColors}
                onChange={(colors) => {
                  setReadyColors(colors)
                  if (gettingReady || isReady) void getReady(deckType, colors, true)
                }}
              />
              {!readyColors && <span className="muted">any</span>}
            </div>
            <div className="rd-pick">
              <span className="muted">Deck</span>
              {/* another deck of the same lands is no other deck */}
              {!(format?.name === 'Momir Basic' && isReady) && (
                <button className="small" disabled={gettingReady} onClick={() => void getReady(deckType, readyColors, true)}>
                  {gettingReady ? 'Generating…' : isReady ? 'Generate another' : 'Generate a deck'}
                </button>
              )}
              <span className="rd-now" title={selected} data-testid="deck-selected">
                <span className="muted">Currently selected:</span> {selected}
              </span>
            </div>
          </div>
        )}
        <div className="game-sum">
          <dl>
            <dt>Against</dt>
            <dd>{against_text}</dd>
            <dt>Table</dt>
            <dd>{[options.name.trim(), options.skillLevel.toLowerCase(), `${options.winsNeeded} game${options.winsNeeded > 1 ? 's' : ''}`, `${label(timeLimit)} each`, isCommander(deckType) && options.brackets.length > 0 && options.brackets.length < 3 && `bracket ${options.brackets.map(bracketName).join(', ')} only`, options.password && 'password'].filter(Boolean).join(' · ')}</dd>
            {!remote && (
              <>
                <dt>Room</dt>
                <dd>{options.arena === 'random' || options.arena === 'own' ? roomName(options.arena).toLowerCase() : roomName(options.arena)}</dd>
              </>
            )}
            <dt>Mulligan</dt>
            <dd>{(MULLIGANS.find(([v]) => v === options.mulligan)?.[1] ?? options.mulligan).toLowerCase()}, {options.freeMulligans} free</dd>
          </dl>
          <button className="link" aria-expanded={allOpen} aria-controls="game-drawer" onClick={() => (allOpen ? closeAll() : toggleAll(true))} data-testid="all-options-toggle">
            Edit
          </button>
        </div>
        <aside className={`game-drawer ${closing ? 'closing' : ''}`} id="game-drawer" hidden={!allOpen} aria-label="Game settings" data-testid="all-options" onKeyDown={(e) => e.key === 'Escape' && closeAll()}>
          <header>
            <div>
              <h2>Game settings</h2>
              <span className="muted small-text">{modeName}</span>
            </div>
            <button className="icon-btn" aria-label="Hide the game settings" onClick={() => closeAll()}>
              ×
            </button>
          </header>
          <div className="gd-body">
            <section>
              <h3>Game</h3>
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
                {deckTypes.map((d) => (
                  <option key={d} value={d}>
                    {formatName(d)}
                  </option>
                ))}
              </select>
            </label>
              <div className="gd-row">
                <span>Seats</span>
              <div className="gd-seats" role="group" aria-label="Players at the table">
                {Array.from({ length: Math.min(6, type?.maxPlayers ?? 2) - Math.max(1, (type?.minPlayers ?? 2) - 1) }, (_, i) => i + Math.max(2, type?.minPlayers ?? 2)).map((n) => (
                  <button key={n} className={players === n ? 'on' : ''} aria-pressed={players === n} onClick={() => against(`${vsAi ? 'c' : 'h'}${n - 1}`)}>
                    {n}
                  </button>
                ))}
              </div>
              </div>
            </section>
            <section>
              <h3>Opponents</h3>
              <div className="quick">
          <label>
            Against
            <select aria-label="Opponents" value={vsAi && humans === 0 ? `c${computers}` : !vsAi ? `h${humans}` : 'mixed'} onChange={(e) => against(e.target.value)}>
              {vsAi && humans > 0 && <option value="mixed">{computers} computer{computers > 1 ? 's' : ''} and {humans} open seat{humans > 1 ? 's' : ''}</option>}
              {seatChoices.map((n) => (
                <option key={`c${n}`} value={`c${n}`} disabled={!aiAllowed} title={noAiWhy}>{n} computer{n > 1 ? 's' : ''}</option>
              ))}
              {seatChoices.map((n) => (
                <option key={`h${n}`} value={`h${n}`}>{n} open seat{n > 1 ? 's' : ''} for people</option>
              ))}
            </select>
          </label>
          {vsAi && seatsFree !== null && (
            <p className={`small-text think-time ${seatsFree < computers ? 'bad' : 'muted'}`} data-testid="bots-free">
              {seatsFree} bot{seatsFree === 1 ? '' : 's'} available{seatsFree < computers && '. Pick fewer, or try again in a few minutes'}
            </p>
          )}
          {vsAi && !each && (
            <label title="Higher thinks deeper and longer: up to 3 seconds a decision per level">
            Skill
            <select aria-label="Computer skill" value={Math.max(options.skill, minSkill)} onChange={(e) => setOpt('skill', Number(e.target.value))}>
              {Array.from({ length: 11 - minSkill }, (_, i) => (
                <option key={i + minSkill} value={i + minSkill}>{i + minSkill}, {SKILL_WORDS[i + minSkill]}</option>
              ))}
            </select>
          </label>
        )}
          {vsAi && !each && thinkText(aiKind, Math.max(options.skill, minSkill), computers) && (
            <p className="muted small-text think-time" data-testid="think-time">{thinkText(aiKind, Math.max(options.skill, minSkill), computers)}</p>
          )}
          {vsAi && !each && (
            <label>
            Computer deck
            <select aria-label="The computer plays" value={aiDeck} onChange={(e) => { setAiDeck(e.target.value as typeof aiDeck); setAiText(''); setAiSummary(''); setAiShown(null) }}>
              <option value="precon">{hasBrackets(gameType, deckType) ? 'A precon' : 'A ready-made deck'}</option>
              <option value="random">A random deck</option>
              <option value="same">The same deck as mine</option>
              <option value="generated">A random deck, I pick the colors</option>
              {saved.length > 0 && <option value="saved">One of my saved decks</option>}
            </select>
          </label>
          )}
          {vsAi && !each && hasBrackets(gameType, deckType) && (aiDeck === 'random' || aiDeck === 'precon') && (
            <label title="Commander brackets: what the deck may hold (Game Changers, mass land denial, extra turns)">
              Bracket
              <select aria-label="Computer bracket" value={bracket} onChange={(e) => { setBracket(Number(e.target.value)); setAiText(''); setAiSummary(''); setAiShown(null) }}>
                {BRACKETS.map((b) => (
                  <option key={b.value} value={b.value}>{b.label}</option>
                ))}
              </select>
            </label>
          )}
          {vsAi && (
            <button className="link" onClick={() => (each ? setEach(null) : setEach(sharedRows()))} data-testid="each-computer">
              {each ? 'Same settings for every computer' : computers > 1 ? 'Set each computer…' : 'More computer settings…'}
            </button>
          )}
              </div>
            {vsAi && each && (
              <ComputerRows
                rows={each}
                setRows={setEach}
                commander={hasBrackets(gameType, deckType)}
                deckType={deckType}
                kinds={aiKinds.map((k) => ({ value: k, label: kindLabel(k) }))}
                saved={saved}
                minSkill={minSkillOf}
                onProblem={setProblem}
                onGenerate={openGenerator}
              />
            )}
            {vsAi && !each && (
              <div className="ai-deck" data-testid="ai-deck">
                {(aiDeck === 'random' || aiDeck === 'precon') && (
                  <div className="row wrap">
                    <button className="small" onClick={() => void previewRandom()}>{aiText ? 'Another deck' : 'Look at the deck first'}</button>
                    <span className="muted small-text">{aiText ? `${aiSummary}. Every computer plays this deck.` : aiDeck === 'precon' ? `Each computer gets its own ${hasBrackets(gameType, deckType) ? 'precon' : 'ready-made deck'}` : 'Each computer gets its own random deck'}</span>
                  </div>
                )}
                {aiDeck === 'generated' && (
                  <div className="row wrap">
                    <button className="small" onClick={() => openGenerator('all')}>
                      {aiText ? 'Generate another…' : 'Choose colors and options…'}
                    </button>
                    <span className="muted small-text">{aiText ? aiSummary : 'Pick colors first'}</span>
                  </div>
                )}
                {aiShown && aiText && <button className="small" onClick={() => setExporting(true)}>View or export the deck</button>}
                {aiDeck === 'saved' && (
                  <select value={aiSummary} aria-label="The computer's saved deck" onChange={(e) => pickSaved(e.target.value)}>
                    <option value="">Random saved deck</option>
                    {aiSummary && !saved.some((d) => d.name === aiSummary) && <option>{aiSummary}</option>}
                    {saved.map((d) => (
                      <option key={d.name}>{d.name}</option>
                    ))}
                  </select>
                )}
              </div>
            )}
            <label className="check" title={noAiWhy}>
              <input type="checkbox" checked={vsAi} disabled={!aiAllowed} onChange={(e) => { setComputers(e.target.checked ? Math.max(1, (type?.minPlayers ?? 2) - 1) : 0); setHumans(e.target.checked ? 0 : Math.max(1, (type?.minPlayers ?? 2) - 1)) }} /> Play against the computer (turn off to open the table for other people)
            </label>
            <div className="row wrap seats" data-testid="seats">
              <label className="inline" title={noAiWhy}>
                Computer opponents
                <input type="number" min={0} max={9} value={computers} disabled={!aiAllowed} onChange={(e) => setComputers(Math.max(0, Number(e.target.value) || 0))} />
              </label>
              <label className="inline">
                Open seats
                <input type="number" min={0} max={9} value={humans} onChange={(e) => setHumans(Math.max(0, Number(e.target.value) || 0))} />
              </label>
              {vsAi && (
                <select value={aiKind} aria-label="Kind of computer player" onChange={(e) => setAiKind(e.target.value)}>
                  {aiKinds.map((k) => (
                    <option key={k} value={k}>{kindLabel(k)}</option>
                  ))}
                </select>
              )}
            </div>
              {aiAllowed && <PresetBar current={presetNow} apply={applyPreset} />}
            </section>
            {!remote && (
              <section>
                <h3>Room</h3>
                <RoomPick value={options.arena} onChange={(id) => setOpt('arena', id)} />
                <p className="muted small-text">{options.arena === 'own' ? 'Each player sees the room of their own settings.' : `${options.arena === 'random' ? 'A new room each game, the same for everyone at the table.' : 'Everyone at the table plays there.'} Rooms show with High detail graphics.`}</p>
              </section>
            )}
            <section>
            <details className="table-options" data-testid="table-options">
              <summary>Table</summary>
              <label className="row-field" title="What everyone sees in the list of tables">
                <span>Name</span>
                <input value={options.name} maxLength={40} placeholder={usualName} onChange={(e) => setOpt('name', e.target.value)} autoComplete="off" data-testid="table-name" />
              </label>
              {isCommander(deckType) && (
                <div className="gd-row" title="Every deck at the table must be of a chosen bracket, yours and the computers’ too.">
                  <span>Allowed brackets</span>
                  <span className="bracket-rule" role="group" aria-label="Allowed brackets" data-testid="bracket-rule">
                    {[2, 3, 4].map((b) => (
                      <button key={b} type="button" aria-pressed={options.brackets.includes(b)} onClick={() => setOpt('brackets', options.brackets.includes(b) ? options.brackets.filter((x) => x !== b) : [...options.brackets, b].sort())}>
                        {bracketName(b)}
                      </button>
                    ))}
                    <small>{options.brackets.length % 3 === 0 ? 'Decks of any bracket may join' : `Only decks of bracket ${options.brackets.map(bracketName).join(' or ')} may join`}</small>
                  </span>
                </div>
              )}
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
                <select value={timeLimit} onChange={(e) => setOpt('timeLimit', e.target.value)}>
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
            </section>
          </div>
          <footer>
            <button onClick={() => setOptions(DEFAULT_OPTIONS)}>Reset</button>
            <span className="spacer" />
            <button className="primary" onClick={() => closeAll()}>
              Done
            </button>
          </footer>
        </aside>
      </div>
      <DeckBox deckType={deckType} onChecked={setChecked} />
      <div className="go">
        {!deckText.trim() && (
          <div className="deck-fix small-text" data-testid="starter-pair">
            <span>New here?</span>
            <button
              className="small"
              onClick={() => {
                fill('Two Player Duel', 'Constructed - Freeform', 2)
                setStarter(SAMPLE_DECKS[0].text)
              }}
            >
              Choose a Duel with {SAMPLE_DECKS[0].name.replace(/ \(\d+\)$/, '')}
            </button>
          </div>
        )}
        {fix && (
          <div className="deck-fix small-text" data-testid="deck-fix" role="status">
            <span className="bad">✗ {fix.reason}</span>
            {fix.action === 'commander' && (
              <button className="small" onClick={() => fill(COMMANDER_GAME, COMMANDER_DECK, 2)}>
                Play Commander Duel instead
              </button>
            )}
            {fix.action === 'duel' && (
              <button className="small" onClick={() => fill('Two Player Duel', 'Constructed - Freeform', 2)}>
                Play a Duel instead
              </button>
            )}
            <button className="small" onClick={openEditor}>
              Review deck
            </button>
          </div>
        )}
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
        {setups.some((s) => setupLabel(s) !== setupNow) && (
          <div className="setups" role="group" aria-label="Your last settings" data-testid="setups">
            {setups.map((s) => (
              <button
                key={setupLabel(s)}
                className={`small ${setupLabel(s) === setupNow ? 'on' : ''}`}
                title="Set the table as you had it"
                onClick={() => {
                  applyPreset(s.data)
                  setComputers(s.data.computers)
                  setHumans(s.humans)
                }}
              >
                {setupLabel(s)}
              </button>
            ))}
          </div>
        )}
        <button
          className="play"
          disabled={!deckText.trim() || !sizeOk || kindMismatch || creating || deckless || gettingReady || tableOpen}
          aria-busy={creating}
          title={missing}
          onClick={() => create()}
          data-testid="create-table"
        >
          <span className="go-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M7 4.5v15l12-7.5z" />
            </svg>
          </span>
          <span className="go-text">
            <strong>{creating ? (humans ? 'Opening the table…' : 'Creating your game…') : vsAi ? 'Play' : 'Open table'}</strong>
            <span>
              {missing ?? summary}
              {/* on a phone the deck may be out of sight below */}
              {!missing && preview && <span className="go-deck">, {commanderIn(preview.sideboard)?.name ?? `${total(preview.main)} card deck`}</span>}
            </span>
          </span>
          <span className="go-arrow" aria-hidden="true">›</span>
        </button>
        {(vsAi || aiAllowed || remote) && (
          <button className="link" disabled={!vsAi && !aiAllowed} title={vsAi ? undefined : noAiWhy} onClick={() => against(vsAi ? `h${Math.max(1, players - 1)}` : `c${Math.max(1, players - 1)}`)}>
          {vsAi ? 'or open the table to other players' : 'or play against the computer'}
        </button>
        )}
        {problem && (
          <div className="bad problem" role="alert" data-testid="create-problem">
            {problem}
          </div>
        )}
        {exporting && aiShown && <ExportDialog deck={aiShown} onClose={() => setExporting(false)} />}
        {generating !== null && <GenerateDialog sets={sets} title="A deck for the computer" submit="Use this deck" onClose={() => setGenerating(null)} onResult={takeGenerated} />}
      </div>
      {deckDialog}
    </section>
  )
}


/** The avatar button at the right of the nav, and its menu: account, shortcuts, feedback, about, sign out. */
function UserMenu({ onAccount, onRecord }: { onAccount: () => void; onRecord: () => void }) {
  const username = useStore((s) => s.username)
  const remote = useStore((s) => s.remote)
  const registered = useStore((s) => s.registered)
  const disconnect = useStore((s) => s.disconnect)
  const inbox = useStore((s) => s.inbox)
  const fresh = useNewAnswers()
  const avatar = useSettings((s) => s.ui.avatar)
  const button = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const face = avatarUrl(avatarFor(username, avatar))
  const pick = (f: () => void) => () => {
    menu.current?.hidePopover()
    f()
  }
  const discord = useDiscordUrl()
  return (
    <>
      <button ref={button} className="me" popoverTarget="user-menu" aria-haspopup="menu" data-testid="user-menu">
        <img className="av" src={face} alt="" />
        <span className="me-name">{username}</span>
        <span aria-hidden="true">▾</span>
        <span className="sr-only">Signed in as {username}{remote ? ` on ${remote}` : ''}</span>
      </button>
      <div
        ref={menu}
        id="user-menu"
        className="user-menu"
        popover="auto"
        role="menu"
        onToggle={(e) => {
          // a popover sits in the top layer: place it under its button
          if (e.newState !== 'open' || !button.current || !menu.current) return
          const r = button.current.getBoundingClientRect()
          menu.current.style.top = `${r.bottom + 6}px`
          menu.current.style.setProperty('--menu-top', `${r.bottom + 6}px`)
          menu.current.style.right = `${Math.max(8, innerWidth - r.right)}px`
        }}
      >
        <div className="mh">
          <img className="av" src={face} alt="" />
          <div>
            <b>{username}</b>
            <div className="muted small-text">{registered ? 'registered name' : 'guest, register to keep your decks'}{remote ? ` · on ${remote}` : ''}</div>
          </div>
        </div>
        <button role="menuitem" onClick={pick(onRecord)} data-testid="record-button">
          Your record
        </button>
        <button role="menuitem" onClick={pick(() => (location.hash = '#/learn'))} data-testid="learn-button">
          Learn to play
        </button>
        {registered && (
          <button role="menuitem" onClick={pick(onAccount)} data-testid="account-button">
            Account
          </button>
        )}
        {!registered && !remote && (
          <button role="menuitem" onClick={pick(onAccount)} data-testid="create-account-button">
            Create an account
          </button>
        )}
        <button role="menuitem" onClick={pick(() => useUi.getState().setHelpOpen(true))}>
          Keyboard shortcuts
        </button>
        <button role="menuitem" onClick={pick(() => useUi.getState().setFeedbackOpen(true))}>
          Send feedback
        </button>
        {discord && (
          <button role="menuitem" onClick={pick(() => window.open(discord, '_blank', 'noopener'))} data-testid="discord-button">
            Join our Discord
          </button>
        )}
        {inbox && (
          <button role="menuitem" onClick={pick(() => useUi.setState({ inboxOpen: true }))} data-testid="inbox-button">
            Inbox{fresh > 0 && ` (${fresh} new)`}
          </button>
        )}
        {inbox?.answers && (
          <button role="menuitem" onClick={pick(() => useUi.setState({ answersOpen: true }))} data-testid="answers-button">
            Answer feedback
          </button>
        )}
        {inbox?.answers && (
          <button role="menuitem" onClick={pick(() => (location.hash = '#/analytics'))} data-testid="analytics-button">
            Analytics
          </button>
        )}
        <button role="menuitem" onClick={pick(() => window.open(PATREON_URL, '_blank', 'noopener'))} data-testid="patreon-button">
          Support us on Patreon
        </button>
        <button role="menuitem" onClick={pick(() => useUi.getState().setAboutOpen(true))}>
          About XMage Prism
        </button>
        <hr />
        <button role="menuitem" onClick={pick(disconnect)}>
          Sign out
        </button>
      </div>
    </>
  )
}

/** Chat and the players online share one panel, with tabs. Both stay mounted, so neither list starts over. */
function SocialPanel() {
  const [tab, setTab] = useKept<'chat' | 'players'>('lobby.social', 'chat')
  const tabs = [
    { id: 'chat', name: 'Chat' },
    { id: 'players', name: 'Players' },
  ] as const
  const users = useRoomUsers()
  const faces = (users ?? []).slice(0, 6)
  // folded to an edge while nobody has said anything, until it is opened; opened once, it stays open on this device
  const said = useStore((s) => s.roomChat.reduce((n, m) => n + (m.username ? 1 : 0), 0))
  const small = useStackedLobby()
  const [open, setOpen] = useRemembered('xmage.chatOpen')
  const [folded, setFolded] = useKept('lobby.socialFolded', !said && !open)
  const [seen, setSeen] = useState(said)
  const fold = (on: boolean) => {
    setOpen(!on)
    setSeen(said)
    setFolded(on)
  }
  if (folded && !small)
    return (
      <aside className="social-edge card-panel" aria-label="Chat and players">
        <button onClick={() => fold(false)} aria-label={`Open the lobby chat${said > seen ? `, ${said - seen} new` : ''}`} data-testid="social-open">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M5 5h14v10H9l-4 4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          {said > seen && <b className="cnt">{said - seen}</b>}
          <span>Chat</span>
        </button>
        {users && (
          <button onClick={() => (setTab('players'), fold(false))} aria-label={`Show all ${users.length} players online`}>
            <b className="cnt">{users.length}</b>
            <span>Players</span>
          </button>
        )}
      </aside>
    )
  return (
    <aside className="social card-panel" aria-label="Chat and players">
      <div className="social-head">
      <div className="seg social-tabs" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => viewSwap(() => setTab(t.id), t.id === 'chat')}>
            {tab === t.id && <Pill name="pill-social" />}
            {t.name}
            {t.id === 'players' && users && <b key={users.length} className="cnt pop">{users.length}</b>}
          </button>
        ))}
      </div>
        {faces.length > 0 && (
          <button className="faces" onClick={() => viewSwap(() => setTab('players'))} title="Players online" aria-label={`Show all ${users!.length} players online${users!.length > faces.length ? ` +${users!.length - faces.length}` : ''}`}>
            {faces.map((u) => (
              <img key={u.name} src={avatarUrl(avatarFor(u.name, null))} alt="" width={22} height={22} draggable={false} />
            ))}
            {users!.length > faces.length && <span>+{users!.length - faces.length}</span>}
          </button>
        )}
        {!small && (
          <button className="icon-btn social-fold" onClick={() => fold(true)} title="Fold to the edge" aria-label="Fold the chat" data-testid="social-fold">
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>
      <div className="social-body" hidden={tab !== 'chat'}>
        <RoomChat />
      </div>
      <div className="social-body" hidden={tab !== 'players'}>
        <Friends online={users ?? []} />
        <Players polled={users} />
      </div>
    </aside>
  )
}

const NAV_ICONS: Partial<Record<LobbyPage, string>> = {
  play: 'M7 4.5l12 7.5-12 7.5z',
  tables: 'M3 9.5a4.5 4.5 0 0 1 4.5-4.5h9a4.5 4.5 0 0 1 0 9h-9A4.5 4.5 0 0 1 3 9.5zM7 14v5M17 14v5',
  decks: 'M5 7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM9 3h8a2 2 0 0 1 2 2v12',
  replays: 'M4 12a8 8 0 1 0 3-6.2M4 4v4h4',
}

export function Lobby() {
  const refresh = useStore((s) => s.refreshLobby)
  const username = useStore((s) => s.username)
  const tables = useStore((s) => s.tables)
  const [deckType, setDeckType] = useKept('lobby.deckType', COMMANDER_DECK)
  const [page, setPage] = useKept<LobbyPage>(LOBBY_PAGE_KEY, 'play')
  const about = useUi((s) => s.aboutOpen)
  const setAbout = useUi((s) => s.setAboutOpen)
  const feedback = useUi((s) => s.feedbackOpen)
  const setFeedback = useUi((s) => s.setFeedbackOpen)
  const inboxOpen = useUi((s) => s.inboxOpen)
  const answersOpen = useUi((s) => s.answersOpen)
  const settingsOpen = useUi((s) => s.settingsOpen)
  const [account, setAccount] = useState<'' | 'own' | 'new'>('')
  const openAccount = () => setAccount(useStore.getState().registered ? 'own' : 'new')
  const notice = useLobbyNotice()
  const { alerts, motd, released } = useServerMessages()
  // each page opens at its top, not where the last one was scrolled to
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    root.current?.scrollTo(0, 0)
  }, [page])
  const go = (to: LobbyPage) => to !== page && viewSwap(() => setPage(to), isBack(PAGES, page, to), 'page')
  const remote = useStore((s) => s.remote)
  const mine = tables.find((t) => isWaiting(t) && t.seats.some((s) => s.name === username))
  const waiting = tables.filter((t) => !t.tournament && seatOpen(t) && !t.seats.some((s) => s.name === username)).length

  // bullets added since What's new was last opened: a count on its star
  const unseen = useUnseenChanges(page === 'new')
  const newReplays = useUi((s) => s.newReplays)
  useEffect(() => {
    if (page === 'replays' && newReplays) useUi.setState({ newReplays: 0 })
  }, [page, newReplays])
  // every page offers the saved decks, so they are the account's as soon as it is signed in
  const registered = useStore((s) => s.registered)
  useEffect(() => void useDecks.getState().refresh().catch(() => undefined), [registered, username])
  useEffect(() => {
    const timer = setInterval(() => void refresh(), 3000)
    return () => clearInterval(timer)
  }, [refresh])
  // in the lobby Settings is a page: anything asking for the settings window lands there
  useEffect(() => {
    if (!settingsOpen) return
    useUi.getState().setSettingsOpen(false)
    setPage('settings')
  }, [settingsOpen, setPage])

  return (
    <div ref={root} className={`lobby page-${page}`}>
      {notice && <div className="ip-note arrive">{notice}</div>}
      {alerts.map((a) => (
        <div key={a} className="ip-note arrive" role="status" data-testid="server-alert">
          <Rich html={a} />
        </div>
      ))}
      {released && page !== 'new' && (
        <div className="ip-note arrive" role="status" data-testid="released">
          Version {released} has been released.{' '}
          {/* a page opened before the update does not have its changes */}
          {released === CHANGES[0].version ? (
            <button className="link" onClick={() => go('new')}>Click here to see what’s changed</button>
          ) : (
            <button className="link" onClick={() => location.reload()}>Click here to load it</button>
          )}
        </div>
      )}
      <header className="topnav">
        <a className="brand" href="./" onClick={(e) => (e.preventDefault(), go('play'))} title="Play">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width={30} height={30} />
          <h1 className="wordmark">
            XMage <span>Prism</span>
          </h1>
        </a>
        <nav aria-label="Lobby">
          {NAV.map((n) => (
            <button key={n.id} className={page === n.id ? 'on' : ''} aria-current={page === n.id ? 'page' : undefined} onClick={() => go(n.id)} data-testid={`nav-${n.id}`}>
              {page === n.id && <Pill name="pill-nav" />}
              {/* the bottom tab bar on a phone shows these (shell.css), the bar along the top does not */}
              <svg className="nav-ico" viewBox="0 0 24 24" aria-hidden="true">
                <path d={NAV_ICONS[n.id]} />
              </svg>
              {n.name}
              {n.id === 'replays' && newReplays > 0 && (
                <b className="nb">
                  {newReplays}
                  <span className="sr-only"> new</span>
                </b>
              )}
              {n.id === 'tables' && waiting > 0 && (
                <b className="nb">
                  {waiting}
                  <span className="sr-only"> waiting</span>
                </b>
              )}
            </button>
          ))}
        </nav>
        <span className="spacer" />
        <SongButtons />
        <button className={`icon-btn ${page === 'new' ? 'on' : ''}`} onClick={() => go('new')} title="What's new" aria-label="What's new" data-testid="nav-new">
          <StarIcon size={19} />
          {unseen > 0 && (
            <b className="nb">
              {unseen}
              <span className="sr-only"> new</span>
            </b>
          )}
        </button>
        <button className={`icon-btn ${page === 'settings' ? 'on' : ''}`} onClick={() => go('settings')} title="Settings" aria-label="Settings" data-testid="settings-button">
          <GearIcon size={19} />
        </button>
        <UserMenu onAccount={openAccount} onRecord={() => go('record')} />
      </header>
      <div className="lobby-body">
        <main className="lobby-main">
          <LegalNotice />
          {/* every page stays mounted, hidden when not on show: the play form, filters and lists keep their state */}
          <div className="lp lp-play" hidden={page !== 'play'}>
            <Motd messages={motd} />
            <RematchBar />
            <InviteBar />
            <InboxBar />
            <LearnOffer />
            {/* your own table while it fills takes the place of the play form, which keeps its state underneath */}
            {mine && <WaitingCard table={mine} />}
            <div hidden={!!mine}>
              <NewGame deckType={deckType} setDeckType={setDeckType} />
              {!remote && <Challenges onSealed={() => go('sealed')} onDraft={() => go('draft')} onPuzzles={() => go('puzzles')} />}
            </div>
          </div>
          <div className="lp lp-tables" hidden={page !== 'play' && page !== 'tables'}>
            <TablesPanel join={page === 'play'} showMine={page === 'tables'} />
          </div>
          {/* only while open: the Play page holds the same saved deck list */}
          {page === 'decks' && (
            <div className="lp lp-decks">
              <DecksPage onPlay={() => go('play')} />
            </div>
          )}
          <div className="lp lp-replays" hidden={page !== 'replays'}>
            <FinishedMatches onRecord={() => go('record')} />
          </div>
          {page === 'sealed' && (
            <div className="lp lp-sealed">
              <SealedPage onBack={() => go('play')} />
            </div>
          )}
          {page === 'draft' && (
            <div className="lp lp-sealed">
              <DraftPage onBack={() => go('play')} />
            </div>
          )}
          {page === 'puzzles' && (
            <div className="lp lp-sealed">
              <PuzzlesPage onBack={() => go('play')} />
            </div>
          )}
          {page === 'record' && (
            <div className="lp lp-record">
              <RecordPage />
            </div>
          )}
          <div className="lp lp-new" hidden={page !== 'new'}>
            {/* closed while hidden: its bullets would match text the specs look for elsewhere */}
            <WhatsChanged key={page === 'new' ? 'open' : 'shut'} startOpen={page === 'new'} />
          </div>
          {page === 'settings' && <SettingsPage onAccount={useStore.getState().remote ? undefined : openAccount} />}
        </main>
        {page !== 'settings' && <SocialPanel />}
      </div>
      {account === 'own' && <AccountDialog onClose={() => setAccount('')} />}
      {account === 'new' && <CreateAccountDialog onClose={() => setAccount('')} />}
      {about && <AboutDialog onClose={() => setAbout(false)} />}
      {inboxOpen && <InboxDialog onClose={() => useUi.setState({ inboxOpen: false })} />}
      {answersOpen && <AnswerDialog onClose={() => useUi.setState({ answersOpen: false })} />}
      {feedback && <FeedbackDialog onClose={() => setFeedback(false)} />}
    </div>
  )
}

/** Somebody from the last table wants to play it again. */
function RematchBar() {
  const offer = useStore((s) => s.rematchOffer)
  const rematch = useStore((s) => s.rematch)
  const [busy, setBusy] = useState(false)
  if (!offer) return null
  return (
    <div className="lobby-offer" role="status" data-testid="rematch-offer">
      <b>{offer.name} wants a rematch.</b>
      <span className="muted">Same table, with the deck you have loaded now.</span>
      <span className="spacer" />
      <button className="primary" disabled={busy} onClick={() => (setBusy(true), void rematch(offer.tableId).finally(() => setBusy(false)))}>
        Join
      </button>
      <button onClick={() => useStore.setState({ rematchOffer: null })}>Not now</button>
    </div>
  )
}

/** Offered to a newcomer once: nobody who has saved a deck, registered or been here before sees it. */
function LearnOffer() {
  const registered = useStore((s) => s.registered)
  const decks = useDecks((s) => s.decks.length)
  const [open, setOpen] = useState(() => !lessonsSeen() && !visited)
  if (!open || registered || decks) return null
  return (
    <div className="lobby-offer" data-testid="learn-offer">
      <b>New to Magic?</b>
      <span className="muted">Five short lessons on the real table: a land, a creature, an attack, a block, a response.</span>
      <span className="spacer" />
      <button className="primary" onClick={() => (location.hash = '#/learn')}>
        Show me how
      </button>
      <button onClick={() => (seeLessons(), setOpen(false))}>No, thanks</button>
    </div>
  )
}

const SEEN_KEY = 'xmage.seenChanges'
/** this browser has been in the lobby before this visit */
const visited = (() => {
  try {
    return localStorage.getItem('xmage.seenChanges') !== null
  } catch {
    return true
  }
})()
const CHANGE_COUNT = CHANGES.reduce((n, v) => n + v.items.length, 0)
/** How many changelog bullets came since What's new was last open; a first visit counts as having seen them all. */
function useUnseenChanges(open: boolean) {
  const [seen, setSeen] = useState(() => {
    try {
      const kept = Number(localStorage.getItem(SEEN_KEY) ?? NaN)
      if (Number.isFinite(kept)) return kept
      localStorage.setItem(SEEN_KEY, String(CHANGE_COUNT))
    } catch {
      // blocked or full storage: nothing counts as new
    }
    return CHANGE_COUNT
  })
  useEffect(() => {
    if (!open || seen === CHANGE_COUNT) return
    try {
      localStorage.setItem(SEEN_KEY, String(CHANGE_COUNT))
    } catch {
      // counted as seen for this visit
    }
    setSeen(CHANGE_COUNT)
  }, [open, seen])
  return Math.max(0, CHANGE_COUNT - seen)
}

/** The Decks page: saved and sample decks as cards with their art, to play, edit or delete, and a way to start a new one. */
function DecksPage({ onPlay }: { onPlay: () => void }) {
  const { decks, local, refresh, remove, save, upload } = useDecks()
  const remote = useStore((s) => s.remote)
  const registered = useStore((s) => s.registered)
  const deckText = useStore((s) => s.deckText)
  const setDeckText = useStore((s) => s.setDeckText)
  const editDeck = useUi((s) => s.editDeck)
  const setEditorOpen = useUi((s) => s.setDeckEditorOpen)
  const [kind, setKind] = useKept<'all' | 'commander' | 'other' | 'shelf'>('decks.kind', 'all')
  const [find, setFind] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const [opened, setOpened] = useState('')
  const sleeve = sleeveUrl(useSettings((st) => st.ui.sleeve))
  useEffect(() => void refresh().catch(() => undefined), [refresh, registered])
  const size = (text: string) => text.split('\n').reduce((n, l) => n + (Number(/^(?:SB:)?\s*(\d+)/.exec(l)?.[1]) || 0), 0)
  const all = [...decks.map((d) => ({ name: d.name, text: d.text, saved: d as typeof d | null })), ...SAMPLE_DECKS.map((d) => ({ ...d, saved: null }))].map((d) => ({ ...d, cards: size(d.text) }))
  const commander = (cards: number) => cards >= 99
  const folders = [...new Set(decks.map((d) => folderOf(d.name)).filter(Boolean))].sort((a, b) => a.localeCompare(b))
  const [folder, setFolder] = useKept('decks.folder', '')
  const open = folders.includes(folder) ? folder : ''
  const move = async (d: (typeof decks)[number]) => {
    const to = await askText('Move to a folder', `${folders.length ? `Your folders: ${folders.join(', ')}.` : 'A new name makes a new folder.'} Leave it empty to keep “${bareName(d.name)}” outside.`, { label: 'Folder', value: folderOf(d.name), ok: 'Move' })
    if (to === null) return
    const name = inFolder(d.name, to)
    if (name === d.name) return
    if (decks.some((x) => x.name === name)) return setProblem(`There already is a deck named “${name}”.`)
    save({ ...d, name }, d.name).then(() => setProblem(null), (e: unknown) => setProblem(e instanceof Error ? e.message : String(e)))
  }
  const count = (k: 'all' | 'commander' | 'other') => all.filter((d) => k === 'all' || commander(d.cards) === (k === 'commander')).length
  const shown = all.filter((d) => (!open || folderOf(d.name) === open) && (kind === 'all' || commander(d.cards) === (kind === 'commander')) && d.name.toLowerCase().includes(find.trim().toLowerCase()))
  const grid = useRef<HTMLDivElement>(null)
  useFlip(grid, [shown.map((d) => d.name).join('\n')])
  return (
    <section className="decks-page">
      <div className="decks-head">
        <div className="seg" role="group" aria-label="Show decks">
          {(['all', 'commander', 'other'] as const).map((k) => (
            <button key={k} className={kind === k ? 'on' : ''} aria-pressed={kind === k} onClick={() => viewSwap(() => setKind(k), isBack(['all', 'commander', 'other', 'shelf'], kind, k), 'pill')}>
              {kind === k && <Pill name="pill-decks" />}
              {{ all: 'All', commander: 'Commander', other: '60 card' }[k]}
              <b key={count(k)} className="cnt pop">{count(k)}</b>
            </button>
          ))}
          {!remote && (
            <button className={kind === 'shelf' ? 'on' : ''} aria-pressed={kind === 'shelf'} onClick={() => viewSwap(() => setKind('shelf'), false, 'pill')} data-testid="shelf-tab">
              {kind === 'shelf' && <Pill name="pill-decks" />}
              Ready-made
            </button>
          )}
        </div>
        {folders.length > 0 && (
          <select aria-label="Folder" value={open} onChange={(e) => setFolder(e.target.value)} data-testid="deck-folder">
            <option value="">Every folder</option>
            {folders.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        )}
        <input type="search" placeholder="Find a deck" aria-label="Find a deck" value={find} onChange={(e) => setFind(e.target.value)} />
        <span className="spacer" />
        <button className="primary" onClick={() => setEditorOpen(true)}>
          Open the deck editor
        </button>
      </div>
      {problem && <div className="bad small-text">{problem}</div>}
      {local.length > 0 && (
        <div className="row wrap small-text decks-offer" data-testid="decks-offer">
          {local.length} deck{local.length > 1 ? 's are' : ' is'} only in this browser, not in your account.
          <button className="small" onClick={() => void upload().then(() => setProblem(null), (e: unknown) => setProblem(e instanceof Error ? e.message : String(e)))}>
            Copy to my account
          </button>
        </div>
      )}
      {kind === 'shelf' ? (
        <Shelf find={find} onPlay={onPlay} />
      ) : (
      <div className="deck-grid" ref={grid}>
        {shown.map((d) => (
          <article key={(d.saved ? 's:' : 'x:') + d.name} data-flip={(d.saved ? 's:' : 'x:') + d.name} className={`deck-tile box ${d.text === deckText ? 'on' : ''} ${opened === d.name ? 'open' : ''}`} style={sleeve ? ({ '--sleeve': `url("${sleeve}")` } as CSSProperties) : undefined}>
            {/* the lid: its commander, and the sleeve down the side; a press opens the box */}
            <button className="box-lid" aria-expanded={opened === d.name} aria-label={`${opened === d.name ? 'Close' : 'Open'} ${d.name}`} onClick={() => setOpened(opened === d.name ? '' : d.name)}>
              <img src={artByName(faceOf(d.text))} alt="" loading="lazy" draggable={false} onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
            </button>
            {d.text === deckText && <span className="dt-use">In use</span>}
            <h3 title={d.name}>{d.saved ? bareName(d.name) : d.name}</h3>
            <span className="muted small-text">
              {d.cards} cards · {commander(d.cards) ? 'Commander' : 'Constructed'}
              {!d.saved ? ' · sample' : folderOf(d.name) && ` · ${folderOf(d.name)}`}
            </span>
            {opened === d.name && <DeckInside deck={d} />}
            <div className="row">
              <button className="small primary" onClick={() => (setDeckText(d.text), onPlay())}>
                Play
              </button>
              {d.saved && (
                <>
                  <button className="small" onClick={() => editDeck(d.saved!)}>
                    Edit
                  </button>
                  <button className="small" onClick={() => void move(d.saved!)}>
                    Move…
                  </button>
                  <button
                    className="small danger"
                    onClick={async () => {
                      if (!(await confirmBox('Delete this deck?', `Delete the saved deck “${d.name}”?`, 'Delete', { danger: true }))) return
                      remove(d.name).then(() => setProblem(null), (e: unknown) => setProblem(e instanceof Error ? e.message : String(e)))
                    }}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
        <button className="deck-tile add" onClick={() => editDeck(NEW_DECK)}>
          <b>+</b>
          New deck
          <span className="muted small-text">build, paste or import one</span>
          {/* where a new deck goes: this browser for a guest, the server once the name is registered */}
          <span className="small-text deck-store" data-testid="deck-store">
            {decks.length}/{MAX_DECKS} saved {registered ? 'on the server' : 'in this browser only'}
          </span>
        </button>
      </div>
      )}
    </section>
  )
}
