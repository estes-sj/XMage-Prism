import { useCallback, useEffect, useRef, useState } from 'react'
import type { TokenArt, TokenPrint } from '../../protocol/dto'
import type { Card } from '../../protocol/messages'
import { CardTile } from '../../components/CardTile'
import { Modal } from '../../components/game/Modal'
import { CUSTOM_SET } from '../../images/resolver'
import { tokenVariants, useCardTokens, type TokenMaker, type TokenVariant } from '../../lib/cardTokens'
import { tokenCard, type Deck } from '../../lib/deckModel'
import { toPicture } from '../../lib/feedbackImages'
import { useStore } from '../../state/store'
import { confirmBox } from '../../lib/ask'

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
  const tokenArt = useStore((s) => s.tokenArt)
  if (!tokenArt) return <span className="muted small-text">Uploading your own token art is not open to every name on this server</span>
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
      {!arts && !error && (
        <div className="print-grid" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span key={i} className="skel card" style={{ width: 118 }} />
          ))}
        </div>
      )}
      {arts && !arts.length && <p className="muted">You have not uploaded any token art yet.</p>}
      <div className="print-grid">
        {arts?.map((a) => (
          <div key={a.id} className="print" data-art={a.id}>
            <CardTile card={tokenCard(artPrint(a))} width={118} />
            <span className="small-text">{a.name}</span>
            <button className="small danger" onClick={async () => (await confirmBox('Delete this art?', `Delete this ${a.name} art? Decks that use it show the token without art.`, 'Delete', { danger: true })) && void remove(a.id)}>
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
export function TokensPanel({ deck, onChoose, onPreview }: { deck: Deck; onChoose: (token: { name: string; pt: string | null }, print: TokenPrint | null) => void; onPreview: (card: Card | null) => void }) {
  const { map, failed, retry } = useCardTokens()
  const [picking, setPicking] = useState<TokenVariant | null>(null)
  const variants = map ? tokenVariants(deck, map) : []
  if (failed && deck.main.length)
    return (
      <section className="deck-view tokens-panel" data-testid="deck-tokens">
        <p className="bad small-text">
          The list of which cards make tokens did not load.{' '}
          <button className="small" onClick={retry}>
            Try again
          </button>
        </p>
      </section>
    )
  if (!variants.length) return null
  // a choice for this size, else one for the whole name, as the game looks them up
  const chosenFor = (v: { name: string; pt: string | null }) => deck.tokens?.find((t) => t.name === v.name && (t.pt ?? null) === v.pt) ?? deck.tokens?.find((t) => t.name === v.name && !t.pt) ?? null
  return (
    <section className="deck-view tokens-panel" data-testid="deck-tokens">
      <header className="deck-view-head">
        <h3>
          Tokens <span className="muted">({variants.length})</span>
        </h3>
        <span className="spacer" />
        <span className="muted small-text">The art the game uses for the tokens your cards make. A token your deck makes in two sizes gets one tile per size</span>
      </header>
      <div className="token-row" onMouseLeave={() => onPreview(null)}>
        {variants.map((v) => {
          const chosen = chosenFor(v)
          const title = v.pt ? `${v.name} ${v.pt}` : v.name
          return (
            <div key={title} className="token-slot" data-token={v.name} data-pt={v.pt ?? undefined}>
              {chosen ? (
                <div onMouseEnter={() => onPreview(tokenCard(chosen))}>
                  <CardTile card={tokenCard(chosen)} width={118} />
                </div>
              ) : (
                <div className="token-default">
                  <b>{title}</b>
                  <small>Art from the set of the card that makes it</small>
                </div>
              )}
              <TokenMakers makers={v.makers} />
              {/* the name read out starts with the text on the button, so voice control finds it by what it shows */}
              <button className="small" onClick={() => setPicking(v)} aria-label={chosen ? `${label(chosen)}: pick the art of the ${title} token` : `Pick art for the ${title} token`}>
                {chosen ? label(chosen) : 'Pick art'}
              </button>
            </div>
          )
        })}
      </div>
      {picking && (
        <TokenPicker
          token={picking}
          chosen={chosenFor(picking)}
          onPreview={onPreview}
          onClose={() => {
            onPreview(null)
            setPicking(null)
          }}
          onPick={(p) => {
            onPreview(null)
            // the choice is saved for this tile's size, whatever size the picked printing shows
            onChoose(picking, p && { ...p, pt: picking.pt })
            setPicking(null)
          }}
        />
      )}
    </section>
  )
}

/** Which cards of the deck make a token, and what their text says it is. */
function TokenMakers({ makers }: { makers: TokenMaker[] }) {
  const shown = makers.slice(0, 2)
  return (
    <div className="token-makers" title={makers.map((m) => `${m.card}${m.text ? `: ${m.text}` : ''}`).join('\n')}>
      {shown.map((m) => (
        <small key={m.card + m.pt}>
          {m.pt && <b>{m.pt}</b>} {m.card}
        </small>
      ))}
      {makers.length > 2 && <small className="muted">and {makers.length - 2} more</small>}
    </div>
  )
}

/** Every printing of a token XMage has art for, newest set first, the one in use marked. */
function TokenPicker({ token, chosen, onPick, onClose, onPreview }: { token: TokenVariant; chosen: TokenPrint | null; onPick: (print: TokenPrint | null) => void; onClose: () => void; onPreview: (card: Card | null) => void }) {
  const name = token.name
  // the size the deck's cards make: printings of it come first and are marked
  const wanted = new Set(token.makers.map((m) => m.pt).filter(Boolean))
  const fits = (p: TokenPrint) => !!p.pt && wanted.has(p.pt)
  const rpc = useStore((s) => s.rpc)
  const [prints, setPrints] = useState<TokenPrint[] | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const isChosen = (p: TokenPrint) => p.setCode === chosen?.setCode && p.imageNumber === chosen.imageNumber

  useEffect(() => {
    let alive = true
    rpc<{ prints: TokenPrint[] }>('tokenPrints', { name })
      .then((r) => alive && setPrints([...r.prints].sort((a, b) => Number(fits(b)) - Number(fits(a)))))
      .catch((e: unknown) => alive && setFailed(e instanceof Error ? e.message : String(e)))
    return () => {
      alive = false
    }
  }, [rpc, name])

  const others = prints?.filter((p) => !isChosen(p)) ?? []
  const { arts, error, upload, remove } = useTokenArts()
  const mine = arts?.filter((a) => a.name === name) ?? []
  return (
    <Modal title={`${token.pt ? `${name} ${token.pt}` : name} token: ${prints ? `${prints.length} printings` : 'printings'}`} wide onClose={onClose} testId="token-picker">
      {token.makers.some((m) => m.text) && (
        <ul className="token-made-by">
          {token.makers
            .filter((m) => m.text)
            .map((m) => (
              <li key={m.card + m.pt}>
                <b>{m.card}</b> makes a {m.text}
              </li>
            ))}
        </ul>
      )}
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
              <button className="small" onClick={async () => (await confirmBox('Delete this art?', `Delete this ${name} art? Decks that use it show the token without art.`, 'Delete', { danger: true })) && void remove(a.id)} aria-label={`Delete this ${name} art`}>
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
      {!prints && !failed && (
        <div className="print-grid" aria-busy="true">
          <span className="sr-only">Loading…</span>
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} className="skel card" style={{ width: 118, animationDelay: `${i * 60}ms` }} aria-hidden="true" />
          ))}
        </div>
      )}
      <div className="print-grid" onMouseLeave={() => onPreview(null)}>
        {prints?.map((p) => (
          <button key={`${p.setCode}|${p.imageNumber}`} className={`print ${isChosen(p) ? 'current' : ''}`} data-print={`${p.setCode}:${p.imageNumber}`} onMouseEnter={() => onPreview(tokenCard(p))} onClick={() => onPick(p)}>
            <CardTile card={tokenCard(p)} width={118} />
            <span className="small-text">
              {label(p)}
              {p.pt && <span className={fits(p) ? 'token-fits' : 'muted'}> · {p.pt}{fits(p) ? ' ✓' : ''}</span>}
            </span>
          </button>
        ))}
      </div>
    </Modal>
  )
}
