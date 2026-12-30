import { useEffect, useRef } from 'react'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { useElementSize } from '../../lib/useElementSize'
import { plain } from '../../lib/richText'
import type { Prompt } from '../../protocol/messages'
import { motionOn, useFx } from '../../lib/fx/useFx'
import { CardTile } from '../CardTile'
import { rememberOpening } from './fx/where'

/** The two questions before the first turn, which get the table instead of a line in the bar. */
export function openingKind(prompt: Prompt | null | undefined): 'hand' | 'start' | null {
  if (!prompt) return null
  if (prompt.type === 'GAME_ASK' && prompt.event.options?.['UI.left.btn.text'] === 'Mulligan') return 'hand'
  if (prompt.type === 'GAME_TARGET' && /starting player/i.test(prompt.event.message ?? '')) return 'start'
  return null
}

const cards = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Over the empty boards: the opening hand large with Keep as the main answer, or who plays first. */
export function Opening() {
  const game = useStore((s) => s.game)
  const answerBoolean = useStore((s) => s.answerBoolean)
  const answerUuid = useStore((s) => s.answerUuid)
  const ref = useRef<HTMLDivElement>(null)
  const { w, h } = useElementSize(ref)
  const kind = game?.watching || game?.replay || game?.over ? null : openingKind(game?.prompt)
  // a window of the last game, raised over a phone's table, would cover the answers
  useEffect(() => {
    if (kind) useUi.setState({ handWindow: 0, zone: null })
  }, [kind])
  const state = game?.state
  if (!kind || !state || !game?.prompt) return null

  if (kind === 'start') {
    const may = new Set(game.prompt.event.targets ?? [])
    const players = state.players.filter((p) => may.has(p.id)).sort((a, b) => Number(b.you) - Number(a.you))
    return (
      <div className="opening" data-testid="opening-start">
        <section className="opening-box small" aria-label="Who plays first">
          <h2>Who plays first?</h2>
          <p className="muted">{state.players.length === 2 ? 'The choice is yours. The first player skips their first draw.' : 'The choice is yours.'}</p>
          <div className="opening-answers">
            {players.map((p) => (
              <button key={p.id} className={p.you ? 'primary' : ''} onClick={() => void answerUuid(p.id)}>
                {p.you ? 'I play first' : `${p.name} plays first`}
              </button>
            ))}
          </div>
        </section>
      </div>
    )
  }

  const hand = state.hand
  const you = state.players.find((p) => p.you)
  // its cards leave from where they are now: down to the hand, or back to the library
  const answer = (mulligan: boolean) => {
    const ids = hand.map((c) => c.id)
    rememberOpening(ids)
    void answerBoolean(mulligan)
    if (!mulligan && you && motionOn()) useFx.getState().push([{ kind: 'draw', playerId: you.id, ids, count: ids.length, opening: 'keep' }])
  }
  const lands = hand.filter((c) => c.types.includes('Land')).length
  const message = plain(game.prompt.event.message ?? '')
  const fewer = /down to (\d+)/.exec(message)?.[1]
  // as many rows as make the cards largest
  const room = Math.max(0, h - 170)
  const size = (rows: number) => Math.min(210, (w - 62) / Math.ceil(hand.length / rows) - 8, room / rows / 1.4 - 8)
  const rows = [1, 2, 3].reduce((best, n) => (size(n) > size(best) ? n : best), 1)
  const width = Math.max(56, Math.floor(size(rows)))
  return (
    <div className="opening" ref={ref} data-testid="opening-hand">
      <section className="opening-box" aria-label="Your opening hand">
        <h2>Keep this hand?</h2>
        <p className="muted">
          {cards(lands, 'land', 'lands')}, {cards(hand.length - lands, 'spell', 'spells')}
        </p>
        {w > 0 && (
          <div className="opening-cards" style={{ maxWidth: Math.ceil(hand.length / rows) * (width + 8) }}>
            {hand.map((c) => (
              <CardTile key={c.id} card={c} width={width} />
            ))}
          </div>
        )}
        <div className="opening-answers">
          <button className="primary" onClick={() => answer(false)} data-testid="ask-right">
            Keep
          </button>
          <button onClick={() => answer(true)} data-testid="ask-left">
            {fewer ? `Mulligan to ${fewer}` : /for free/i.test(message) ? 'Mulligan, free' : 'Mulligan'}
          </button>
        </div>
      </section>
    </div>
  )
}
