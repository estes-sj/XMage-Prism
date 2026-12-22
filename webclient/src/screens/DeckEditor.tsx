import { FlashNum } from '../components/FlashNum'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { imageCandidates } from '../images/resolver'
import type { CardResult, DeckEntry, DeckPreview, GeneratedDeck, Legality, Missing, SetInfo, TokenPrint } from '../protocol/dto'
import type { Card } from '../protocol/messages'
import { CardImage } from '../components/CardImage'
import { CardZoom, useZoom } from '../components/CardZoom'
import { useTilt } from '../lib/useTilt'
import { SAMPLE_DECKS } from '../sampleDecks'
import { addCard, chooseToken, count, deckColors, EMPTY_DECK, entryKey, randomizePrints, removeCard, setPrint, statsOf, toCard, TYPE_ORDER, type Deck } from '../lib/deckModel'
import { loadCardTokens, tokenNames } from '../lib/cardTokens'
import { savedOf, toDck, useDecks } from '../lib/savedDecks'
import { useUi } from '../lib/useUi'
import { useStore } from '../state/store'
import { CardBrowser } from './deck/CardBrowser'
import { ExportDialog, GenerateDialog, ImportDialog, LandsDialog, LegalityDialog, RandomizeDialog } from './deck/DeckDialogs'
import { keepPrint, usePrintFilter } from '../lib/printFilter'
import { checkup } from '../lib/checkup'
import { changesOf } from '../lib/deckModel'
import { DeckStats } from './deck/DeckStats'
import { DeckView } from './deck/DeckView'
import { TestHand } from './deck/TestHand'
import { MissingCards } from './deck/MissingCards'
import { MyTokenArt, TokensPanel } from './deck/TokensPanel'
import { bracketName, useDeckBracket } from './lobby/Computers'
import { askText, choose, confirmBox } from '../lib/ask'
import { Loading, Spinner } from '../components/Loading'
import { GearIcon, HelpIcon } from '../components/icons'
import { Pill } from '../lib/viewSwap'
import { keepValue } from '../lib/useKept'
import { fitInView } from '../lib/fitInView'
import { LOBBY_PAGE_KEY, NAV, type LobbyPage } from '../lib/lobbyNav'

type Dialog = 'import' | 'export' | 'generate' | 'lands' | 'legality' | 'randomize' | 'tokenArt' | 'hand' | null

/** the format chosen in the editor's top bar, kept between visits */
const FORMAT_KEY = 'xmage.deckFormat'

const TYPE_COLORS: Record<string, string> = { Creature: '#d9744f', Planeswalker: '#d06fa0', Instant: '#6f9bd1', Sorcery: '#8f7fd0', Enchantment: '#c9a24a', Artifact: '#b7a98f', Battle: '#c77d5a', Land: '#5d8a5f' }
const PIP_COLORS: Record<string, string> = { W: '#f3ecd0', U: '#5aa6dc', B: '#9a8f94', R: '#e0735a', G: '#4f9a62' }

/** A button that opens a short list of actions below it; Escape or a click elsewhere closes it. */
function Menu({ label, children }: { label: string; children: (close: () => void) => React.ReactNode }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open])
  return (
    <span className="menu-anchor">
      <button className="ed-menu" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {label} <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <>
          <span className="menu-shield" onClick={() => setOpen(false)} />
          <span className="mini-menu" ref={fitInView} role="menu">
            {children(() => setOpen(false))}
          </span>
        </>
      )}
    </span>
  )
}

/** The original's deck editor: a card selector on the left, the deck and its sideboard on the right. */
export function DeckEditor({ onClose }: { onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const deckText = useStore((s) => s.deckText)
  const setDeckText = useStore((s) => s.setDeckText)
  const [deck, setDeck] = useState<Deck>(EMPTY_DECK)
  const [dialog, setDialog] = useState<Dialog>(null)
  const [preview, setPreview] = useState<CardResult | null>(null)
  // a token under the pointer in the Tokens panel or its picker, shown and zoomed like a card
  const [tokenPreview, setTokenPreview] = useState<Card | null>(null)
  const shown = tokenPreview ?? (preview ? toCard(preview) : null)
  const [sets, setSets] = useState<SetInfo[]>([])
  const { decks: saved, save: saveDeck, remove: removeDeck } = useDecks()
  const editing = useUi((s) => s.editing)
  const remote = useStore((s) => s.remote)
  /** the saved deck being edited, so a new name renames it instead of taking another slot */
  const [loadedName, setLoadedName] = useState('')
  const [note, setNote] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  // the deck the editor opens with is on its way from the server
  const [opening, setOpening] = useState(() => (editing ? !!editing.text : !!deckText.trim()))
  const [saving, setSaving] = useState(false)
  // hold Z to enlarge the card under the pointer, as in the game
  const zoomed = useZoom(shown)
  const tilt = useTilt<HTMLDivElement>()
  const [moreStats, setMoreStats] = useState(false)
  /** the deck as it was when Try a change was pressed; edits since are the trial */
  const [before, setBefore] = useState<Deck | null>(null)
  /** cards of the loaded list XMage does not have, offered stand-ins above the deck */
  const [missing, setMissing] = useState<Missing[]>([])

  // the lobby's deck is where editing starts
  useEffect(() => {
    let alive = true
    void rpc<{ sets: SetInfo[] }>('cardSets').then((r) => alive && setSets(r.sets))
    // an editing deck with no text is a new deck: start empty, not with the lobby's
    const opened = editing
      ? editing.text
        ? open(editing.name, editing.text)
        : null
      : deckText.trim()
        ? rpc<{ deck: DeckPreview }>('deckPreview', { text: deckText, deckType: '' }).then((r) => {
            if (!alive) return
            // a sample keeps its name; Save still makes it a new saved deck, as nothing was loaded
            setDeck({ name: SAMPLE_DECKS.find((s) => s.text === deckText)?.name ?? '', main: r.deck.main, side: r.deck.sideboard, tokens: r.deck.tokens })
            setMissing(r.deck.missing ?? [])
          })
        : null
    opened?.catch((e: unknown) => alive && flash(`Could not open the deck: ${e instanceof Error ? e.message : String(e)}`)).finally(() => alive && setOpening(false))
    return () => {
      alive = false
    }
    // only on opening, later edits must not be overwritten by the lobby's copy
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const change = (fn: (d: Deck) => Deck) => {
    setDeck(fn)
    setDirty(true)
  }
  // one note at a time: a new one restarts the clock instead of being cut short by the last one's timer
  const noteTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(noteTimer.current), [])
  const flash = (text: string) => {
    setNote(text)
    clearTimeout(noteTimer.current)
    noteTimer.current = setTimeout(() => setNote(null), 2500)
  }

  const stats = useMemo(() => statsOf(deck.main), [deck.main])
  const advice = useMemo(() => checkup(deck.main), [deck.main])
  const old = useMemo(() => (before ? statsOf(before.main) : null), [before])
  const trial = useMemo(() => (before ? changesOf(before.main, deck.main) : null), [before, deck.main])
  const curveTop = Math.max(1, ...stats.curve, ...(old?.curve ?? []))
  const colors = useMemo(() => deckColors(deck), [deck])
  // a commander: a legendary creature, or a legendary planeswalker (Brawl, Oathbreaker); a companion may sit beside it
  const companions = deck.side.filter((e) => e.card?.rules.some((r) => /^Companion\b/.test(r.replace(/<[^>]*>/g, ''))))
  const commanders = deck.side.filter((e) => !companions.includes(e) && e.card?.supertypes.includes('Legendary') && (e.card.types.includes('Creature') || e.card.types.includes('Planeswalker')))
  const commanderShaped = commanders.length >= 1 && commanders.length <= 2 && companions.length <= 1 && commanders.length + companions.length === deck.side.length
  const face = commanders[0] ?? [...deck.main].filter((e) => e.card && !e.card.types.includes('Land')).sort((a, b) => b.count - a.count || (b.card?.manaValue ?? 0) - (a.card?.manaValue ?? 0))[0]
  const [legality, setLegality] = useState<Legality[] | null>(null)
  // while it checks again the badge stays, dimmed, instead of vanishing and moving the bar
  const [checking, setChecking] = useState(false)
  // every deck type checked a moment after each change, for the badge in the top bar
  useEffect(() => {
    if (!deck.main.length) return setLegality(null)
    let alive = true
    setChecking(true)
    const timer = setTimeout(() => {
      void rpc<{ legality: Legality[] }>('deckLegality', { main: deck.main, sideboard: deck.side }).then(
        (r) => alive && (setLegality(r.legality), setChecking(false)),
        () => alive && setChecking(false),
      )
    }, 1000)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [deck.main, deck.side, rpc])
  const bracketOf = useMemo(() => (commanderShaped ? { main: deck.main, sideboard: deck.side } : null), [commanderShaped, deck.main, deck.side])
  const bracket = useDeckBracket(bracketOf)
  // the format the deck is meant for: its row decides the badge; none chosen, a commander deck is checked for Commander
  const [format, setFormat] = useState(() => localStorage.getItem(FORMAT_KEY) ?? '')
  const chooseFormat = (f: string) => {
    setFormat(f)
    localStorage.setItem(FORMAT_KEY, f)
  }
  const formatRow = legality?.find((l) => l.deckType === (format || (commanderShaped ? 'Variant Magic - Commander' : '')))
  const deckTypes = useStore((s) => s.serverState?.deckTypes) ?? legality?.map((l) => l.deckType) ?? []
  const formatName = (t: string) => t.replace(/^[^-]+ - /, '')
  const badge = !legality
    ? null
    : formatRow
      ? { ok: formatRow.valid, text: `${formatRow.valid ? '✓ Valid' : '✗ Not valid'} for ${formatName(formatRow.deckType)}` }
      : { ok: legality.some((l) => l.valid), text: `Legal in ${legality.filter((l) => l.valid).length} of ${legality.length} deck types` }
  // the preview floats beside the pointer
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const track = (e: PointerEvent) => (pointer.current = { x: e.clientX, y: e.clientY })
    // keyboard focus previews a card too: float beside the focused control
    const focus = (e: FocusEvent) => {
      const r = (e.target as Element).getBoundingClientRect?.()
      if (r) pointer.current = { x: r.right, y: r.top + r.height / 2 }
    }
    window.addEventListener('pointermove', track, { passive: true })
    window.addEventListener('focusin', focus)
    return () => {
      window.removeEventListener('pointermove', track)
      window.removeEventListener('focusin', focus)
    }
  }, [])
  const previewAt = () => {
    const [w, h] = [250, 350]
    const { x, y } = pointer.current
    const left = x + 24 + w < window.innerWidth ? x + 24 : Math.max(8, x - 24 - w)
    return { left, top: Math.min(Math.max(8, y - h / 2), window.innerHeight - h - 8) }
  }
  const add = (card: CardResult, toSide: boolean, anyPrint = true) =>
    change((d) => (toSide ? { ...d, side: addCard(d.side, card, 1, anyPrint) } : { ...d, main: addCard(d.main, card, 1, anyPrint) }))
  // on a phone one of three panes shows, each keeping its own scroll position
  const [pane, setPane] = useState<'find' | 'main' | 'side'>('find')
  const body = useRef<HTMLDivElement>(null)
  const paneScroll = useRef({ find: 0, main: 0, side: 0 })
  const showPane = (p: typeof pane) => {
    if (body.current) paneScroll.current[pane] = body.current.scrollTop
    setPane(p)
  }
  useLayoutEffect(() => {
    if (body.current) body.current.scrollTop = paneScroll.current[pane]
  }, [pane])
  const countOf = (name: string): [number, number] => [deck.main, deck.side].map((l) => l.reduce((n, e) => n + (e.name === name ? e.count : 0), 0)) as [number, number]
  const reprint = (part: 'main' | 'side') => (key: string, card: CardResult) => change((d) => ({ ...d, [part]: setPrint(d[part], key, card) }))

  /** each card's printings, fetched once per name while the editor is open */
  const printsCache = useRef(new Map<string, CardResult[]>())
  const tokenCache = useRef(new Map<string, TokenPrint[]>())
  const [shuffling, setShuffling] = useState(false)
  const randomize = async () => {
    const filter = usePrintFilter.getState().filter
    // only the card types chosen in the dialog, e.g. only lands
    const chosen = (e: DeckEntry) => !!e.card?.types.some((t) => filter.randomTypes.includes(t))
    const names = [...new Set([...deck.main, ...deck.side].filter((e) => (e.card?.prints ?? 0) > 1 && chosen(e)).map((e) => e.name))]
    setShuffling(true)
    try {
      for (const name of names.filter((n) => !printsCache.current.has(n))) {
        printsCache.current.set(name, (await rpc<{ cards: CardResult[] }>('cardPrints', { name })).cards)
      }
      const setMap = new Map(sets.map((s) => [s.code, s]))
      // a name left out answers no printings, so randomizePrints keeps its entries as they are
      const printsOf = (name: string) => (names.includes(name) ? printsCache.current.get(name)?.filter((p) => keepPrint(p, filter, setMap)) : undefined)
      // one random art for each token the deck makes, from the sets not left out
      const tokens: TokenPrint[] = []
      for (const name of filter.randomTypes.includes('Token') ? tokenNames(deck, await loadCardTokens()) : []) {
        if (!tokenCache.current.has(name)) tokenCache.current.set(name, (await rpc<{ prints: TokenPrint[] }>('tokenPrints', { name })).prints)
        const prints = tokenCache.current.get(name)!.filter((t) => !filter.skipSets.includes(t.setCode))
        if (prints.length) tokens.push(prints[Math.floor(Math.random() * prints.length)])
      }
      change((d) => ({ ...d, main: randomizePrints(d.main, printsOf), side: randomizePrints(d.side, printsOf), tokens: tokens.reduce(chooseToken, d.tokens) }))
      setDialog(null)
      flash(names.length || tokens.length ? `New printings for ${names.length} cards and ${tokens.length} tokens, save to keep them` : 'No card here has other printings')
    } catch (e) {
      flash(e instanceof Error ? e.message : String(e))
    } finally {
      setShuffling(false)
    }
  }

  /** One copy across, or every copy when `all` (a card dragged onto the other list). */
  const move = (from: 'main' | 'side') => (key: string, all = false) =>
    change((d) => {
      const entry = d[from].find((e) => entryKey(e) === key)
      if (!entry?.card) return d
      const to = from === 'main' ? 'side' : 'main'
      const n = all ? entry.count : 1
      return { ...d, [from]: removeCard(d[from], key, n), [to]: addCard(d[to], entry.card, n, false) }
    })

  const take = (generated: GeneratedDeck) => {
    change((d) => ({ ...d, main: generated.main, side: generated.sideboard }))
    setMissing([])
    setDialog(null)
    flash(generated.notes[0] ?? `Made a deck of ${count(generated.main)} cards`)
  }

  const open = async (name: string, text: string) => {
    setBefore(null)
    const { deck: d } = await rpc<{ deck: DeckPreview }>('deckPreview', { text, deckType: '' })
    setDeck({ name, main: d.main, side: d.sideboard, tokens: d.tokens })
    setMissing(d.missing ?? [])
    setLoadedName(name)
    setDirty(false)
  }

  /** true once saved */
  const save = async (): Promise<boolean> => {
    const name = deck.name.trim() || (await askText('Save the deck', 'Give the deck a name.', { label: 'Deck name', ok: 'Save' }))?.trim()
    if (!name) return false
    const renaming = loadedName && loadedName !== name && saved.some((d) => d.name === loadedName)
    let oldName = ''
    if (renaming) {
      const how = await choose('Rename or save a copy?', `This deck is saved as “${loadedName}”. Rename it to “${name}”, or keep it and save a copy as “${name}”?`, [
        { label: 'Cancel', value: 'cancel' },
        { label: 'Save a copy', value: 'copy' },
        { label: 'Rename', value: 'rename', kind: 'primary' },
      ])
      if (!how || how === 'cancel') return false
      if (how === 'rename') oldName = loadedName
    }
    setSaving(true)
    try {
      await saveDeck(savedOf(deck, name), oldName)
      setDeck({ ...deck, name })
      setLoadedName(name)
      setDirty(false)
      setBefore(null)
      flash(`Saved “${name}”`)
      return true
    } catch (e) {
      flash(e instanceof Error ? e.message : String(e))
      return false
    } finally {
      setSaving(false)
    }
  }

  /** Leaving for a lobby page asks first when there are edits that are not saved */
  const back = async (to: LobbyPage) => {
    if (dirty) {
      const how = await choose('Leave the deck editor?', `${deck.name.trim() ? `“${deck.name.trim()}”` : 'This deck'} has changes that are not saved.`, [
        { label: 'Keep editing', value: 'stay' },
        { label: 'Leave without saving', value: 'leave' },
        { label: 'Save and leave', value: 'save', kind: 'primary' },
      ])
      if (!how || how === 'stay') return
      if (how === 'save' && !(await save())) return
    }
    keepValue(LOBBY_PAGE_KEY, to)
    onClose()
  }

  const load = async (value: string) => {
    if (!value) return
    if (dirty && !(await confirmBox('Load another deck?', 'The deck you are editing has changes that are not saved. Replace it?', 'Replace it'))) return
    if (value.startsWith('saved:')) {
      const found = saved.find((d) => d.name === value.slice(6))
      if (found) await open(found.name, found.text)
    } else {
      const sample = SAMPLE_DECKS.find((s) => s.name === value.slice(7))
      if (sample) {
        const { deck: d } = await rpc<{ deck: DeckPreview }>('deckPreview', { text: sample.text, deckType: '' })
        setDeck({ name: sample.name, main: d.main, side: d.sideboard, tokens: d.tokens })
        setMissing(d.missing ?? [])
        setLoadedName('')
      }
    }
    setDirty(false)
  }

  const remove = async () => {
    if (!(await confirmBox('Delete this deck?', `Delete the saved deck “${deck.name}”?`, 'Delete', { danger: true }))) return
    removeDeck(deck.name).then(() => setLoadedName(''), (e: unknown) => flash(e instanceof Error ? e.message : String(e)))
  }

  const done = () => {
    // .dck text keeps the printings the deck was built with
    if (deck.main.length) setDeckText(toDck(deck))
    onClose()
  }

  return (
    <div className="deck-editor" data-testid="deck-editor">
      <header className="topbar topnav">
        <span className="brand">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width={30} height={30} />
          <span className="wordmark" aria-hidden="true">
            XMage <span>Prism</span>
          </span>
        </span>
        {/* the lobby's nav: the editor is the Decks page, and any page is one click away */}
        <nav aria-label="Lobby" className="ed-nav">
          {NAV.map((n) => (
            <button key={n.id} className={n.id === 'decks' ? 'on' : ''} aria-current={n.id === 'decks' ? 'page' : undefined} onClick={() => void back(n.id)}>
              {n.id === 'decks' && <Pill name="pill-nav" />}
              {n.name}
            </button>
          ))}
        </nav>
        <span className="ed-crumb" aria-hidden="true">
          ›
        </span>
        <input className="deck-name" value={deck.name} onChange={(e) => change((d) => ({ ...d, name: e.target.value }))} placeholder="Untitled deck" aria-label="Deck name" />
        <Menu label="Deck">
          {(close) => (
            <>
              <button role="menuitem" onClick={async () => (close(), (!dirty || (await confirmBox('Start a new deck?', 'Throw away the changes to this deck and start over?', 'Start over', { danger: true }))) && (setDeck(EMPTY_DECK), setMissing([]), setLoadedName(''), setDirty(false)))}>New</button>
              <label className="menu-load">
                <span>Load</span>
                <select value="" onChange={(e) => (close(), void load(e.target.value))} aria-label="Load a deck">
                  <option value="">Pick a deck…</option>
                  {saved.length > 0 && (
                    <optgroup label="Saved decks">
                      {saved.map((d) => (
                        <option key={d.name} value={`saved:${d.name}`}>
                          {d.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <optgroup label="Samples">
                    {SAMPLE_DECKS.map((s) => (
                      <option key={s.name} value={`sample:${s.name}`}>
                        {s.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
              <button role="menuitem" onClick={() => (close(), setDialog('import'))}>Import</button>
              <button role="menuitem" onClick={() => (close(), setDialog('export'))} disabled={!deck.main.length}>
                Export
              </button>
              {saved.some((d) => d.name === deck.name) && (
                <button role="menuitem" className="danger" onClick={() => (close(), void remove())} title="Delete this saved deck">
                  Delete
                </button>
              )}
            </>
          )}
        </Menu>
        <Menu label="Tools">
          {(close) => (
            <>
              <button role="menuitem" onClick={() => (close(), setDialog('hand'))} disabled={!deck.main.length} data-testid="open-test-hand">
                Draw a test hand
              </button>
              <button role="menuitem" onClick={() => (close(), setDialog('generate'))}>Generate</button>
              <button role="menuitem" onClick={() => (close(), setDialog('lands'))}>Lands</button>
              <button role="menuitem" onClick={() => (close(), setDialog('randomize'))} disabled={!deck.main.length} title="Give every copy of each card a printing picked at random">
                Randomize prints
              </button>
              <button role="menuitem" onClick={() => (close(), setDialog('legality'))} disabled={!deck.main.length}>
                Validate
              </button>
              {!remote && (
                <button role="menuitem" onClick={() => (close(), setDialog('tokenArt'))} title="The token art you uploaded">
                  Token art
                </button>
              )}
            </>
          )}
        </Menu>
        {/* after the menus, so a note coming and going does not push them along */}
        <span className={`muted ed-state ${!note && !dirty && loadedName ? 'done-mark' : ''}`}>{note ?? (dirty ? 'Unsaved changes' : loadedName ? 'Saved' : '')}</span>
        <span className="spacer" />
        <select className="ed-format" value={format} onChange={(e) => chooseFormat(e.target.value)} aria-label="The format this deck is for" title="The format this deck is for: the badge checks the deck against it" data-testid="deck-format">
          <option value="">Any format</option>
          {deckTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        {badge && (
          <button className={`ed-badge ${badge.ok ? 'ok' : 'bad'} ${checking ? 'checking' : ''}`} onClick={() => setDialog('legality')} title={checking ? 'Checking the changes…' : 'See every deck type'}>
            {badge.text}
          </button>
        )}
        <button onClick={() => void save()} disabled={saving || opening}>
          {saving && <Spinner />}
          Save
        </button>
        <button className="primary" onClick={done} title="Use this deck in the lobby">
          Use this deck
        </button>
        <button className="icon-btn" onClick={() => useUi.getState().setHelpOpen(true)} title="Keyboard shortcuts" aria-label="Keyboard shortcuts">
          <HelpIcon size={17} />
        </button>
        <button className="icon-btn" onClick={() => useUi.getState().setSettingsOpen(true)} title="Settings" aria-label="Settings">
          <GearIcon size={17} />
        </button>
      </header>

      <div className="editor-body" ref={body} data-pane={pane}>
        <div className="ed-panes" role="group" aria-label="Show">
          {(
            [
              ['find', 'Find', null],
              ['main', 'Deck', count(deck.main)],
              ['side', 'Sideboard', count(deck.side)],
            ] as const
          ).map(([id, name, n]) => (
            <button key={id} aria-pressed={pane === id} className={pane === id ? 'on' : ''} onClick={() => showPane(id)} data-testid={`pane-${id}`}>
              {name}
              {n !== null && <span className="ed-pane-count">{n}</span>}
            </button>
          ))}
        </div>
        <aside className="left">
          <CardBrowser onAdd={add} onPreview={setPreview} sets={sets} countOf={countOf} />
        </aside>
        <main className={`right ${opening ? 'opening' : ''}`}>
          {opening && <Loading label="Opening the deck" delay />}
          <MissingCards
            missing={missing}
            colors={colors}
            onPreview={setPreview}
            onAdd={(c) => add(c, false)}
            onDismiss={(m) => setMissing((list) => list.filter((x) => x !== m))}
            onReplace={(m, c) => {
              change((d) => ({ ...d, main: addCard(d.main, c, m.count) }))
              setMissing((list) => list.filter((x) => x !== m))
              flash(`${m.count} ${c.name} in place of ${m.name}`)
            }}
          />
          <section className="ed-overview" data-testid="deck-stats" style={face?.card ? ({ '--deck-art': `url("${imageCandidates(toCard(face.card), 'art_crop')[0]}")` } as CSSProperties) : undefined}>
            <h2>Overview</h2>
            <div className="ed-face" onMouseEnter={() => face?.card && setPreview(face.card)} onMouseLeave={() => setPreview(null)}>{face?.card ? <CardImage card={toCard(face.card)} /> : <div className="deck-face-empty" />}</div>
            <div className="ed-sum">
              <div className="ed-title">
                {commanders.length ? commanders.map((c) => c.name).join(' & ') : deck.name || 'New deck'}
                <span className="pips">
                  {[...colors].map((c) => (
                    <i key={c} style={{ background: PIP_COLORS[c] }} />
                  ))}
                </span>
              </div>
              <div className="stat-totals">
                {bracket && (
                  <span className="deck-bracket" title={bracket.why} data-testid="deck-bracket">
                    Bracket {bracketName(bracket.bracket)}
                  </span>
                )}
                {commanders.length ? 'Commander · ' : ''}
                <FlashNum value={stats.total} /> cards · {stats.spells} spells · {stats.lands} lands · average mana value {stats.averageValue.toFixed(2)}
              </div>
              {stats.total > 0 && (
                <>
                  <div className="type-bar" aria-hidden="true">
                    {TYPE_ORDER.filter((t) => stats.types[t]).map((t) => (
                      <span key={t} style={{ flex: stats.types[t], background: TYPE_COLORS[t] }} />
                    ))}
                  </div>
                  <div className="type-legend">
                    {TYPE_ORDER.filter((t) => stats.types[t]).map((t) => (
                      <span key={t}>
                        <i style={{ background: TYPE_COLORS[t] }} />
                        {t} {stats.types[t]}
                      </span>
                    ))}
                  </div>
                </>
              )}
              <button className="link" aria-expanded={moreStats} onClick={() => setMoreStats(!moreStats)}>
                {moreStats ? 'Fewer stats' : 'More stats'}
              </button>
              {!before && deck.main.length > 0 && (
                <button className="link" onClick={() => setBefore(deck)} title="Add and take out cards, and see the deck both ways before you decide" data-testid="try-change">
                  Try a change
                </button>
              )}
            </div>
            <div className="ed-curve" title="Spells by mana value">
              {stats.curve.map((n, i) => (
                <div key={i}>
                  <b>{n || ''}</b>
                  <span className={old ? 'both' : ''} style={{ height: `${(n / curveTop) * 64}px`, ...(old && ({ '--was': n ? `${(old.curve[i] / n) * 100}%` : `${(old.curve[i] / curveTop) * 64}px` } as CSSProperties)) }} />
                  {i === 7 ? '7+' : i}
                </div>
              ))}
            </div>
            {before && old && trial && (
              <div className="ed-trial" data-testid="trial" role="status">
                <b>Trying a change</b>
                <span>
                  {trial.in.length || trial.out.length ? (
                    <>
                      {trial.in.length > 0 && <span className="ok">Maybe in: {trial.in.map((c) => `${c.count} ${c.name}`).join(', ')}. </span>}
                      {trial.out.length > 0 && <span className="bad">Maybe out: {trial.out.map((c) => `${c.count} ${c.name}`).join(', ')}. </span>}
                      <span className="muted">
                        Cards {old.total} to {stats.total}, lands {old.lands} to {stats.lands}, average {old.averageValue.toFixed(2)} to {stats.averageValue.toFixed(2)}. The outline is the deck as it was.
                      </span>
                    </>
                  ) : (
                    'Add or take out cards as usual. The chart shows the deck both ways until you decide.'
                  )}
                </span>
                <button className="small primary" onClick={() => setBefore(null)}>
                  Keep it
                </button>
                <button className="small" onClick={() => (setDeck((d) => ({ ...d, main: before.main, side: before.side })), setBefore(null))}>
                  Put it back
                </button>
              </div>
            )}
            {advice.length > 0 && (
              <ul className="ed-advice" data-testid="deck-advice" aria-label="Deck check-up">
                {advice.map((a) => (
                  <li key={a.text} title={a.names?.length ? `Counted: ${a.names.join(', ')}` : undefined}>
                    {a.text}
                  </li>
                ))}
              </ul>
            )}
            {moreStats && (
              <div className="ed-more">
                <DeckStats stats={stats} />
              </div>
            )}
          </section>
          <div className="deck-columns">
            <DeckView title="Deck" zone="main" entries={deck.main} onAdd={(c) => add(c, false)} onRemove={(n) => change((d) => ({ ...d, main: removeCard(d.main, n) }))} onMove={move('main')} onPrint={reprint('main')} moveLabel="Move to the sideboard" sets={sets} onPreview={setPreview} bracket={bracket} />
            <DeckView title="Sideboard" zone="side" entries={deck.side} onAdd={(c) => add(c, true)} onRemove={(n) => change((d) => ({ ...d, side: removeCard(d.side, n) }))} onMove={move('side')} onPrint={reprint('side')} moveLabel="Move to the deck" sets={sets} onPreview={setPreview} bracket={bracket} />
          </div>
          <TokensPanel deck={deck} onPreview={setTokenPreview} onChoose={(v, p) => change((d) => ({ ...d, tokens: p ? chooseToken(d.tokens, p) : (d.tokens ?? []).filter((t) => t.name !== v.name || (t.pt ?? null) !== v.pt) }))} />
        </main>
      </div>

      {shown && !zoomed && (
        <div className="card-preview" aria-hidden="true" style={previewAt()}>
          <div ref={tilt} className="preview-card tilt">
            <CardImage card={shown} size="large" large />
            <span className="preview-glare" />
          </div>
        </div>
      )}
      {zoomed && <CardZoom card={zoomed} />}
      {dialog === 'import' && (
        <ImportDialog
          onClose={() => setDialog(null)}
          onImport={(incoming, addTo, name, lost) => {
            setMissing((list) => (addTo ? [...list, ...lost] : lost))
            change((d) => {
              if (!addTo) return { name: name ?? d.name, main: incoming.main, side: incoming.side }
              let main = d.main
              let side = d.side
              for (const e of incoming.main) main = e.card ? addCard(main, e.card, e.count) : [...main, e]
              for (const e of incoming.side) side = e.card ? addCard(side, e.card, e.count) : [...side, e]
              return { ...d, main, side }
            })
            setDialog(null)
          }}
        />
      )}
      {dialog === 'export' && <ExportDialog deck={deck} onClose={() => setDialog(null)} />}
      {dialog === 'generate' && <GenerateDialog sets={sets} onClose={() => setDialog(null)} onResult={take} />}
      {dialog === 'lands' && (
        <LandsDialog
          deck={deck}
          sets={sets}
          onClose={() => setDialog(null)}
          onAdd={(lands) => {
            change((d) => ({ ...d, main: lands.reduce((list, { card, n }) => addCard(list, card, n), d.main) }))
            setDialog(null)
          }}
        />
      )}
      {dialog === 'randomize' && <RandomizeDialog sets={sets} busy={shuffling} onClose={() => setDialog(null)} onRandomize={() => void randomize()} />}
      {dialog === 'legality' && <LegalityDialog deck={deck} onClose={() => setDialog(null)} />}
      {dialog === 'hand' && <TestHand deck={deck} commander={commanderShaped} onClose={() => setDialog(null)} />}
      {dialog === 'tokenArt' && <MyTokenArt onClose={() => setDialog(null)} />}
    </div>
  )
}
