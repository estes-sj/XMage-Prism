import { useEffect, useState } from 'react'
import type { DeckPreview, PlayedGame } from '../../protocol/dto'
import { faceOf, statsOf } from '../../lib/deckModel'
import { turnsText } from '../../lib/plainWords'
import { useStore } from '../../state/store'

/** The games of a record played with this deck: the record knows a Commander deck by its commander, others by name. */
export const gamesWith = (record: PlayedGame[], deck: { name: string; text: string }) => {
  const face = faceOf(deck.text)
  return record.filter((g) => g.deck === deck.name || g.deck.split(' & ').includes(face))
}

/** What is in a deck box: its curve, how it did, and its last game. */
export function DeckInside({ deck }: { deck: { name: string; text: string } }) {
  const rpc = useStore((s) => s.rpc)
  const registered = useStore((s) => s.registered)
  const remote = useStore((s) => s.remote)
  const record = useStore((s) => s.record)
  const [curve, setCurve] = useState<{ bars: number[]; lands: number; average: number } | null>(null)
  useEffect(() => {
    let live = true
    rpc<{ deck: DeckPreview }>('deckPreview', { text: deck.text, deckType: '' }).then(
      (r) => {
        const s = statsOf(r.deck.main)
        if (live) setCurve({ bars: s.curve, lands: s.lands, average: s.averageValue })
      },
      () => undefined,
    )
    return () => {
      live = false
    }
  }, [rpc, deck.text])
  useEffect(() => {
    if (registered && !remote && !record) rpc<{ games: PlayedGame[] }>('record').then((r) => useStore.setState({ record: r.games }), () => undefined)
  }, [registered, remote, record, rpc])
  const games = gamesWith(record ?? [], deck)
  const last = games[games.length - 1]
  return (
    <div className="box-in" data-testid="deck-inside">
      <div className="ed-curve" title="Spells by mana value">
        {(curve?.bars ?? Array<number>(8).fill(0)).map((n, i, all) => (
          <div key={i}>
            <b>{n || ''}</b>
            <span style={{ height: `${(n / Math.max(1, ...all)) * 44}px` }} />
            {i === 7 ? '7+' : i}
          </div>
        ))}
      </div>
      {curve && (
        <span className="muted small-text">
          {curve.lands} lands · average mana value {curve.average.toFixed(2)}
        </span>
      )}
      <span className="small-text">
        {!registered || remote ? 'Sign in with a registered name to keep its record.' : games.length ? `${games.filter((g) => g.result === 'won').length} of ${games.length} games won` : 'Not played yet'}
      </span>
      {last && (
        <span className="muted small-text">
          Last: {last.result} against {last.opponents.map((o) => o.name).join(', ')}
          {last.turns > 0 && `, ${turnsText(last.turns)}`}, {new Date(last.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
        </span>
      )}
    </div>
  )
}
