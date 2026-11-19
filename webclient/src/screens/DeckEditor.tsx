import { useEffect, useMemo, useState } from 'react'
import type { CardResult, DeckEntry, GeneratedDeck, SetInfo } from '../protocol/dto'
import { CardImage } from '../components/CardImage'
import { SAMPLE_DECKS } from '../sampleDecks'
import { addCard, count, EMPTY_DECK, loadSaved, removeCard, statsOf, toCard, toText, writeSaved, type Deck } from '../lib/deckModel'
import { useStore } from '../state/store'
import { CardBrowser } from './deck/CardBrowser'
import { ExportDialog, GenerateDialog, ImportDialog, LandsDialog, LegalityDialog } from './deck/DeckDialogs'
import { DeckStats } from './deck/DeckStats'
import { DeckView } from './deck/DeckView'

type Dialog = 'import' | 'export' | 'generate' | 'lands' | 'legality' | null

/** The original's deck editor: a card selector on the left, the deck and its sideboard on the right. */
export function DeckEditor({ onClose }: { onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const deckText = useStore((s) => s.deckText)
  const setDeckText = useStore((s) => s.setDeckText)
  const [deck, setDeck] = useState<Deck>(EMPTY_DECK)
  const [dialog, setDialog] = useState<Dialog>(null)
  const [preview, setPreview] = useState<CardResult | null>(null)
  const [sets, setSets] = useState<SetInfo[]>([])
  const [saved, setSaved] = useState(loadSaved)
  const [note, setNote] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  const [zoomed, setZoomed] = useState(false)

  // the lobby's deck is where editing starts
  useEffect(() => {
    let alive = true
    void rpc<{ sets: SetInfo[] }>('cardSets').then((r) => alive && setSets(r.sets))
    if (deckText.trim()) {
      void rpc<{ deck: { main: DeckEntry[]; sideboard: DeckEntry[] } }>('deckPreview', { text: deckText, deckType: '' }).then(
        (r) => alive && setDeck({ name: '', main: r.deck.main, side: r.deck.sideboard }),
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
  const add = (card: CardResult, toSide: boolean) => change((d) => (toSide ? { ...d, side: addCard(d.side, card) } : { ...d, main: addCard(d.main, card) }))

  const move = (from: 'main' | 'side') => (name: string) =>
    change((d) => {
      const entry = d[from].find((e) => e.name === name)
      if (!entry?.card) return d
      const to = from === 'main' ? 'side' : 'main'
      return { ...d, [from]: removeCard(d[from], name), [to]: addCard(d[to], entry.card) }
    })

  const take = (generated: GeneratedDeck) => {
    change((d) => ({ ...d, main: generated.main, side: generated.sideboard }))
    setDialog(null)
    flash(generated.notes[0] ?? `Made a deck of ${count(generated.main)} cards`)
  }

  const save = () => {
    const name = deck.name.trim() || window.prompt('Name the deck')?.trim()
    if (!name) return
    const next = { ...saved, [name]: { ...deck, name } }
    if (writeSaved(next)) {
      setSaved(next)
      setDeck({ ...deck, name })
      setDirty(false)
      flash(`Saved “${name}” in this browser`)
    } else flash('The browser would not save the deck, export it instead')
  }

  const load = async (value: string) => {
    if (!value) return
    if (dirty && !window.confirm('Replace the deck you are editing?')) return
    if (value.startsWith('saved:')) {
      const found = saved[value.slice(6)]
      if (found) setDeck(found)
    } else {
      const sample = SAMPLE_DECKS.find((s) => s.name === value.slice(7))
      if (sample) {
        const { deck: d } = await rpc<{ deck: { main: DeckEntry[]; sideboard: DeckEntry[] } }>('deckPreview', { text: sample.text, deckType: '' })
        setDeck({ name: sample.name, main: d.main, side: d.sideboard })
      }
    }
    setDirty(false)
  }

  const remove = () => {
    if (!saved[deck.name] || !window.confirm(`Delete the saved deck “${deck.name}”?`)) return
    const { [deck.name]: _gone, ...rest } = saved
    writeSaved(rest)
    setSaved(rest)
  }

  const done = () => {
    if (deck.main.length) setDeckText(toText(deck))
    onClose()
  }

  return (
    <div className="deck-editor" data-testid="deck-editor">
      <header className="topbar">
        <h1 className="wordmark">Deck editor</h1>
        <input className="deck-name" value={deck.name} onChange={(e) => change((d) => ({ ...d, name: e.target.value }))} placeholder="Deck name" aria-label="Deck name" />
        <button onClick={() => (!dirty || window.confirm('Throw away this deck and start over?')) && (setDeck(EMPTY_DECK), setDirty(false))}>New</button>
        <select value="" onChange={(e) => void load(e.target.value)} aria-label="Load a deck">
          <option value="">Load…</option>
          {Object.keys(saved).length > 0 && (
            <optgroup label="Saved in this browser">
              {Object.keys(saved).map((n) => (
                <option key={n} value={`saved:${n}`}>
                  {n}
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
        <button onClick={save}>Save</button>
        {saved[deck.name] && (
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
        <button onClick={() => setDialog('legality')} disabled={!deck.main.length}>
          Validate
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
            {preview ? (
              <div className="preview-card">
                <CardImage card={toCard(preview)} size="large" large />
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
          <DeckStats stats={stats} />
          <DeckView title="Deck" entries={deck.main} onAdd={(c) => add(c, false)} onRemove={(n) => change((d) => ({ ...d, main: removeCard(d.main, n) }))} onMove={move('main')} moveLabel="Move to the sideboard" onPreview={setPreview} />
          <DeckView title="Sideboard" entries={deck.side} onAdd={(c) => add(c, true)} onRemove={(n) => change((d) => ({ ...d, side: removeCard(d.side, n) }))} onMove={move('side')} moveLabel="Move to the deck" onPreview={setPreview} />
        </main>
      </div>

      {zoomed && preview && (
        <div className="zoom-overlay" aria-hidden="true" data-testid="zoom">
          <div className="zoom-card">
            <CardImage card={toCard(preview)} size="large" large />
          </div>
        </div>
      )}
      {dialog === 'import' && (
        <ImportDialog
          onClose={() => setDialog(null)}
          onImport={(incoming, addTo, name) => {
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
      {dialog === 'legality' && <LegalityDialog deck={deck} onClose={() => setDialog(null)} />}
    </div>
  )
}
