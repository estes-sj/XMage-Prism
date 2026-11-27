import { useCallback, useEffect, useRef, useState } from 'react'
import type { TokenArt, TokenPrint } from '../../protocol/dto'
import type { Card } from '../../protocol/messages'
import { CardTile } from '../../components/CardTile'
import { Modal } from '../../components/game/Modal'
import { CUSTOM_SET } from '../../images/resolver'
import { tokenNames, useCardTokens } from '../../lib/cardTokens'
import { tokenCard, type Deck } from '../../lib/deckModel'
import { toPicture } from '../../lib/feedbackImages'
import { useStore } from '../../state/store'

/** the gateway's limits, TokenArtStore */
const MAX_ARTS = 20
const MAX_ART_BYTES = 2 * 1024 * 1024

/** a set with one image of a token numbers it 0 */
const label = (t: TokenPrint) => (t.setCode === CUSTOM_SET ? 'Your art' : t.imageNumber ? `${t.setCode} · ${t.imageNumber}` : t.setCode)

const artPrint = (a: TokenArt): TokenPrint => ({ name: a.name, setCode: CUSTOM_SET, imageNumber: a.id })

/** The token pictures this player uploaded, with upload and delete. Big pictures are shrunk to fit first. */
function useTokenArts() {
  const rpc = useStore((s) => s.rpc)
  const [arts, setArts] = useState<TokenArt[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const run = useCallback(
    (p: Promise<{ arts: TokenArt[] }>) =>
      p.then((r) => (setArts(r.arts), setError(null))).catch((e: unknown) => setError(e instanceof Error ? e.message : String(e))),
    [],
  )
  useEffect(() => void run(rpc('tokenArts')), [rpc, run])
  return {
    arts,
    error,
    upload: (name: string, file: File) => run(toPicture(file, MAX_ART_BYTES).then((pic) => rpc<{ arts: TokenArt[] }>('tokenArtPut', { name, data: pic.data }))),
    remove: (id: number) => run(rpc('tokenArtDelete', { id })),
  }
}

function UploadButton({ count, onFile }: { count: number; onFile: (file: File) => void }) {
  const input = useRef<HTMLInputElement>(null)
  if (count >= MAX_ARTS) return <span className="muted small-text">You have {MAX_ARTS} pictures, delete one to upload another</span>
  // a button, not a label around the hidden input: a label cannot take the keyboard focus
  return (
    <>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden onChange={(e) => (e.target.files?.[0] && onFile(e.target.files[0]), (e.target.value = ''))} data-testid="token-art-file" />
      <button className="small token-upload" onClick={() => input.current?.click()}>
        Upload your own art ({count}/{MAX_ARTS})
      </button>
    </>
  )
}

/** Every token picture the player uploaded, by token name, to look over and delete. */
export function MyTokenArt({ onClose }: { onClose: () => void }) {
  const { arts, error, remove } = useTokenArts()
  return (
    <Modal title={`Your token art${arts ? ` (${arts.length}/${MAX_ARTS})` : ''}`} wide onClose={onClose} testId="my-token-art">
      <p className="muted small-text">Upload art from a token's picker in the Tokens panel. Everyone at the table sees the art your deck picks.</p>
      {error && <p className="bad small-text">{error}</p>}
      {arts && !arts.length && <p className="muted">You have not uploaded any token art yet.</p>}
      <div className="print-grid">
        {arts?.map((a) => (
          <div key={a.id} className="print" data-art={a.id}>
            <CardTile card={tokenCard(artPrint(a))} width={118} />
            <span className="small-text">{a.name}</span>
            <button className="small danger" onClick={() => window.confirm(`Delete this ${a.name} art? Decks that use it show the token without art.`) && void remove(a.id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </Modal>
  )
}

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
              {/* the name read out starts with the text on the button, so voice control finds it by what it shows */}
              <button className="small" onClick={() => setPicking(name)} aria-label={chosen ? `${label(chosen)}: pick the art of the ${name} token` : `Pick art for the ${name} token`}>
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
  const { arts, error, upload, remove } = useTokenArts()
  const mine = arts?.filter((a) => a.name === name) ?? []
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
      <h4 className="token-art-head">Your art</h4>
      <div className="print-grid" data-testid="token-art-mine" onMouseLeave={() => onPreview(null)}>
        {mine.map((a) => {
          const p = artPrint(a)
          return (
            <div key={a.id} className="token-art">
              <button className={`print ${isChosen(p) ? 'current' : ''}`} data-print={`${p.setCode}:${p.imageNumber}`} onMouseEnter={() => onPreview(tokenCard(p))} onClick={() => onPick(p)}>
                <CardTile card={tokenCard(p)} width={118} />
                <span className="small-text">{label(p)}</span>
              </button>
              <button className="small" onClick={() => window.confirm(`Delete this ${name} art? Decks that use it show the token without art.`) && void remove(a.id)} aria-label={`Delete this ${name} art`}>
                Delete
              </button>
            </div>
          )
        })}
      </div>
      {arts && <UploadButton count={arts.length} onFile={(f) => void upload(name, f)} />}
      {error && <p className="bad small-text">{error}</p>}
      <h4 className="token-art-head">Printings</h4>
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
