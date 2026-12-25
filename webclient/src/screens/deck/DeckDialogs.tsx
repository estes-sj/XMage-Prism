import { useEffect, useState } from 'react'
import type { CardResult, DeckPreview, GenOptions, GeneratedDeck, Legality, Missing, SetInfo } from '../../protocol/dto'
import { Modal } from '../../components/game/Modal'
import { BASIC_LANDS, COLOR_NAMES, count, sideParts, suggestLands, type Deck } from '../../lib/deckModel'
import { useStore } from '../../state/store'
import { ManaSymbol } from '../../lib/richText'
import { PrintFilterControls } from './PrintPicker'
import { Shelf } from '../lobby/Shelf'
import { RANDOM_KINDS, usePrintFilter } from '../../lib/printFilter'

const asError = (e: unknown) => (e instanceof Error ? e.message : String(e))

// ---------- a blank deck ----------

/** What a blank deck can start from. */
export function StartDialog({ onPick, precons }: { onPick: (how: 'import' | 'precon' | 'scratch') => void; precons: boolean }) {
  return (
    <Modal title="How do you want to start?" onClose={() => onPick('scratch')} testId="start-dialog">
      <div className="deck-start">
        <button onClick={() => onPick('import')}>
          <b>Paste or import</b>
          <span>A list, a file, or a link to a Moxfield or Archidekt deck</span>
        </button>
        {precons && (
          <button onClick={() => onPick('precon')}>
            <b>Use a ready-made deck</b>
            <span>Commander and 60 card decks, to play as they are or change</span>
          </button>
        )}
        <button onClick={() => onPick('scratch')}>
          <b>Start from scratch</b>
          <span>Search for cards and add them one by one</span>
        </button>
      </div>
    </Modal>
  )
}

/** The ready-made decks, to open one in the editor. */
export function PreconDialog({ onClose, onPick }: { onClose: () => void; onPick: (name: string, text: string) => Promise<void> }) {
  const [find, setFind] = useState('')
  return (
    <Modal title="Ready-made decks" wide onClose={onClose} testId="precon-dialog">
      <input type="search" placeholder="Find a deck" aria-label="Find a deck" value={find} onChange={(e) => setFind(e.target.value)} />
      <Shelf find={find} onPick={onPick} />
    </Modal>
  )
}

// ---------- import ----------

export const IMPORT_FORMATS: { id: string; label: string }[] = [
  { id: '', label: 'Detect it' },
  { id: 'txt', label: 'Plain text (4 Lightning Bolt)' },
  { id: 'dck', label: 'XMage (.dck)' },
  { id: 'dec', label: 'MTGO / Forge (.dec)' },
  { id: 'dek', label: 'MTG Online (.dek)' },
  { id: 'mtga', label: 'MTG Arena' },
  { id: 'cod', label: 'Cockatrice (.cod)' },
  { id: 'o8d', label: 'OCTGN (.o8d)' },
  { id: 'mwdeck', label: 'Magic Workstation (.mwDeck)' },
  { id: 'json', label: 'MTGJSON (.json)' },
]

/** what an imported list has beside the deck, by the name it gets in the editor */
function sideName(d: DeckPreview) {
  const { commander, commanders } = sideParts({ main: d.main, side: d.sideboard }, '')
  return commander ? `with ${commanders.map((c) => c.name).join(' and ')} as commander` : `${count(d.sideboard)} in the sideboard`
}

export function ImportDialog({ blank, onClose, onImport }: { /** nothing in the deck yet: nothing to add to or replace */ blank: boolean; onClose: () => void; onImport: (deck: Pick<Deck, 'main' | 'side' | 'maybe'>, add: boolean, name: string | undefined, missing: Missing[]) => void }) {
  const rpc = useStore((s) => s.rpc)
  const [text, setText] = useState('')
  const [format, setFormat] = useState('')
  const [name, setName] = useState<string | undefined>()
  const [result, setResult] = useState<DeckPreview | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)

  const read = async () => {
    setBusy(true)
    setFailed(null)
    try {
      let list = text
      // a link to a Moxfield or Archidekt deck: the server reads the deck from the site, the list then shows in the box
      if (/^\s*https?:\/\/\S+\s*$/.test(text)) {
        const linked = await rpc<{ name: string; text: string }>('deckFromLink', { url: text.trim() })
        list = linked.text
        setText(list)
        setFormat('')
        if (linked.name) setName(linked.name)
      }
      const { deck } = await rpc<{ deck: DeckPreview }>('deckPreview', { text: list, format: list === text ? format : '', deckType: '' })
      setResult(deck)
    } catch (e) {
      setResult(null)
      setFailed(asError(e))
    } finally {
      setBusy(false)
    }
  }

  const pickFile = async (file: File | undefined) => {
    if (!file) return
    if (file.size > 200_000) return setFailed('That file is too big for a decklist (over 200 KB).')
    const ext = /\.([a-z0-9]+)$/i.exec(file.name)?.[1]?.toLowerCase() ?? ''
    // Arena, Moxfield and MTGGoldfish all save as .txt: what is in it says which
    setFormat(ext !== 'txt' && IMPORT_FORMATS.some((f) => f.id === ext) ? ext : '')
    setName(file.name.replace(/\.[^.]+$/, ''))
    setText(await file.text())
    setResult(null)
  }

  const found = result ? count(result.main) + count(result.sideboard) : 0
  const unknown = result ? [...result.main, ...result.sideboard].filter((e) => !e.card).length + (result.missing?.length ?? 0) : 0

  return (
    <Modal
      title="Import a deck"
      wide
      onClose={onClose}
      testId="import-dialog"
      footer={
        <>
          <span className="muted hint">
            {result ? `${count(result.main)} in the deck, ${sideName(result)}${unknown ? `, ${unknown} not in XMage (stand-ins are offered after the import)` : ''}` : 'Paste a list or a Moxfield or Archidekt link, or choose a file, then read it.'}
          </span>
          <button className={blank && !found ? 'primary' : ''} onClick={() => void read()} disabled={!text.trim() || busy}>
            {busy ? 'Reading…' : 'Read it'}
          </button>
          {!blank && (
            <button disabled={!found} onClick={() => result && onImport({ main: result.main, side: result.sideboard }, true, undefined, result.missing ?? [])}>
              Add to deck
            </button>
          )}
          <button className={blank && !found ? '' : 'primary'} disabled={!found} onClick={() => result && onImport({ main: result.main, side: result.sideboard, maybe: result.maybe }, false, name, result.missing ?? [])}>
            {blank ? 'Use this list' : 'Replace deck'}
          </button>
        </>
      }
    >
      <div className="row wrap">
        <label className="grow">
          Format
          <select value={format} onChange={(e) => setFormat(e.target.value)}>
            {IMPORT_FORMATS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
        <label className="file-pick">
          From a file
          <input type="file" accept=".txt,.dck,.dec,.dek,.cod,.o8d,.mwDeck,.mwdeck,.json,.mtga" onChange={(e) => void pickFile(e.target.files?.[0])} />
        </label>
      </div>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setResult(null)
        }}
        rows={12}
        spellCheck={false}
        placeholder={'4 Lightning Bolt\n20 Mountain\n\n2 Smash to Smithereens\n\nor a link: https://moxfield.com/decks/…'}
        aria-label="Decklist"
      />
      {failed && <p className="bad small-text">{failed}</p>}
      {result && result.errors.length > 0 && (
        <ul className="problems small-text">
          {result.errors.slice(0, 12).map((e, i) => (
            <li key={i} className="bad">
              {e}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}

// ---------- export ----------

const EXPORT_FORMATS: { id: string; label: string; ext: string }[] = [
  { id: 'xmage', label: 'XMage (.dck)', ext: 'dck' },
  { id: 'xmage-info', label: 'XMage with card info (.dck)', ext: 'dck' },
  { id: 'mtgo', label: 'MTG Online / plain text (.dek)', ext: 'dek' },
  { id: 'arena', label: 'MTG Arena', ext: 'txt' },
]

export function ExportDialog({ deck, onClose }: { deck: Deck; onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const [format, setFormat] = useState('xmage')
  const [text, setText] = useState('')
  const [failed, setFailed] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let alive = true
    rpc<{ text: string }>('deckExport', { main: deck.main, sideboard: deck.side, format })
      .then((r) => alive && setText(r.text))
      .catch((e) => alive && setFailed(asError(e)))
    return () => {
      alive = false
    }
  }, [rpc, deck, format])

  const ext = EXPORT_FORMATS.find((f) => f.id === format)?.ext ?? 'txt'
  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${(deck.name || 'deck').replace(/[^\w.-]+/g, '_')}.${ext}`
    a.click()
    URL.revokeObjectURL(url)
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setFailed('The browser would not copy. Select the text and copy it by hand.')
    }
  }

  return (
    <Modal
      title="Export the deck"
      wide
      onClose={onClose}
      testId="export-dialog"
      footer={
        <>
          <button onClick={() => void copy()}>{copied ? <span className="done-mark">Copied</span> : 'Copy'}</button>
          <button className="primary" onClick={download} disabled={!text}>
            Download .{ext}
          </button>
        </>
      }
    >
      <label>
        Format
        <select value={format} onChange={(e) => setFormat(e.target.value)}>
          {EXPORT_FORMATS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>
      </label>
      <textarea value={text} readOnly rows={14} spellCheck={false} aria-label="Exported deck" />
      {failed && <p className="bad small-text">{failed}</p>}
    </Modal>
  )
}

// ---------- generate ----------

export const DEFAULT_GEN: GenOptions = {
  colors: '',
  format: 'all',
  size: 60,
  singleton: false,
  artifacts: false,
  nonBasicLands: false,
  colorless: false,
  commander: false,
  customDistribution: false,
  creaturePercent: 38,
  nonCreaturePercent: 21,
  landPercent: 41,
  curve: 'default',
}

const COLOR_KEYS = ['W', 'U', 'B', 'R', 'G']

/** The original's generator dialog. Each deck is new: the colours and options narrow the pool, the cards are drawn at random. */
export function GenerateDialog({ sets, onClose, onResult, title = 'Generate a deck', submit = 'Generate' }: { sets: SetInfo[]; onClose: () => void; onResult: (deck: GeneratedDeck, options: GenOptions) => void; title?: string; submit?: string }) {
  const rpc = useStore((s) => s.rpc)
  const [o, setO] = useState<GenOptions>(DEFAULT_GEN)
  const [random, setRandom] = useState(0)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const picked = o.colors.replace(/X/g, '')
  const sum = o.creaturePercent + o.nonCreaturePercent + o.landPercent
  const upd = (patch: Partial<GenOptions>) => setO((old) => ({ ...old, ...patch }))
  const toggle = (c: string) => upd({ colors: picked.includes(c) ? picked.replace(c, '') : picked + c })

  const go = async () => {
    setBusy(true)
    setFailed(null)
    try {
      const options = { ...o, colors: picked + 'X'.repeat(random) }
      const { deck } = await rpc<{ deck: GeneratedDeck }>('deckGenerate', { options })
      onResult(deck, options)
    } catch (e) {
      setFailed(asError(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title={title}
      onClose={onClose}
      testId="generate-dialog"
      footer={
        <>
          {failed && <span className="bad hint">{failed}</span>}
          <button onClick={onClose}>Cancel</button>
          <button className="primary" disabled={busy || (o.customDistribution && sum !== 100) || (!picked && !random)} onClick={() => void go()}>
            {busy ? 'Working…' : submit}
          </button>
        </>
      }
    >
      <div className="gen-colors" role="group" aria-label="Colours">
        <span className="muted">Colours</span>
        {COLOR_KEYS.map((c) => (
          <button key={c} className={`tog color-${c} ${picked.includes(c) ? 'on' : ''}`} aria-pressed={picked.includes(c)} title={COLOR_NAMES[c]} onClick={() => toggle(c)}>
            <ManaSymbol symbol={c} size={22} />
          </button>
        ))}
        <label className="inline" title="Random colours added to the ones you picked">
          + random
          <input type="number" min={0} max={5 - picked.length} value={random} onChange={(e) => setRandom(Math.max(0, Math.min(5 - picked.length, Number(e.target.value) || 0)))} />
        </label>
      </div>
      <label>
        Cards from
        <select value={o.format} onChange={(e) => upd({ format: e.target.value })}>
          <option value="all">Any set</option>
          <option value="modern">Modern era (8th Edition on)</option>
          <option value="pioneer">Pioneer era (Return to Ravnica on)</option>
          <option value="historic">Historic era (Dominaria on)</option>
          <optgroup label="One set">
            {sets.map((s) => (
              <option key={s.code} value={`set:${s.code}`}>
                {s.name} ({s.code})
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <label>
        Deck size
        <select value={o.size} onChange={(e) => upd({ size: Number(e.target.value) })}>
          <option value={40}>40</option>
          <option value={60}>60</option>
          <option value={100}>100</option>
        </select>
      </label>
      <div className="gen-checks">
        <label className="check">
          <input type="checkbox" checked={o.singleton} disabled={o.commander} onChange={() => upd({ singleton: !o.singleton })} /> Singleton
        </label>
        <label className="check">
          <input type="checkbox" checked={o.artifacts} onChange={() => upd({ artifacts: !o.artifacts })} /> Artifacts
        </label>
        <label className="check">
          <input type="checkbox" checked={o.nonBasicLands} onChange={() => upd({ nonBasicLands: !o.nonBasicLands })} /> Non-basic lands
        </label>
        <label className="check">
          <input type="checkbox" checked={o.colorless} onChange={() => upd({ colorless: !o.colorless })} /> Colorless mana
        </label>
        <label className="check" title="Makes a legendary creature of your colours the commander and the deck singleton">
          <input type="checkbox" checked={o.commander} onChange={() => upd({ commander: !o.commander, singleton: !o.commander ? true : o.singleton, size: !o.commander ? 100 : o.size })} /> Commander
        </label>
        <label className="check">
          <input type="checkbox" checked={o.customDistribution} onChange={() => upd({ customDistribution: !o.customDistribution })} /> Customize distribution
        </label>
      </div>
      {o.customDistribution && (
        <div className="gen-advanced">
          {(
            [
              ['creaturePercent', 'Creatures'],
              ['nonCreaturePercent', 'Non-creatures'],
              ['landPercent', 'Lands'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="slider">
              <span>{label}</span>
              <input type="range" min={0} max={100} value={o[key]} onChange={(e) => upd({ [key]: Number(e.target.value) })} />
              <output>{o[key]}%</output>
            </label>
          ))}
          <p className={sum === 100 ? 'muted small-text' : 'bad small-text'}>The three must add up to 100%, now {sum}%.</p>
          <label>
            Mana curve
            <select value={o.curve} onChange={(e) => upd({ curve: e.target.value })}>
              <option value="low">Low (cheap cards)</option>
              <option value="default">Default</option>
              <option value="high">High (expensive cards)</option>
            </select>
          </label>
        </div>
      )}
    </Modal>
  )
}

// ---------- basic lands ----------

export function LandsDialog({ deck, sets, onClose, onAdd }: { deck: Deck; sets: SetInfo[]; onClose: () => void; onAdd: (cards: { card: CardResult; n: number }[]) => void }) {
  const rpc = useStore((s) => s.rpc)
  const [size, setSize] = useState(deck.main.some((e) => e.card?.supertypes.includes('Legendary')) && count(deck.main) > 60 ? 100 : 60)
  const [set, setSet] = useState('')
  const [n, setN] = useState<Record<string, number>>({ W: 0, U: 0, B: 0, R: 0, G: 0 })
  const [failed, setFailed] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const add = async () => {
    setBusy(true)
    setFailed(null)
    try {
      const out: { card: CardResult; n: number }[] = []
      for (const [color, name] of Object.entries(BASIC_LANDS)) {
        if (!n[color]) continue
        const { result } = await rpc<{ result: { cards: CardResult[] } }>('cardSearch', {
          query: { text: name, inNames: true, inTypes: false, inRules: false, colors: '', types: ['LAND'], rarities: [], sets: set ? [set] : [], unique: true, offset: 0, limit: 20, manaValueMin: null, manaValueMax: null },
        })
        const card = result.cards.find((c) => c.name === name)
        if (!card) throw new Error(`No ${name} in ${set || 'the card database'}`)
        out.push({ card, n: n[color] })
      }
      onAdd(out)
    } catch (e) {
      setFailed(asError(e))
      setBusy(false)
    }
  }

  return (
    <Modal
      title="Add basic lands"
      onClose={onClose}
      testId="lands-dialog"
      footer={
        <>
          {failed && <span className="bad hint">{failed}</span>}
          <button title="Propose lands from the mana symbols in the deck, up to the deck size" onClick={() => setN({ W: 0, U: 0, B: 0, R: 0, G: 0, ...suggestLands(deck.main, size) })}>
            Suggest lands
          </button>
          <button className="primary" disabled={busy || !Object.values(n).some(Boolean)} onClick={() => void add()}>
            Add lands
          </button>
        </>
      }
    >
      <label>
        From set
        <select value={set} onChange={(e) => setSet(e.target.value)}>
          <option value="">Any set</option>
          {sets.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name} ({s.code})
            </option>
          ))}
        </select>
      </label>
      <label>
        Deck size
        <input type="number" min={20} max={250} value={size} onChange={(e) => setSize(Number(e.target.value) || 60)} />
      </label>
      <div className="lands-grid">
        {Object.entries(BASIC_LANDS).map(([c, name]) => (
          <label key={c}>
            {name}
            <input type="number" min={0} max={250} value={n[c]} onChange={(e) => setN({ ...n, [c]: Math.max(0, Number(e.target.value) || 0) })} />
          </label>
        ))}
      </div>
    </Modal>
  )
}

// ---------- legality ----------

export function LegalityDialog({ deck, onClose }: { deck: Deck; onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const [rows, setRows] = useState<Legality[] | null>(null)
  const [failed, setFailed] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    rpc<{ legality: Legality[] }>('deckLegality', { main: deck.main, sideboard: deck.side })
      .then((r) => alive && setRows(r.legality))
      .catch((e) => alive && setFailed(asError(e)))
    return () => {
      alive = false
    }
  }, [rpc, deck])

  return (
    <Modal title="Is the deck legal?" wide onClose={onClose} testId="legality-dialog">
      {!rows && !failed && <p className="muted">Checking every deck type…</p>}
      {failed && <p className="bad">{failed}</p>}
      <ul className="legality">
        {(rows ?? []).map((r) => (
          <li key={r.deckType} className={r.valid ? 'legal' : 'illegal'}>
            <details>
              <summary>
                <b>{r.valid ? 'Legal' : 'Not legal'}</b> {r.deckType}
              </summary>
              {r.errors.map((e, i) => (
                <p key={i} className="small-text bad">
                  {e}
                </p>
              ))}
            </details>
          </li>
        ))}
      </ul>
    </Modal>
  )
}



// ---------- randomize prints ----------

export function RandomizeDialog({ sets, busy, onClose, onRandomize }: { sets: SetInfo[]; busy: boolean; onClose: () => void; onRandomize: () => void }) {
  return (
    <Modal
      title="Randomize prints"
      onClose={onClose}
      testId="randomize-dialog"
      footer={
        <button className="primary" onClick={onRandomize} disabled={busy}>
          {busy ? 'Picking…' : 'Randomize'}
        </button>
      }
    >
      <p className="small-text">Every copy of each card gets a printing picked at random from these. A card with no printing left keeps the one it has. Save to keep the result.</p>
      <RandomTypes />
      <PrintFilterControls sets={sets} />
    </Modal>
  )
}

/** Which cards Randomize prints changes, by type, e.g. only the lands. Kept with the print filters. */
function RandomTypes() {
  const { filter, set } = usePrintFilter()
  const types = filter.randomTypes
  const toggle = (t: string) => set({ randomTypes: types.includes(t) ? types.filter((x) => x !== t) : [...types, t] })
  return (
    <fieldset className="print-filter random-types" data-testid="random-types">
      <legend className="small-text">Change the printings of</legend>
      {RANDOM_KINDS.map((t) => (
        <label key={t} className="check">
          <input type="checkbox" checked={types.includes(t)} onChange={() => toggle(t)} /> {t === 'Token' ? 'Tokens' : t === 'Sorcery' ? 'Sorceries' : `${t}s`}
        </label>
      ))}
      <button className="small" onClick={() => set({ randomTypes: [...RANDOM_KINDS] })}>
        All
      </button>
      <button className="small" onClick={() => set({ randomTypes: ['Land'] })}>
        Only lands
      </button>
    </fieldset>
  )
}
