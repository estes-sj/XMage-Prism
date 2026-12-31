import { FlashNum } from '../components/FlashNum'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { imageCandidates } from '../images/resolver'
import type { CardResult, DeckEntry, DeckPreview, GeneratedDeck, Legality, Missing, SetInfo, TokenPrint } from '../protocol/dto'
import type { Card } from '../protocol/messages'
import { CardImage } from '../components/CardImage'
import { CardZoom, useZoom } from '../components/CardZoom'
import { useTilt } from '../lib/useTilt'
import { SAMPLE_DECKS } from '../sampleDecks'
import { addCard, canLead, chooseToken, count, deckColors, EMPTY_DECK, entryKey, isCompanion, moveCard, NO_FILTER, randomizePrints, removeCard, setPrint, sideParts, statsOf, toCard, TYPE_ORDER, type Deck, type SortBy, type Zone } from '../lib/deckModel'
import { loadCardTokens, tokenNames } from '../lib/cardTokens'
import { savedOf, toDck, useDecks } from '../lib/savedDecks'
import { useUi } from '../lib/useUi'
import { useStore } from '../state/store'
import { CardBrowser } from './deck/CardBrowser'
import { ExportDialog, GenerateDialog, ImportDialog, PreconDialog, StartDialog, LandsDialog, LegalityDialog, RandomizeDialog } from './deck/DeckDialogs'
import { keepPrint, usePrintFilter } from '../lib/printFilter'
import { checkup } from '../lib/checkup'
import { changesOf } from '../lib/deckModel'
import { DeckStats } from './deck/DeckStats'
import { CommanderSlot } from './deck/CommanderSlot'
import { DeckView, type View } from './deck/DeckView'
import { TestHand } from './deck/TestHand'
import { MissingCards } from './deck/MissingCards'
import { MyTokenArt, TokensPanel } from './deck/TokensPanel'
import { bracketName, useDeckBracket } from './lobby/Computers'
import { askText, choose, confirmBox } from '../lib/ask'
import { Loading, Spinner } from '../components/Loading'
import { GearIcon, HelpIcon } from '../components/icons'
import { Pill } from '../lib/viewSwap'
import { readyDeck } from '../lib/readyDeck'
import { keepValue, useKept } from '../lib/useKept'
import { fitInView } from '../lib/fitInView'
import { TOUCH } from '../lib/touch'
import { LOBBY_PAGE_KEY, NAV, type LobbyPage } from '../lib/lobbyNav'

type Dialog = 'start' | 'precon' | 'import' | 'export' | 'generate' | 'lands' | 'legality' | 'randomize' | 'tokenArt' | 'hand' | null

/** the format chosen in the editor's top bar, kept between visits */
const FORMAT_KEY = 'xmage.deckFormat'
/** how the deck was last looked at, kept in this browser */
const LOOK_KEY = 'xmage.deckLook'
interface Look {
  view: View
  sort: SortBy
  /** the card search is folded away */
  folded: boolean
}
const PHONE = '(max-width: 960px)'
function readLook(): Look {
  // piles are too narrow to read on a phone, where rows can be tapped
  const look: Look = { view: matchMedia('(max-width: 600px)').matches ? 'rows' : 'piles', sort: 'type', folded: false }
  try {
    return { ...look, ...(JSON.parse(localStorage.getItem(LOOK_KEY) ?? '{}') as Partial<Look>) }
  } catch {
    return look
  }
}
/** how many changes Undo can take back */
const UNDO = 100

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

/** The deck editor: the card search, the deck, and beside it the commander or sideboard and the Maybe list. */
export function DeckEditor({ onClose }: { onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const deckText = useStore((s) => s.deckText)
  const setDeckText = useStore((s) => s.setDeckText)
  const [deck, setDeckState] = useState<Deck>(EMPTY_DECK)
  // the deck as it is now, for changes made before the next draw
  const now = useRef(deck)
  const setDeck = (d: Deck) => {
    now.current = d
    setDeckState(d)
  }
  /** the deck before each change, newest last */
  const [past, setPast] = useState<{ deck: Deck; dirty: boolean }[]>([])
  const [look, setLookState] = useState(readLook)
  const setLook = (l: Partial<Look>) => {
    const next = { ...look, ...l }
    setLookState(next)
    try {
      localStorage.setItem(LOOK_KEY, JSON.stringify(next))
    } catch {
      // blocked or full storage: the look lasts for this visit
    }
  }
  const [filter, setFilter] = useState(NO_FILTER)
  const [preview, setPreview] = useState<CardResult | null>(null)
  // a token under the pointer in the Tokens panel or its picker, shown and zoomed like a card
  const [tokenPreview, setTokenPreview] = useState<Card | null>(null)
  const shown = tokenPreview ?? (preview ? toCard(preview) : null)
  const [sets, setSets] = useState<SetInfo[]>([])
  const { decks: saved, save: saveDeck, remove: removeDeck } = useDecks()
  const editing = useUi((s) => s.editing)
  // a blank deck asks how to begin
  const [dialog, setDialog] = useState<Dialog>(() => ((editing ? editing.text : deckText.trim()) ? null : 'start'))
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

  /** the lobby's deck as this editor writes it, to tell whether it goes back unchanged */
  const broughtText = useRef('')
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
            // a sample or a generated deck keeps its name; Save still makes it a new saved deck, as nothing was loaded
            const brought = { name: [...SAMPLE_DECKS, readyDeck()].find((s) => s?.text === deckText)?.name ?? '', main: r.deck.main, side: r.deck.sideboard, tokens: r.deck.tokens, maybe: r.deck.maybe }
            broughtText.current = toDck(brought)
            show(brought)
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

  /** another deck on the table: nothing to undo, nothing filtered, and a phone turns to it */
  const show = (d: Deck) => {
    setDeck(d)
    setPast([])
    setFilter(NO_FILTER)
    if (d.main.length) setPane('main')
  }
  const change = (fn: (d: Deck) => Deck) => {
    const was = now.current
    const next = fn(was)
    if (next === was) return
    setPast((p) => [...p.slice(1 - UNDO), { deck: was, dirty }])
    setDeck(next)
    setDirty(true)
  }
  const undo = () => {
    const last = past.at(-1)
    if (!last) return
    // the name is typed, not changed card by card: it stays
    setDeck({ ...last.deck, name: now.current.name })
    setDirty(last.dirty || last.deck.name !== now.current.name)
    setPast(past.slice(0, -1))
  }
  const undoRef = useRef(undo)
  undoRef.current = undo
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'z' || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return
      // a field undoes its own typing, and a dialog has the keyboard to itself
      if ((e.target as Element).closest?.('input, textarea, select') || document.querySelector('.modal')) return
      e.preventDefault()
      undoRef.current()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  // closing the tab or reloading: the browser asks in its own words. shortcut: iPhones may not ask, keep a draft if decks still get lost there
  useEffect(() => {
    if (!dirty) return
    const ask = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', ask)
    return () => window.removeEventListener('beforeunload', ask)
  }, [dirty])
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
  // the format the deck is meant for: its row decides the badge; none chosen, a commander deck is checked for Commander
  const [format, setFormat] = useState(() => {
    // a deck generated in the lobby comes with its format, only for this visit
    const ready = editing ? null : readyDeck()
    if (ready?.rules && ready.text === deckText) return ready.rules
    try {
      return localStorage.getItem(FORMAT_KEY) ?? ''
    } catch {
      return ''
    }
  })
  const parts = useMemo(() => sideParts(deck, format), [deck, format])
  const { commanders, companions } = parts
  const commanderShaped = commanders.length >= 1 && commanders.length <= 2 && companions.length <= 1 && !parts.rest.length
  /** the cards of the deck itself: a commander is one of them, a companion and a sideboard are not */
  const total = stats.total + count(commanders)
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
  const chooseFormat = (f: string) => {
    setFormat(f)
    try {
      localStorage.setItem(FORMAT_KEY, f)
    } catch {
      // blocked or full storage: the format lasts for this visit
    }
  }
  const formatRow = legality?.find((l) => l.deckType === (format || (commanderShaped ? 'Variant Magic - Commander' : '')))
  const deckTypes = useStore((s) => s.serverState?.deckTypes) ?? legality?.map((l) => l.deckType) ?? []
  const formatName = (t: string) => t.replace(/^[^-]+ - /, '')
  const badge = !legality
    ? null
    : formatRow
      ? { ok: formatRow.valid, text: `${formatRow.valid ? '✓ Valid' : '✗ Not valid'} for ${formatName(formatRow.deckType)}` }
      : { ok: legality.some((l) => l.valid), text: `Legal in ${legality.filter((l) => l.valid).length} of ${legality.length} deck types` }
  // the large picture stands beside the card it shows, and beside the whole search panel for a card found there
  const anchor = useRef<Element | null>(null)
  useEffect(() => {
    const track = (e: Event) => {
      const el = (e.target as Element).closest?.('.result, .dentry, .row-line, .lead-card, .lead-choice, .print, .token-slot')
      if (el) anchor.current = el
    }
    window.addEventListener('pointerover', track, { passive: true })
    // keyboard focus previews a card too
    window.addEventListener('focusin', track)
    return () => {
      window.removeEventListener('pointerover', track)
      window.removeEventListener('focusin', track)
    }
  }, [])
  const previewAt = () => {
    const [w, h] = [250, 350]
    const card = anchor.current?.getBoundingClientRect() ?? { left: 0, right: 0, top: 0, height: 0 }
    const { left, right } = anchor.current?.closest('.editor-body > .left')?.getBoundingClientRect() ?? card
    return {
      left: right + 12 + w <= window.innerWidth ? right + 12 : Math.max(8, left - 12 - w),
      top: Math.min(Math.max(8, card.top + card.height / 2 - h / 2), window.innerHeight - h - 8),
    }
  }
  const addTo = (to: Zone) => (card: CardResult, anyPrint = true) => change((d) => ({ ...d, [to]: addCard(d[to] ?? [], card, 1, anyPrint) }))
  const addMain = addTo('main')
  /** where the search's second button puts a card: a commander deck has no sideboard, so its slot while empty, or the Maybe list */
  const secondFor = (card: CardResult): { label: string; to: string; zone: Zone } =>
    !parts.commander
      ? { label: 'Side', to: 'the sideboard', zone: 'side' }
      : !commanders.length && canLead(card)
        ? { label: 'Lead', to: 'the commander’s slot', zone: 'side' }
        : { label: 'Maybe', to: 'the Maybe list', zone: 'maybe' }
  // on a phone one of three panes shows, each keeping its own scroll position
  const [pane, setPane] = useState<'find' | 'main' | 'side'>('find')
  // where the deck was scrolled to, for the next visit to the same deck
  const [place, setPlace] = useKept('ed-place', { name: '', top: 0 })
  const deckPlace = useRef(0)
  const body = useRef<HTMLDivElement>(null)
  const paneScroll = useRef({ find: 0, main: 0, side: 0 })
  const showPane = (p: typeof pane) => {
    if (body.current) paneScroll.current[pane] = body.current.scrollTop
    setPane(p)
  }
  useLayoutEffect(() => {
    if (body.current) body.current.scrollTop = paneScroll.current[pane]
  }, [pane])
  /** the box that scrolls the deck: its own column, or the page on a phone */
  const scroller = () => (matchMedia(PHONE).matches ? body.current : body.current?.querySelector<HTMLElement>(':scope > .right'))
  useEffect(() => {
    if (opening || !place.top || place.name !== deck.name) return
    // once the piles have measured their room
    const frame = requestAnimationFrame(() => scroller()?.scrollTo(0, place.top))
    return () => cancelAnimationFrame(frame)
    // only as the deck opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opening])
  const leave = () => {
    setPlace({ name: deck.name, top: deckPlace.current })
    onClose()
  }
  const countOf = (name: string) => {
    const copies = (list: DeckEntry[]) => list.reduce((n, e) => n + (e.name === name ? e.count : 0), 0)
    return { deck: copies(deck.main) + copies(commanders), side: copies(companions) + copies(parts.rest), maybe: copies(deck.maybe ?? []) }
  }
  const reprint = (part: Zone) => (key: string, card: CardResult) => change((d) => ({ ...d, [part]: setPrint(d[part] ?? [], key, card) }))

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

  /** One copy to another list, or every copy when `all` (a card dragged there). */
  const move = (from: Zone) => (key: string, to: Zone | 'lead', all = false) => {
    if (to !== 'lead') return change((d) => moveCard(d, from, key, to, all))
    const card = now.current[from]?.find((e) => entryKey(e) === key)?.card
    if (!card || !(canLead(card) || isCompanion(card))) return flash(`${card?.name ?? 'This card'} cannot be a commander`)
    change((d) => moveCard(d, from, key, 'side'))
  }

  const take = (generated: GeneratedDeck) => {
    change((d) => ({ ...d, main: generated.main, side: generated.sideboard }))
    setMissing([])
    setDialog(null)
    flash(generated.notes[0] ?? `Made a deck of ${count(generated.main)} cards`)
  }

  const open = async (name: string, text: string) => {
    setBefore(null)
    const { deck: d } = await rpc<{ deck: DeckPreview }>('deckPreview', { text, deckType: '' })
    show({ name, main: d.main, side: d.sideboard, tokens: d.tokens, maybe: d.maybe })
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
      // a card changed while it was saving is not in the saved deck
      setDirty(now.current !== deck)
      setDeck({ ...now.current, name })
      setPast((p) => p.map((x) => ({ ...x, dirty: true })))
      setLoadedName(name)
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
    leave()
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
        show({ name: sample.name, main: d.main, side: d.sideboard, tokens: d.tokens, maybe: d.maybe })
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
    const text = toDck(deck)
    // unchanged, the lobby keeps its own text, by which it knows a sample or generated deck
    if (deck.main.length && text !== broughtText.current) setDeckText(text)
    leave()
  }

  return (
    <div className="deck-editor" data-testid="deck-editor">
      <header className="topbar topnav">
        <a className="brand" href="./" onClick={(e) => (e.preventDefault(), void back('play'))} title="Play">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width={30} height={30} />
          <span className="wordmark">
            XMage <span>Prism</span>
          </span>
        </a>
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
        <input className="deck-name" value={deck.name} onChange={(e) => (setDeck({ ...now.current, name: e.target.value }), setDirty(true))} placeholder="Untitled deck" aria-label="Deck name" />
        <Menu label="Deck">
          {(close) => (
            <>
              <button role="menuitem" onClick={async () => (close(), (!dirty || (await confirmBox('Start a new deck?', 'Throw away the changes to this deck and start over?', 'Start over', { danger: true }))) && (show(EMPTY_DECK), setMissing([]), setLoadedName(''), setDirty(false), setDialog('start')))}>New</button>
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
              {!remote && <button role="menuitem" onClick={() => (close(), setDialog('precon'))}>Ready-made</button>}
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
        <button onClick={undo} disabled={!past.length} title="Take back the last change (Ctrl+Z)">
          Undo
        </button>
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

      <div
        className={`editor-body ${look.folded ? 'folded' : ''}`}
        ref={body}
        data-pane={pane}
        onScrollCapture={(e) => {
          if (e.target === scroller() && (pane === 'main' || !matchMedia(PHONE).matches)) deckPlace.current = (e.target as HTMLElement).scrollTop
        }}
      >
        <div className="ed-panes" role="group" aria-label="Show">
          {(
            [
              ['find', 'Add cards', null],
              ['main', 'Deck', total],
              ['side', parts.commander ? 'Commander' : 'Sideboard', parts.commander ? null : count(deck.side)],
            ] as const
          ).map(([id, name, n]) => (
            <button key={id} aria-pressed={pane === id} className={pane === id ? 'on' : ''} onClick={() => showPane(id)} data-testid={`pane-${id}`}>
              {name}
              {n !== null && <span className="ed-pane-count">{n}</span>}
            </button>
          ))}
        </div>
        <aside className="left">
          {/* folded, the search keeps its words and results for when it opens again */}
          <button className="unfold" onClick={() => setLook({ folded: false })} aria-label="Show the card search">
            Add cards
          </button>
          <CardBrowser onAdd={(c, second, anyPrint) => addTo(second ? secondFor(c).zone : 'main')(c, anyPrint)} second={secondFor} onFold={() => setLook({ folded: true })} onPreview={setPreview} sets={sets} countOf={countOf} commanders={commanders.map((e) => e.name)} />
        </aside>
        <main className={`right ${opening ? 'opening' : ''}`}>
          {opening && <Loading label="Opening the deck" delay />}
          <MissingCards
            missing={missing}
            colors={colors}
            onPreview={setPreview}
            onAdd={(c) => addMain(c)}
            onDismiss={(m) => setMissing((list) => list.filter((x) => x !== m))}
            onReplace={(m, c) => {
              change((d) => ({ ...d, main: addCard(d.main, c, m.count) }))
              setMissing((list) => list.filter((x) => x !== m))
              flash(`${m.count} ${c.name} in place of ${m.name}`)
            }}
          />
          <section className="ed-overview" data-testid="deck-stats" style={face?.card ? ({ '--deck-art': `url("${imageCandidates(toCard(face.card), 'art_crop')[0]}")` } as CSSProperties) : undefined}>
            <h2>Overview</h2>
            <div className="ed-line">
              <span className={`ed-total ${parts.size && total === parts.size ? 'full' : ''}`}>
                <FlashNum value={total} />
                {parts.size ? ` of ${parts.size}` : ''} cards
              </span>
              <span>{stats.lands} lands</span>
              <span className="ed-average">average cost {stats.averageValue.toFixed(2)}</span>
              {bracket && (
                <span className="deck-bracket" title={bracket.why} data-testid="deck-bracket">
                  Bracket {bracketName(bracket.bracket)}
                </span>
              )}
              <button className="link" aria-expanded={moreStats} onClick={() => setMoreStats(!moreStats)}>
                {moreStats ? 'Fewer stats' : 'More stats'}
                {!moreStats && advice.length > 0 && <span className="muted">{` · ${advice.length} ${advice.length === 1 ? 'tip' : 'tips'}`}</span>}
              </button>
              {!before && deck.main.length > 0 && (
                <button className="link" onClick={() => setBefore(deck)} title="Add and take out cards, and see the deck both ways before you decide" data-testid="try-change">
                  Try a change
                </button>
              )}
              <div className={`ed-bars ${filter.value !== null ? 'chosen' : ''}`} role="group" aria-label="Spells by mana value">
                {stats.curve.map((n, i) => {
                  const cost = i === 7 ? '7 or more' : i
                  return (
                    <button key={i} aria-pressed={filter.value === i} disabled={!n && filter.value !== i} title={`${n} spells that cost ${cost}`} aria-label={`Show the ${n} spells that cost ${cost}`} onClick={() => setFilter({ ...filter, value: filter.value === i ? null : i })}>
                      <span className={old ? 'both' : ''} style={{ height: `${(n / curveTop) * 24}px`, ...(old && ({ '--was': `${(old.curve[i] / curveTop) * 24}px` } as CSSProperties)) }} />
                      {i === 7 ? '7+' : i}
                    </button>
                  )
                })}
              </div>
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
                <button className="small" onClick={() => (change((d) => ({ ...d, main: before.main, side: before.side, maybe: before.maybe })), setBefore(null))}>
                  Put it back
                </button>
              </div>
            )}
            {moreStats && (
              <div className="ed-more">
                <div className="ed-title">
                  {commanders.length ? commanders.map((c) => c.name).join(' & ') : deck.name || 'New deck'}
                  <span className="pips">
                    {[...colors].map((c) => (
                      <i key={c} style={{ background: PIP_COLORS[c] }} />
                    ))}
                  </span>
                </div>
                {stats.total > 0 && (
                  <div className="type-bar" aria-hidden="true">
                    {TYPE_ORDER.filter((t) => stats.types[t]).map((t) => (
                      <span key={t} style={{ flex: stats.types[t], background: TYPE_COLORS[t] }} />
                    ))}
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
                <DeckStats stats={stats} />
              </div>
            )}
          </section>
          <div className="deck-columns">
            <DeckView
              zone="main"
              entries={deck.main}
              onAdd={(c) => addMain(c, false)}
              onRemove={(n) => change((d) => ({ ...d, main: removeCard(d.main, n) }))}
              onMove={move('main')}
              moves={parts.commander ? ['maybe'] : ['side', 'maybe']}
              onPrint={reprint('main')}
              sets={sets}
              onPreview={setPreview}
              empty={TOUCH ? 'Nothing here yet. Tap + Deck on a card to add it.' : 'Nothing here yet. Double-click a card to add it.'}
              main={{ view: look.view, setView: (view) => setLook({ view }), sort: look.sort, setSort: (sort) => setLook({ sort }), filter, setFilter, bracket }}
            />
            <div className="ed-rail">
              {(parts.commander || parts.open) && (
                <CommanderSlot
                  deck={deck}
                  parts={parts}
                  format={format}
                  sets={sets}
                  onPreview={setPreview}
                  onChoose={(from, key, instead) => change((d) => moveCard(instead ? moveCard(d, 'side', instead, 'main') : d, from, key, 'side'))}
                  onBack={(key) => change((d) => moveCard(d, 'side', key, 'main'))}
                  onPrint={reprint('side')}
                />
              )}
              {(!parts.commander || parts.rest.length > 0) && (
                <DeckView
                  zone="side"
                  entries={parts.rest}
                  onAdd={(c) => addTo('side')(c, false)}
                  onRemove={(n) => change((d) => ({ ...d, side: removeCard(d.side, n) }))}
                  onMove={move('side')}
                  moves={['main', 'maybe']}
                  onPrint={reprint('side')}
                  sets={sets}
                  onPreview={setPreview}
                  empty={TOUCH ? 'Cards to swap in between games. Tap + Side on a card to put it here.' : 'Cards to swap in between games. Alt + double-click a card, or drag one here.'}
                />
              )}
              <DeckView
                zone="maybe"
                entries={deck.maybe ?? []}
                onAdd={(c) => addTo('maybe')(c, false)}
                onRemove={(n) => change((d) => ({ ...d, maybe: removeCard(d.maybe ?? [], n) }))}
                onMove={move('maybe')}
                moves={parts.commander ? ['main'] : ['main', 'side']}
                onPrint={reprint('maybe')}
                sets={sets}
                onPreview={setPreview}
                empty="Cards you are thinking about. They are saved with the deck and never enter a game."
              />
            </div>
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
      {dialog === 'start' && (
        <StartDialog
          onPick={(how) => {
            setDialog(how === 'scratch' ? null : how)
            if (how === 'scratch') setPane('find')
          }}
          precons={!remote}
        />
      )}
      {dialog === 'precon' && (
        <PreconDialog
          onClose={() => setDialog(null)}
          onPick={async (name, text) => {
            const { deck: d } = await rpc<{ deck: DeckPreview }>('deckPreview', { text, deckType: '' })
            change(() => ({ name, main: d.main, side: d.sideboard, tokens: d.tokens, maybe: d.maybe }))
            setMissing(d.missing ?? [])
            setPane('main')
            setDialog(null)
          }}
        />
      )}
      {dialog === 'import' && (
        <ImportDialog
          blank={!deck.main.length && !deck.side.length}
          onClose={() => setDialog(null)}
          onImport={(incoming, onto, name, lost) => {
            setMissing((list) => (onto ? [...list, ...lost] : lost))
            change((d) => {
              if (!onto) return { name: name ?? d.name, main: incoming.main, side: incoming.side, maybe: incoming.maybe }
              let main = d.main
              let side = d.side
              for (const e of incoming.main) main = e.card ? addCard(main, e.card, e.count) : [...main, e]
              for (const e of incoming.side) side = e.card ? addCard(side, e.card, e.count) : [...side, e]
              return { ...d, main, side }
            })
            setPane('main')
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
