import { FeedbackDialog } from '../lobby/Dialogs'
import { useEffect, useState } from 'react'
import type { CardResult, CardSuggestion, Missing } from '../../protocol/dto'
import { CardTile } from '../../components/CardTile'
import { ManaCost, RulesLine } from '../../lib/richText'
import { toCard } from '../../lib/deckModel'
import { viaGateway } from '../../images/resolver'
import { useStore } from '../../state/store'

interface Props {
  missing: Missing[]
  /** the deck's colours, replacements must fit them */
  colors: string
  onReplace: (missing: Missing, card: CardResult) => void
  onAdd: (card: CardResult) => void
  onDismiss: (missing: Missing) => void
  onPreview: (card: CardResult | null) => void
}

type Loaded = CardSuggestion | { error: string }

/** Cards of the decklist XMage does not have: what Scryfall says each one is, and up to three cards XMage has that do its job. */
export function MissingCards({ missing, colors, onReplace, onAdd, onDismiss, onPreview }: Props) {
  const [request, setRequest] = useState<string>()
  const rpc = useStore((s) => s.rpc)
  const [found, setFound] = useState<Record<string, Loaded>>({})
  const names = missing.map((m) => m.name).join('\n')

  // one card at a time: answers are cached on the server, the first asks for one costs a model call
  useEffect(() => {
    let alive = true
    void (async () => {
      for (const name of names.split('\n')) {
        if (!alive || !name || found[name]) continue
        let result: Loaded
        try {
          result = (await rpc<{ suggestion: CardSuggestion }>('cardSuggest', { name, colors })).suggestion
        } catch (e) {
          result = { error: e instanceof Error ? e.message : String(e) }
        }
        if (alive) setFound((f) => ({ ...f, [name]: result }))
      }
    })()
    return () => {
      alive = false
    }
    // found is read as a cache only, a new answer must not restart the loop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [names, colors, rpc])

  if (!missing.length) return null
  return (
    <section className="missing-cards" data-testid="missing-cards">
      {request && <FeedbackDialog request={request} onClose={() => setRequest(undefined)} />}
      <header className="deck-view-head">
        <h3>
          Not in XMage <span className="muted">({missing.length})</span>
        </h3>
        <span className="muted hint">These cards were left out of the deck. Pick a stand-in or dismiss them.</span>
      </header>
      {missing.map((m) => {
        const got = found[m.name]
        const card = got && 'card' in got ? got.card : null
        return (
          <div key={`${m.line}-${m.name}`} className="missing-row" data-testid="missing-row">
            <div className="missing-card">
              {card?.image ? <img src={viaGateway(card.image)} alt={card.name} loading="lazy" /> : <div className="unknown-card">{m.name}</div>}
            </div>
            <div className="missing-text">
              <h4>
                {m.count > 1 && <b className="qty">{m.count}×</b>} {card?.name ?? m.name} {card && <ManaCost cost={card.manaCost} size={13} />}
              </h4>
              {card && (
                <>
                  <p className="muted">{card.typeLine}</p>
                  <RulesLine text={card.oracleText} size={12} />
                  {card.uri && (
                    <a href={card.uri} target="_blank" rel="noreferrer">
                      See it on Scryfall
                    </a>
                  )}
                </>
              )}
              {card && got && 'misspelled' in got && !got.misspelled && (
                <button className="small" onClick={() => setRequest(card.name)}>Request card</button>
              )}
              <button className="small" onClick={() => onDismiss(m)}>
                Dismiss
              </button>
            </div>
            <div className="missing-suggestions">
              {!got && <p className="muted">Looking for stand-ins…</p>}
              {got && 'error' in got && <p className="bad">{got.error}</p>}
              {got && 'card' in got && (
                <>
                  {got.misspelled && <p className="muted">XMage has it under its right name:</p>}
                  {!got.misspelled && got.suggestions.length > 0 && <p className="muted">Cards XMage has that do the same job:</p>}
                  {got.note && <p className="muted">{got.note}</p>}
                  <div className="suggestion-cards">
                    {got.suggestions.map((s) => (
                      <div key={s.name} className="suggestion-card" data-testid="suggestion" onMouseEnter={() => onPreview(s)} onMouseLeave={() => onPreview(null)}>
                        <CardTile card={toCard(s)} width={118} />
                        <div className="deck-card-buttons">
                          <button className="small primary" onClick={() => onReplace(m, s)} aria-label={`Replace ${m.name} with ${s.name}`}>
                            Replace
                          </button>
                          <button className="small" onClick={() => onAdd(s)} aria-label={`Add one ${s.name}`}>
                            +1
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )
      })}
    </section>
  )
}
