import { useEffect, useMemo, useRef, useState } from 'react'
import type { CardResult, DeckEntry, DeckPreview, GeneratedDeck, Missing, SetInfo, TokenPrint } from '../protocol/dto'
import type { Card } from '../protocol/messages'
import { CardImage } from '../components/CardImage'
import { SAMPLE_DECKS } from '../sampleDecks'
import { addCard, chooseToken, count, deckColors, EMPTY_DECK, entryKey, randomizePrints, removeCard, setPrint, statsOf, toCard, type Deck } from '../lib/deckModel'
import { loadCardTokens, tokenNames } from '../lib/cardTokens'
import { savedOf, toDck, useDecks } from '../lib/savedDecks'
import { useUi } from '../lib/useUi'
import { useStore } from '../state/store'
import { CardBrowser } from './deck/CardBrowser'
import { ExportDialog, GenerateDialog, ImportDialog, LandsDialog, LegalityDialog, RandomizeDialog } from './deck/DeckDialogs'
import { keepPrint, usePrintFilter } from '../lib/printFilter'
import { DeckStats } from './deck/DeckStats'
import { DeckView } from './deck/DeckView'
import { MissingCards } from './deck/MissingCards'
import { MyTokenArt, TokensPanel } from './deck/TokensPanel'

type Dialog = 'import' | 'export' | 'generate' | 'lands' | 'legality' | 'randomize' | 'tokenArt' | null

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
  /** the saved deck being edited, so a new name renames it instead of taking another slot */
  const [loadedName, setLoadedName] = useState('')
  const [note, setNote] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  /** cards of the loaded list XMage does not have, offered stand-ins above the deck */
  const [missing, setMissing] = useState<Missing[]>([])

  // the lobby's deck is where editing starts
  useEffect(() => {
    let alive = true
    void rpc<{ sets: SetInfo[] }>('cardSets').then((r) => alive && setSets(r.sets))
    if (editing) void open(editing.name, editing.text)
    else if (deckText.trim()) {
      void rpc<{ deck: DeckPreview }>('deckPreview', { text: deckText, deckType: '' }).then(
        (r) => {
          if (!alive) return
          setDeck({ name: '', main: r.deck.main, side: r.deck.sideboard, tokens: r.deck.tokens })
          setMissing(r.deck.missing ?? [])
        },
      )
    }
    return () => {
      alive = false
    }
    // only on opening, later edits must not be overwritten by the lobby's copy
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // hold Z to enlarge the card under the pointer, as in the game; typing in a field is left alone
  useEffect(() => {
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'z' && !e.repeat && !typing(e.target) && !e.ctrlKey && !e.metaKey && !e.altKey) setZoomed(true)
    }
    const up = (e: KeyboardEvent) => e.key.toLowerCase() === 'z' && setZoomed(false)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', () => setZoomed(false))
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  const change = (fn: (d: Deck) => Deck) => {
    setDeck(fn)
    setDirty(true)
  }
  const flash = (text: string) => {
    setNote(text)
    setTimeout(() => setNote(null), 2500)
  }

  const stats = useMemo(() => statsOf(deck.main), [deck.main])
  const colors = useMemo(() => deckColors(deck), [deck])
  const add = (card: CardResult, toSide: boolean, anyPrint = true) =>
    change((d) => (toSide ? { ...d, side: addCard(d.side, card, 1, anyPrint) } : { ...d, main: addCard(d.main, card, 1, anyPrint) }))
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

  const move = (from: 'main' | 'side') => (key: string) =>
    change((d) => {
      const entry = d[from].find((e) => entryKey(e) === key)
      if (!entry?.card) return d
      const to = from === 'main' ? 'side' : 'main'
      return { ...d, [from]: removeCard(d[from], key), [to]: addCard(d[to], entry.card, 1, false) }
    })

  const take = (generated: GeneratedDeck) => {
    change((d) => ({ ...d, main: generated.main, side: generated.sideboard }))
    setMissing([])
    setDialog(null)
    flash(generated.notes[0] ?? `Made a deck of ${count(generated.main)} cards`)
  }

  const open = async (name: string, text: string) => {
    const { deck: d } = await rpc<{ deck: DeckPreview }>('deckPreview', { text, deckType: '' })
    setDeck({ name, main: d.main, side: d.sideboard, tokens: d.tokens })
    setMissing(d.missing ?? [])
    setLoadedName(name)
    setDirty(false)
  }

  const save = async () => {
    const name = deck.name.trim() || window.prompt('Name the deck')?.trim()
    if (!name) return
    const renaming = loadedName && loadedName !== name && saved.some((d) => d.name === loadedName)
    const oldName = renaming && window.confirm(`Rename “${loadedName}” to “${name}”? Cancel saves a copy instead.`) ? loadedName : ''
    try {
      await saveDeck(savedOf(deck, name), oldName)
      setDeck({ ...deck, name })
      setLoadedName(name)
      setDirty(false)
      flash(`Saved “${name}”`)
    } catch (e) {
      flash(e instanceof Error ? e.message : String(e))
    }
  }

  const load = async (value: string) => {
    if (!value) return
    if (dirty && !window.confirm('Replace the deck you are editing?')) return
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

  const remove = () => {
    if (!window.confirm(`Delete the saved deck “${deck.name}”?`)) return
    removeDeck(deck.name).then(() => setLoadedName(''), (e: unknown) => flash(e instanceof Error ? e.message : String(e)))
  }

  const done = () => {
    // .dck text keeps the printings the deck was built with
    if (deck.main.length) setDeckText(toDck(deck))
    onClose()
  }

  return (
    <div className="deck-editor" data-testid="deck-editor">
      <header className="topbar">
        <h1 className="wordmark">Deck editor</h1>
        <input className="deck-name" value={deck.name} onChange={(e) => change((d) => ({ ...d, name: e.target.value }))} placeholder="Deck name" aria-label="Deck name" />
        <button onClick={() => (!dirty || window.confirm('Throw away this deck and start over?')) && (setDeck(EMPTY_DECK), setMissing([]), setLoadedName(''), setDirty(false))}>New</button>
        <select value="" onChange={(e) => void load(e.target.value)} aria-label="Load a deck">
          <option value="">Load…</option>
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
        <button onClick={() => void save()}>Save</button>
        {saved.some((d) => d.name === deck.name) && (
          <button className="danger" onClick={remove} title="Delete this saved deck">
            Delete
          </button>
        )}
        <button onClick={() => setDialog('import')}>Import</button>
        <button onClick={() => setDialog('export')} disabled={!deck.main.length}>
          Export
        </button>
        <button onClick={() => setDialog('generate')}>Generate</button>
        <button onClick={() => setDialog('lands')}>Lands</button>
        <button onClick={() => setDialog('randomize')} disabled={!deck.main.length} title="Give every copy of each card a printing picked at random">
          Randomize prints
        </button>
        <button onClick={() => setDialog('legality')} disabled={!deck.main.length}>
          Validate
        </button>
        <button onClick={() => setDialog('tokenArt')} title="The token art you uploaded">
          Token art
        </button>
        <span className="spacer" />
        {note && <span className="muted">{note}</span>}
        <button className="primary" onClick={done} title="Use this deck in the lobby">
          Use this deck
        </button>
        <button onClick={onClose}>Back</button>
      </header>

      <div className="editor-body">
        <aside className="left">
          <div className="card-preview" aria-hidden="true">
            {shown ? (
              <div className="preview-card">
                <CardImage card={shown} size="large" large />
              </div>
            ) : (
              <p className="muted">
                Point at a card to read it here.
                <br />
                Hold <kbd>Z</kbd> to enlarge it.
              </p>
            )}
          </div>
          <CardBrowser onAdd={add} onPreview={setPreview} sets={sets} />
        </aside>
        <main className="right">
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
          <DeckStats stats={stats} />
          <DeckView title="Deck" entries={deck.main} onAdd={(c) => add(c, false)} onRemove={(n) => change((d) => ({ ...d, main: removeCard(d.main, n) }))} onMove={move('main')} onPrint={reprint('main')} moveLabel="Move to the sideboard" sets={sets} onPreview={setPreview} />
          <DeckView title="Sideboard" entries={deck.side} onAdd={(c) => add(c, true)} onRemove={(n) => change((d) => ({ ...d, side: removeCard(d.side, n) }))} onMove={move('side')} onPrint={reprint('side')} moveLabel="Move to the deck" sets={sets} onPreview={setPreview} />
          <TokensPanel deck={deck} onPreview={setTokenPreview} onChoose={(name, p) => change((d) => ({ ...d, tokens: p ? chooseToken(d.tokens, p) : (d.tokens ?? []).filter((t) => t.name !== name) }))} />
        </main>
      </div>

      {zoomed && shown && (
        <div className="zoom-overlay" aria-hidden="true" data-testid="zoom">
          <div className="zoom-card">
            <CardImage card={shown} size="large" large />
          </div>
        </div>
      )}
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
      {dialog === 'tokenArt' && <MyTokenArt onClose={() => setDialog(null)} />}
    </div>
  )
}
