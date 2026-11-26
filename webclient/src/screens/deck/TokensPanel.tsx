import { useEffect, useState } from 'react'
import type { TokenPrint } from '../../protocol/dto'
import type { Card } from '../../protocol/messages'
import { CardTile } from '../../components/CardTile'
import { Modal } from '../../components/game/Modal'
import { tokenNames, useCardTokens } from '../../lib/cardTokens'
import { tokenCard, type Deck } from '../../lib/deckModel'
import { useStore } from '../../state/store'

/** a set with one image of a token numbers it 0 */
const label = (t: TokenPrint) => (t.imageNumber ? `${t.setCode} · ${t.imageNumber}` : t.setCode)

/**
 * The tokens the deck's cards make, with the art the game will use for them. Without a choice the game picks a token from
 * the set of the card that makes it, as XMage always did.
 */
export function TokensPanel({ deck, onChoose, onPreview }: { deck: Deck; onChoose: (name: string, print: TokenPrint | null) => void; onPreview: (card: Card | null) => void }) {
  const map = useCardTokens()
  const [picking, setPicking] = useState<string | null>(null)
  const names = map ? tokenNames(deck, map) : []
  if (!names.length) return null
  return (
    <section className="deck-view tokens-panel" data-testid="deck-tokens">
      <header className="deck-view-head">
        <h3>
          Tokens <span className="muted">({names.length})</span>
        </h3>
        <span className="spacer" />
        <span className="muted small-text">The art the game uses for the tokens your cards make</span>
      </header>
      <div className="token-row" onMouseLeave={() => onPreview(null)}>
        {names.map((name) => {
          const chosen = deck.tokens?.find((t) => t.name === name)
          return (
            <div key={name} className="token-slot" data-token={name}>
              {chosen ? (
                <div onMouseEnter={() => onPreview(tokenCard(chosen))}>
                  <CardTile card={tokenCard(chosen)} width={118} />
                </div>
              ) : (
                <div className="token-default">
                  <b>{name}</b>
                  <small>Art from the set of the card that makes it</small>
                </div>
              )}
              <button className="small" onClick={() => setPicking(name)} aria-label={`Pick the art of the ${name} token`}>
                {chosen ? label(chosen) : 'Pick art'}
              </button>
            </div>
          )
        })}
      </div>
      {picking && (
        <TokenPicker
          name={picking}
          chosen={deck.tokens?.find((t) => t.name === picking) ?? null}
          onPreview={onPreview}
          onClose={() => {
            onPreview(null)
            setPicking(null)
          }}
          onPick={(p) => {
            onPreview(null)
            onChoose(picking, p)
            setPicking(null)
          }}
        />
      )}
    </section>
  )
}

/** Every printing of a token XMage has art for, newest set first, the one in use marked. */
function TokenPicker({ name, chosen, onPick, onClose, onPreview }: { name: string; chosen: TokenPrint | null; onPick: (print: TokenPrint | null) => void; onClose: () => void; onPreview: (card: Card | null) => void }) {
  const rpc = useStore((s) => s.rpc)
  const [prints, setPrints] = useState<TokenPrint[] | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const isChosen = (p: TokenPrint) => p.setCode === chosen?.setCode && p.imageNumber === chosen.imageNumber

  useEffect(() => {
    let alive = true
    rpc<{ prints: TokenPrint[] }>('tokenPrints', { name })
      .then((r) => alive && setPrints(r.prints))
      .catch((e: unknown) => alive && setFailed(e instanceof Error ? e.message : String(e)))
    return () => {
      alive = false
    }
  }, [rpc, name])

  const others = prints?.filter((p) => !isChosen(p)) ?? []
  return (
    <Modal title={`${name} token: ${prints ? `${prints.length} printings` : 'printings'}`} wide onClose={onClose} testId="token-picker">
      <div className="print-tools">
        <button onClick={() => onPick(null)} disabled={!chosen} title="Let the game pick from the set of the card that makes the token">
          Use the card's set
        </button>
        <span className="spacer" />
        <button onClick={() => onPick(others[Math.floor(Math.random() * others.length)])} disabled={!others.length}>
          Choose random
        </button>
      </div>
      {failed && <p className="bad small-text">{failed}</p>}
      {!prints && !failed && <p className="muted">Loading…</p>}
      <div className="print-grid" onMouseLeave={() => onPreview(null)}>
        {prints?.map((p) => (
          <button key={`${p.setCode}|${p.imageNumber}`} className={`print ${isChosen(p) ? 'current' : ''}`} data-print={`${p.setCode}:${p.imageNumber}`} onMouseEnter={() => onPreview(tokenCard(p))} onClick={() => onPick(p)}>
            <CardTile card={tokenCard(p)} width={118} />
            <span className="small-text">
              {label(p)}
            </span>
          </button>
        ))}
      </div>
    </Modal>
  )
}
