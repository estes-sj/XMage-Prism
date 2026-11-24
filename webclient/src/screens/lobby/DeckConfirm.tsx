import { useEffect, useState, type ReactNode } from 'react'
import type { DeckPreview } from '../../protocol/dto'
import { Modal } from '../../components/game/Modal'
import { count } from '../../lib/deckModel'
import { deckNameOf, useDecks } from '../../lib/savedDecks'
import { useUi } from '../../lib/useUi'
import { SAMPLE_DECKS } from '../../sampleDecks'
import { useStore } from '../../state/store'

const ASK_KEY = 'xmage.confirmDeck'

function asks(): boolean {
  try {
    return localStorage.getItem(ASK_KEY) !== '0'
  } catch {
    return true
  }
}

function stopAsking() {
  try {
    localStorage.setItem(ASK_KEY, '0')
  } catch {
    // blocked storage: the question comes back next time
  }
}

/**
 * Asks "play with this deck?" before a table is made or joined, and lets the player take another deck. A player who
 * turned the question off goes straight on, unless the deck fails the table's rules, which is always shown.
 * `go` must read the deck from the store when it runs: the player may swap it in the dialog.
 */
export function useDeckConfirm() {
  const rpc = useStore((s) => s.rpc)
  const [pending, setPending] = useState<{ deckType: string; go: () => void } | null>(null)

  const confirm = async (deckType: string, go: () => void) => {
    if (!asks()) {
      const valid = await rpc<{ deck: DeckPreview }>('deckPreview', { text: useStore.getState().deckText, deckType }).then(
        (r) => r.deck.valid,
        () => false,
      )
      if (valid) return go()
    }
    setPending({ deckType, go })
  }

  const dialog: ReactNode = pending && (
    <DeckConfirm
      deckType={pending.deckType}
      onClose={() => setPending(null)}
      onPlay={() => {
        setPending(null)
        pending.go()
      }}
    />
  )
  return { confirm, dialog }
}

function DeckConfirm({ deckType, onPlay, onClose }: { deckType: string; onPlay: () => void; onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const deckText = useStore((s) => s.deckText)
  const setDeckText = useStore((s) => s.setDeckText)
  const saved = useDecks((s) => s.decks)
  const openEditor = useUi((s) => s.setDeckEditorOpen)
  const [preview, setPreview] = useState<DeckPreview | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const [dontAsk, setDontAsk] = useState(false)
  const choices = [...saved.map((d) => ({ name: d.name, text: d.text })), ...SAMPLE_DECKS]
  const name = deckNameOf(deckText, choices)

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

  const edit = () => {
    onClose()
    openEditor(true)
  }
  const problems = preview ? [...preview.errors, ...preview.validationErrors] : []
  const commanders = preview && /Commander|Brawl|Oathbreaker|Tiny Leaders/i.test(deckType) && preview.sideboard.length <= 2 ? preview.sideboard : []

  return (
    <Modal
      title="Play with this deck?"
      onClose={onClose}
      testId="deck-confirm"
      footer={
        <>
          <label className="check muted">
            <input type="checkbox" checked={dontAsk} onChange={(e) => setDontAsk(e.target.checked)} /> Don’t ask again
          </label>
          <button onClick={onClose}>Cancel</button>
          <button onClick={edit}>Open deck editor</button>
          <button
            className="primary"
            disabled={!preview?.valid}
            onClick={() => {
              if (dontAsk) stopAsking()
              onPlay()
            }}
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
            · {count(preview.main)} cards{preview.sideboard.length ? ` · ${count(preview.sideboard)} in the sideboard` : ''}
          </span>
        )}
      </p>
      {commanders.length > 0 && <p>Commander: {commanders.map((c) => c.name).join(' and ')}</p>}
      {!preview && !failed && <p className="muted">Checking the deck…</p>}
      {failed && <p className="bad">{failed}</p>}
      {preview && (
        <p className={preview.valid ? 'ok' : 'bad'} data-testid="deck-confirm-verdict">
          {preview.valid ? `Valid for ${deckType}.` : `Not valid for ${deckType}.`}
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
