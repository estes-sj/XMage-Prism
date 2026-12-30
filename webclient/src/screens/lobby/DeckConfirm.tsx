import { useEffect, useState, type ReactNode } from 'react'
import type { DeckPreview } from '../../protocol/dto'
import { Modal } from '../../components/game/Modal'
import { count } from '../../lib/deckModel'
import { deckNameOf, useDecks } from '../../lib/savedDecks'
import { formatName } from '../../lib/plainWords'
import { readyDeck, readyName } from '../../lib/readyDeck'
import { useUi } from '../../lib/useUi'
import { SAMPLE_DECKS } from '../../sampleDecks'
import { useStore } from '../../state/store'
import { GenerateDeck } from './GenerateDeck'

/**
 * Checks the deck before a table is made or joined. A valid deck goes straight on; one that fails the table's rules is
 * explained, with other decks to take instead. `go` must read the deck from the store when it runs: the player may swap it in the dialog.
 */
export function useDeckConfirm() {
  const rpc = useStore((s) => s.rpc)
  const [pending, setPending] = useState<{ deckType: string; bracket?: number; go: () => unknown } | null>(null)

  const confirm = async (deckType: string, go: () => unknown, bracket?: number) => {
    const valid = await rpc<{ deck: DeckPreview }>('deckPreview', { text: useStore.getState().deckText, deckType }).then(
      (r) => r.deck.valid,
      () => false,
    )
    if (valid) return go()
    setPending({ deckType, bracket, go })
  }

  const dialog: ReactNode = pending && (
    <DeckConfirm
      deckType={pending.deckType}
      bracket={pending.bracket}
      onClose={() => setPending(null)}
      onPlay={() => {
        setPending(null)
        pending.go()
      }}
    />
  )
  return { confirm, dialog }
}

function DeckConfirm({ deckType, bracket, onPlay, onClose }: { deckType: string; bracket?: number; onPlay: () => void; onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const deckText = useStore((s) => s.deckText)
  const setDeckText = useStore((s) => s.setDeckText)
  const saved = useDecks((s) => s.decks)
  const openEditor = useUi((s) => s.setDeckEditorOpen)
  const [preview, setPreview] = useState<DeckPreview | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const choices = [...saved.map((d) => ({ name: d.name, text: d.text })), ...SAMPLE_DECKS]
  const ready = readyDeck()
  const name = ready?.text === deckText ? readyName(ready) : deckNameOf(deckText, choices)

  useEffect(() => {
    let alive = true
    setPreview(null)
    setFailed(null)
    rpc<{ deck: DeckPreview }>('deckPreview', { text: deckText, deckType }).then(
      (r) => alive && setPreview(r.deck),
      (e: unknown) => alive && setFailed(e instanceof Error ? e.message : String(e)),
    )
    return () => {
      alive = false
    }
  }, [rpc, deckText, deckType])

  // the list you came with may be saved nowhere
  const [before] = useState(deckText)
  const cancel = () => {
    setDeckText(before)
    onClose()
  }
  const edit = () => {
    onClose()
    openEditor(true)
  }
  const problems = preview ? [...preview.errors, ...preview.validationErrors] : []
  const commanders = preview && /Commander|Brawl|Oathbreaker|Tiny Leaders/i.test(deckType) && preview.sideboard.length <= 2 ? preview.sideboard : []

  return (
    <Modal
      title={preview?.valid ? 'Play with this deck?' : 'This deck needs a look'}
      onClose={cancel}
      testId="deck-confirm"
      footer={
        <>
          <button onClick={cancel}>Cancel</button>
          <button onClick={edit}>Open deck editor</button>
          <button
            className="primary"
            disabled={!preview?.valid}
            onClick={onPlay}
            data-testid="deck-confirm-play"
          >
            Play with this deck
          </button>
        </>
      }
    >
      <p>
        <strong>{name ?? 'Your pasted deck'}</strong>
        {preview && (
          <span className="muted">
            {' '}
            · {count(preview.main) + (commanders.length ? count(commanders) : 0)} cards{preview.sideboard.length && !commanders.length ? ` · ${count(preview.sideboard)} in the sideboard` : ''}
          </span>
        )}
      </p>
      {commanders.length > 0 && <p>Commander: {commanders.map((c) => c.name).join(' and ')}</p>}
      {!preview && !failed && <p className="muted">Checking the deck…</p>}
      {failed && <p className="bad">{failed}</p>}
      {preview && (
        <p className={preview.valid ? 'ok' : 'bad'} data-testid="deck-confirm-verdict">
          {preview.valid ? `Valid for ${formatName(deckType)}.` : `Not valid for ${formatName(deckType)}.`}
        </p>
      )}
      {problems.length > 0 && (
        <ul className="problems small-text" data-testid="deck-confirm-problems">
          {problems.slice(0, 8).map((p, i) => (
            <li key={i} className="bad">
              {p}
            </li>
          ))}
        </ul>
      )}
      {!!preview?.missing?.length && (
        <button className="small" onClick={edit} data-testid="see-suggestions">
          See suggestions in deck editor
        </button>
      )}
      <GenerateDeck deckType={deckType} bracket={bracket} />
      <label>
        Play another deck
        <select value="" onChange={(e) => e.target.value && setDeckText(e.target.value)} aria-label="Play another deck">
          <option value="">Choose a deck…</option>
          {choices.map((d, i) => (
            <option key={i} value={d.text}>
              {d.name}
            </option>
          ))}
        </select>
      </label>
    </Modal>
  )
}
