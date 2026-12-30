import { useEffect, useRef, useState } from 'react'
import { keepReady, readyDeck } from '../../lib/readyDeck'
import { useKept } from '../../lib/useKept'
import { useStore } from '../../state/store'
import { ColorPips, makeReady } from './Computers'

/** Makes a legal deck for a table's rules and loads it, in the colors picked in the lobby. `bracket` is the one the table asks for. */
export function GenerateDeck({ deckType, bracket = 0, onMade }: { deckType: string; bracket?: number; onMade?: () => void }) {
  const deckText = useStore((s) => s.deckText)
  const setDeckText = useStore((s) => s.setDeckText)
  const [colors, setColors] = useKept('lobby.readyColors', '')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const open = useRef(true)
  useEffect(() => {
    open.current = true
    return () => void (open.current = false)
  }, [])
  const generate = async () => {
    setBusy(true)
    setProblem(null)
    try {
      const made = await makeReady(deckType, colors, deckText, bracket)
      // closed, or another deck picked meanwhile
      if (!open.current || useStore.getState().deckText !== deckText) return
      keepReady(made)
      setDeckText(made.text)
      onMade?.()
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="ready-deck small-text" data-testid="generate-deck">
      <p>
        <b>Generated deck</b> Ready to play and legal at this table.
      </p>
      <div className="rd-pick">
        <span className="muted">Colors</span>
        <ColorPips label="Colors of the generated deck, none for any" colors={colors} onChange={setColors} />
        {!colors && <span className="muted">any</span>}
      </div>
      <div className="rd-pick">
        <span className="muted">Deck</span>
        <button className="small" disabled={busy} onClick={() => void generate()}>
          {busy ? 'Generating…' : deckText && deckText === readyDeck()?.text && readyDeck()?.rules === deckType ? 'Generate another' : 'Generate a deck'}
        </button>
      </div>
      {problem && (
        <p className="bad" role="alert">
          {problem}
        </p>
      )}
    </div>
  )
}
