import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../state/store'
import type { DeckEntry, DeckRequest } from '../../protocol/messages'
import { Modal } from './Modal'
import { useBusy } from '../../lib/useBusy'

const total = (rows: DeckEntry[]) => rows.reduce((n, r) => n + r.count, 0)
const key = (e: DeckEntry) => `${e.name}|${e.setCode}|${e.number}`

/** Moves one copy of `row` from one list to the other. */
function move(from: DeckEntry[], to: DeckEntry[], row: DeckEntry): [DeckEntry[], DeckEntry[]] {
  const left = from.flatMap((r) => (key(r) === key(row) ? (r.count > 1 ? [{ ...r, count: r.count - 1 }] : []) : [r]))
  const found = to.find((r) => key(r) === key(row))
  const right = found ? to.map((r) => (r === found ? { ...r, count: r.count + 1 } : r)) : [...to, { ...row, count: 1 }]
  return [left, right]
}

/**
 * Between the games of a match the engine asks for the deck again, with a time limit. Clicking a card moves one copy
 * between the deck and the sideboard. Every change is saved at once, so the engine has it if the time runs out.
 */
export function SideboardDialog() {
  const request = useStore((s) => s.deckRequest)
  return request ? <Sideboarding key={`${request.tableId}|${request.time}|${total(request.main)}`} request={request} /> : null
}

function Sideboarding({ request }: { request: DeckRequest }) {
  const submit = useStore((s) => s.submitDeck)
  const [sending, run] = useBusy()
  const [main, setMain] = useState(request.main)
  const [side, setSide] = useState(request.sideboard)
  const [left, setLeft] = useState(request.time)
  // the newest save's answer only: an older reply never claims a newer change is saved
  const [saved, setSaved] = useState<'saving' | 'saved' | 'failed' | null>(null)
  const seq = useRef(0)
  const save = (nextMain: DeckEntry[], nextSide: DeckEntry[]) => {
    const n = ++seq.current
    setSaved('saving')
    void submit({ main: nextMain, sideboard: nextSide }, false).then((ok) => n === seq.current && setSaved(ok ? 'saved' : 'failed'))
  }

  useEffect(() => {
    const timer = setInterval(() => setLeft((t) => Math.max(0, t - 1)), 1000)
    return () => clearInterval(timer)
  }, [])

  const change = (fromMain: boolean, row: DeckEntry) => {
    const [a, b] = fromMain ? move(main, side, row) : move(side, main, row)
    const nextMain = fromMain ? a : b
    const nextSide = fromMain ? b : a
    setMain(nextMain)
    setSide(nextSide)
    save(nextMain, nextSide)
  }
  const list = (rows: DeckEntry[], fromMain: boolean) => (
    <ul className="deck-list">
      {rows.map((r) => (
        <li key={key(r)}>
          <button className="linkish" title={fromMain ? 'Move one copy to the sideboard' : 'Move one copy to the deck'} onClick={() => change(fromMain, r)}>
            <span className="n">{r.count}</span> {r.name}
            <span className="sb-dir">{fromMain ? '→ Sideboard' : '← Deck'}</span>
          </button>
        </li>
      ))}
    </ul>
  )

  return (
    <Modal
      title={`Sideboarding${request.name ? `: ${request.name}` : ''}`}
      wide
      testId="sideboarding"
      footer={
        <>
          {request.time > 0 && <span className="hint">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')} left</span>}
          <span className={`sb-saved ${saved ?? ''}`} role="status" data-testid="sideboard-saved">
            {saved === 'saving' ? 'Saving…' : saved === 'saved' ? 'Changes saved' : saved === 'failed' ? 'Last change not saved' : ''}
          </span>
          {saved === 'failed' && (
            <button className="small" onClick={() => save(main, side)} data-testid="sideboard-retry">
              Retry
            </button>
          )}
          <button className="primary" data-testid="submit-deck" disabled={sending} onClick={() => void run(() => submit({ main, sideboard: side }, true))}>
            Submit deck
          </button>
        </>
      }
    >
      <div className="two-col">
        <section>
          <h3>Deck ({total(main)})</h3>
          {list(main, true)}
        </section>
        <section>
          <h3>Sideboard ({total(side)})</h3>
          {list(side, false)}
        </section>
      </div>
    </Modal>
  )
}
